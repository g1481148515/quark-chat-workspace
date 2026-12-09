import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { pathToFileURL } from 'node:url';

const videoTypes = {
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.webm': 'video/webm',
  '.ogv': 'video/ogg',
  '.mov': 'video/quicktime',
};
const staticTypes = new Map(Object.entries({
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/media/aurora.webp': ['media/aurora.webp', 'image/webp'],
  '/media/aurora.webm': ['media/aurora.webm', 'video/webm'],
  '/media/tide.webp': ['media/tide.webp', 'image/webp'],
  '/media/tide.webm': ['media/tide.webm', 'video/webm'],
}));

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function segments(path) {
  const parts = path.split('/');
  if (parts.some(part => !part || part === '.' || part === '..' || /[\\\u0000-\u001f\u007f]/u.test(part))) {
    throw new RequestError(400, '无效的文件路径。');
  }
  return parts;
}

function cloudConfig(env) {
  const { OPENLIST_URL, OPENLIST_TOKEN, OPENLIST_ROOT } = env;
  if (!OPENLIST_URL || !OPENLIST_TOKEN || !OPENLIST_ROOT) return null;
  const address = new URL(OPENLIST_URL);
  if (!['http:', 'https:'].includes(address.protocol) || address.username || address.password || address.search || address.hash) {
    throw new Error('OPENLIST_URL 应为 OpenList 的 HTTP(S) 服务地址。');
  }
  const root = segments(OPENLIST_ROOT.replace(/^\/|\/$/g, '')).join('/');
  return { base: address.href.replace(/\/+$/, ''), token: OPENLIST_TOKEN, root };
}

async function openList(config, operation, body) {
  const response = await fetch(config.base + '/api/fs/' + operation, {
    method: 'POST',
    headers: { Authorization: config.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  });
  const data = await response.json();
  if (!response.ok || data.code !== 200 || !data.data) {
    if ([401, 403].includes(response.status) || [401, 403].includes(data.code)) {
      throw new RequestError(502, 'OpenList 拒绝访问，请检查令牌和目录权限。');
    }
    throw new RequestError(502, 'OpenList 无法读取该路径，请检查挂载状态。');
  }
  return data.data;
}

function json(res, code, value) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

function byteRange(header, size) {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return false;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  return start < size && start <= end ? { start, end } : false;
}

async function serveStatic(req, res, [filename, type]) {
  const file = new URL('public/' + filename, import.meta.url);
  const { size } = await stat(file);
  const range = byteRange(req.headers.range, size);
  if (range === false) {
    res.writeHead(416, { 'Content-Range': 'bytes */' + size }).end();
    return;
  }
  const headers = { 'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes' };
  if (range) {
    headers['Content-Range'] = 'bytes ' + range.start + '-' + range.end + '/' + size;
    headers['Content-Length'] = range.end - range.start + 1;
  }
  res.writeHead(range ? 206 : 200, headers);
  if (req.method === 'HEAD') res.end();
  else await pipeline(createReadStream(file, range ?? {}), res);
}

async function streamVideo(req, res, config, path) {
  const mime = videoTypes[extname(path).toLowerCase()];
  if (!mime) throw new RequestError(415, '该文件格式暂不支持网页播放。');
  const { sign, is_dir: directory } = await openList(config, 'get', { path });
  if (directory) throw new RequestError(400, '请选择一个视频文件。');
  const download = new URL(config.base + '/d/' + path.split('/').slice(1).map(encodeURIComponent).join('/'));
  if (sign) download.searchParams.set('sign', sign);

  const controller = new AbortController();
  if (res.destroyed) return;
  const abort = () => controller.abort();
  const timeout = setTimeout(abort, 12000);
  res.once('close', abort);
  try {
    const headers = req.headers.range ? { Range: req.headers.range } : {};
    const stream = await fetch(download, { headers, redirect: 'manual', signal: controller.signal });
    clearTimeout(timeout);
    const type = stream.headers.get('content-type') ?? '';
    if (stream.status === 416) {
      const range = stream.headers.get('content-range');
      if (range) res.setHeader('Content-Range', range);
      await stream.body?.cancel();
      res.writeHead(416).end();
      return;
    }
    if (![200, 206].includes(stream.status) || !stream.body || /^(text\/|application\/json)/i.test(type)) {
      await stream.body?.cancel();
      throw new RequestError(502, 'OpenList 未返回视频数据，请检查读取权限、启用签名和 Web 代理配置。');
    }
    res.setHeader('Content-Type', mime);
    res.setHeader('Cache-Control', 'private, no-store');
    for (const name of ['content-range', 'accept-ranges', 'content-length']) {
      const value = stream.headers.get(name);
      if (value && (name !== 'content-length' || !stream.headers.get('content-encoding'))) res.setHeader(name, value);
    }
    res.writeHead(stream.status);
    await pipeline(Readable.fromWeb(stream.body), res);
  } finally {
    clearTimeout(timeout);
    res.off('close', abort);
  }
}

export function createApp(env = process.env) {
  const config = cloudConfig(env);
  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self'; media-src 'self' blob: http: https:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(req.headers.host ?? '') ||
        ['cross-site', 'same-site'].includes(req.headers['sec-fetch-site'])) {
      return json(res, 403, { error: '请从本机地址打开工作台。' });
    }
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: '此方法不可用。' });
      const asset = staticTypes.get(url.pathname);
      if (asset) return await serveStatic(req, res, asset);

      if (req.method !== 'GET') return json(res, 405, { error: '此方法不可用。' });
      if (url.pathname === '/api/config') return json(res, 200, { configured: Boolean(config) });
      if (!['/api/library', '/api/video'].includes(url.pathname)) return json(res, 404, { error: '页面不存在。' });
      if (!config) return json(res, 503, { error: '请按 README 配置 OpenList 后重启工作台。' });
      const relative = url.searchParams.get('path') ?? '';
      const path = '/' + config.root + (relative ? '/' + segments(relative).join('/') : '');
      if (url.pathname === '/api/video') return await streamVideo(req, res, config, path);

      const page = Number(url.searchParams.get('page') ?? 1);
      if (!Number.isSafeInteger(page) || page < 1) throw new RequestError(400, '无效的页码。');
      const per_page = 80;
      const data = await openList(config, 'list', { path, page, per_page });
      const content = data.content ?? [];
      const entries = [];
      for (const file of content) {
        if (typeof file.name !== 'string' || !file.name || file.name.includes('/') || file.name.includes('\\') ||
            file.name === '.' || file.name === '..' || /[\u0000-\u001f\u007f]/u.test(file.name)) continue;
        if (file.is_dir || videoTypes[extname(file.name).toLowerCase()]) {
          entries.push({ name: file.name, directory: file.is_dir, size: file.size });
        }
      }
      json(res, 200, { entries, more: page * per_page < (data.total ?? 0) });
    } catch (error) {
      if (res.destroyed) return;
      if (res.headersSent) return res.destroy();
      if (error instanceof RequestError) return json(res, error.status, { error: error.message });
      json(res, 502, { error: '请求失败，请检查 OpenList 服务地址和运行状态。' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 4173);
  createApp().listen(port, '127.0.0.1', () => {
    console.log('云笺已启动 → http://127.0.0.1:' + port);
  });
}
