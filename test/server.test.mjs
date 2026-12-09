import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { createApp } from '../server.mjs';

async function start(t, server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  return 'http://127.0.0.1:' + server.address().port;
}

test('workbench starts locally with demo media and reports no cloud connection', async t => {
  const app = await start(t, createApp({}));
  assert.match(await (await fetch(app)).text(), /云笺/);
  assert.deepEqual(await (await fetch(app + '/api/config')).json(), { configured: false });
  assert.equal((await fetch(app + '/api/library')).status, 503);
  const demo = await fetch(app + '/media/aurora.webm', { headers: { Range: 'bytes=0-3' } });
  assert.equal(demo.status, 206);
  assert.deepEqual(new Uint8Array(await demo.arrayBuffer()), new Uint8Array([26, 69, 223, 163]));
});

test('OpenList files are scoped to the mount and streamed with their byte range', async t => {
  const upstream = await start(t, createServer(async (req, res) => {
    if (req.method === 'POST') {
      const body = JSON.parse(Buffer.concat(await Array.fromAsync(req)));
      assert.equal(req.headers.authorization, 'test-token');
      assert.match(body.path, /^\/夸克(?:\/|$)/);
      const entries = [{ name: '子目录', is_dir: true }, { name: '演示 #1.mp4', is_dir: false, size: 10 }, { name: 'readme.txt', is_dir: false }];
      const data = req.url.endsWith('/list') ? { content: entries, total: 3 } : { sign: 's:42', is_dir: false };
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ code: 200, data }));
      return;
    }
    const url = new URL(req.url, 'http://localhost');
    assert.equal(decodeURIComponent(url.pathname), '/d/夸克/演示 #1.mp4');
    assert.equal(url.searchParams.get('sign'), 's:42');
    assert.equal(req.headers.authorization, undefined);
    assert.equal(req.headers.range, 'bytes=2-4');
    res.writeHead(206, { 'Content-Type': 'application/octet-stream', 'Content-Range': 'bytes 2-4/10', 'Content-Length': '3' });
    res.end('234');
  }));
  const app = await start(t, createApp({ OPENLIST_URL: upstream, OPENLIST_TOKEN: 'test-token', OPENLIST_ROOT: '/夸克' }));
  const { entries } = await (await fetch(app + '/api/library')).json();
  assert.deepEqual(entries.map(x => x.name), ['子目录', '演示 #1.mp4']);
  const video = await fetch(app + '/api/video?path=' + encodeURIComponent('演示 #1.mp4'), { headers: { Range: 'bytes=2-4' } });
  assert.equal(video.status, 206);
  assert.equal(video.headers.get('content-type'), 'video/mp4');
  assert.equal(video.headers.get('content-range'), 'bytes 2-4/10');
  assert.equal(await video.text(), '234');
  const wrongSite = await fetch(app + '/api/library', { headers: { 'Sec-Fetch-Site': 'cross-site' } });
  assert.equal(wrongSite.status, 403);
});

test('upstream redirects produce a playback error with local proxy instructions', async t => {
  const upstream = await start(t, createServer((req, res) => {
    if (req.method === 'POST') return res.end(JSON.stringify({ code: 200, data: { sign: 'test' } }));
    res.writeHead(302, { Location: 'https://example.com/video.mp4' });
    res.end();
  }));
  const app = await start(t, createApp({ OPENLIST_URL: upstream, OPENLIST_TOKEN: 'abc', OPENLIST_ROOT: '/夸克' }));
  const response = await fetch(app + '/api/video?path=clip.mp4');
  assert.equal(response.status, 502);
  assert.match((await response.json()).error, /Web 代理/);
});
