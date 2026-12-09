const icons = {
  brand: '<path d="M4 13.5a4 4 0 0 1 4-4 5 5 0 0 1 9.8 1.3A3.6 3.6 0 0 1 18 18H8a4 4 0 0 1-4-4.5Z"/><path d="m10 14 2 2 4-4"/>',
  chat: '<path d="M20 11.5a7.7 7.7 0 0 1-8 7.5 8.6 8.6 0 0 1-3-.5L4 20l1.2-4.1A7.2 7.2 0 0 1 4 11.5 7.7 7.7 0 0 1 12 4a7.7 7.7 0 0 1 8 7.5Z"/><path d="M8 10h8m-8 4h5"/>',
  contact: '<rect x="5" y="4" width="14" height="16" rx="3"/><circle cx="12" cy="10" r="2.2"/><path d="M8 16a4 4 0 0 1 8 0"/>',
  group: '<circle cx="9" cy="8" r="3"/><path d="M3 19v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m1-14a3 3 0 0 1 0 6m5 8v-2a4 4 0 0 0-3-4"/>',
  cloud: '<path d="M7 18a4 4 0 1 1 .5-8A5 5 0 0 1 17 11a3.5 3.5 0 1 1 1 6.9H7Z"/>',
  bookmark: '<path d="M6 5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15l-6-4-6 4Z"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.8c0 1.6-2.4 2.1-2.4 3.4m0 3h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
  panel: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M14 5v14"/>',
  play: '<path d="m9 6 9 6-9 6Z" fill="currentColor" stroke="none"/>',
  video: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="m10 9 5 3-5 3Z"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  paperclip: '<path d="m20 11-7.7 7.7a4.6 4.6 0 0 1-6.5-6.5l8-8a3 3 0 0 1 4.2 4.2l-7.8 7.8a1.4 1.4 0 0 1-2-2l6.9-6.9"/>',
  send: '<path d="m20 4-6 16-3.4-6.6L4 10l16-6Z"/><path d="M20 4 10.6 13.4"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  link: '<path d="M11 7h6V13m0-6-7 7m3-7H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-1"/>',
};

const $ = selector => document.querySelector(selector);
const icon = name => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function glyph(name, className) {
  const node = element('span', className);
  node.innerHTML = icon(name);
  return node;
}

function button(className, label, action, iconName) {
  const node = element('button', className);
  node.type = 'button';
  if (iconName) node.append(glyph(iconName));
  node.append(document.createTextNode(label));
  node.addEventListener('click', action);
  return node;
}

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    $('#feedback').textContent = '浏览器存储不可用，刷新页面后可能丢失笔记或进度。';
  }
}

const sections = [
  { id: 'demo', title: '栖光影像组', short: '许知微：已上传两段预览', subtitle: '项目群 · 5 位示例成员', initials: '栖光', color: 'blue', kind: 'group', time: '09:46' },
  { id: 'zhiwei', title: '许知微', short: '我把封面顺序调整了一下', subtitle: '虚构联系人 · 视觉设计', initials: '微', color: 'coral', kind: 'person', time: '09:31', message: '我把封面顺序调整了一下。先放夜景，再接日落，开场的节奏会更清楚。', reply: '收到，我先看一下两段视频连起来的效果。', clip: 0 },
  { id: 'launch', title: '春季发布筹备', short: '岑雨桐：分镜稿更新了', subtitle: '项目群 · 6 位示例成员', initials: '春备', color: 'teal', kind: 'group', time: '09:18', author: '岑雨桐', message: '分镜稿更新了。结尾打算用潮线那段，大家可以先看一遍。', reply: '我会过一遍结尾，看看字幕可以放在哪儿。', clip: 1 },
  { id: 'jinghe', title: '周景禾', short: '字幕我改成两行了', subtitle: '虚构联系人 · 后期编辑', initials: '禾', color: 'sky', kind: 'person', time: '08:57', message: '字幕我改成两行了，第二行建议缩短一点。', reply: '好，我把第二行的文字再精简一下。' },
  { id: 'assets', title: '素材归档小组', short: '苏遥：原片已经归到目录里', subtitle: '项目群 · 4 位示例成员', initials: '素材', color: 'amber', kind: 'group', time: '昨天', author: '苏遥', message: '原片已经归到目录里，试播文件单独放在预览文件夹。', reply: '谢谢，我先检查一下预览文件。' },
  { id: 'yutong', title: '岑雨桐', short: '下午可以一起过一遍吗？', subtitle: '虚构联系人 · 项目策划', initials: '桐', color: 'rose', kind: 'person', time: '昨天', message: '下午可以一起过一遍吗？我想确认一下两个片段之间的过渡。', reply: '可以，先把想看的片段标出来。' },
  { id: 'yuanzhou', title: '程远舟', short: '发了一个新的配色参考', subtitle: '虚构联系人 · 动效设计', initials: '舟', color: 'slate', kind: 'person', time: '昨天', message: '发了一个新的配色参考，夜景用冷青色，片尾可以带一点暖色。', reply: '这个方向合适，我会对照两段素材看一下。' },
  { id: 'xiaoyu', title: '林晓屿', short: '片尾保留哪一版？', subtitle: '虚构联系人 · 内容编辑', initials: '屿', color: 'teal', kind: 'person', time: '周二', message: '片尾保留哪一版？我在整理这一轮的修改记录。', reply: '先保留海边日落那版。', clip: 1 },
  { id: 'cloud', title: '夸克网盘', short: '个人网盘目录', subtitle: '通过 OpenList 浏览已挂载的文件', mark: 'cloud', color: 'blue' },
  { id: 'inbox', title: '我的收藏', short: '链接与本地视频', subtitle: '仅在这台设备上可见', mark: 'bookmark', color: 'amber' },
];

const demos = [
  { id: 'aurora', title: '山脊上的极光', type: 'video', poster: '/media/aurora.webp', src: '/media/aurora.webm', subtitle: 'WebM · 00:08 · 640 × 360', source: '内置示例', time: '09:42' },
  { id: 'tide', title: '落日潮线', type: 'video', poster: '/media/tide.webp', src: '/media/tide.webm', subtitle: 'WebM · 00:08 · 640 × 360', source: '内置示例', time: '09:46' },
];

const storedMessages = read('cloud-desk:messages', []);
let messages = Array.isArray(storedMessages) ? storedMessages : [];
const progress = read('cloud-desk:progress', {});
let room;
let filter = 'all';
let activeMedia = null;
let cloudConfigured = false;
let cloud = { path: '', page: 0, entries: [], loading: false, ready: false, more: false, error: '' };
let cloudRequest = null;

function avatar(section) {
  if (section.initials) return element('span', 'avatar initials ' + section.color, section.initials);
  return glyph(section.mark, 'avatar ' + section.color);
}

function renderRooms() {
  const list = $('#rooms');
  const term = $('#search').value.trim().toLowerCase();
  list.replaceChildren();
  for (const section of sections.filter(item => (filter === 'all' || item.kind === filter) && (item.title + item.short).toLowerCase().includes(term))) {
    const node = button('room' + (room === section.id ? ' selected' : ''), '', () => openRoom(section.id));
    node.setAttribute('aria-label', section.title);
    if (room === section.id) node.setAttribute('aria-current', 'page');
    const copy = element('span', 'room-copy');
    const title = element('span', 'room-title');
    title.append(element('strong', '', section.title));
    if (section.kind === 'group') title.append(element('span', 'room-tag', '群聊'));
    const latest = messages.findLast(item => (item.room ?? 'inbox') === section.id);
    const preview = latest?.type === 'share' ? '夸克网盘分享' : latest?.title;
    copy.append(title, element('small', '', preview || section.short));
    node.append(avatar(section), copy);
    if (section.time) node.append(element('time', 'room-time', section.time));
    list.append(node);
  }
  if (!list.childElementCount) list.append(element('p', 'empty rooms-empty', '没有匹配的会话'));
  for (const node of document.querySelectorAll('[data-nav]')) {
    const current = node.dataset.nav === room || (node.dataset.nav === 'demo' && filter === 'all' && !['cloud', 'inbox'].includes(room));
    node.classList.toggle('current', current);
    if (current) node.setAttribute('aria-current', 'page');
    else node.removeAttribute('aria-current');
  }
  for (const node of document.querySelectorAll('[data-filter]')) {
    node.setAttribute('aria-pressed', String(node.dataset.filter === filter));
  }
}

function setFilter(value) {
  filter = value;
  renderRooms();
}

function stopMedia() {
  if (!activeMedia) return;
  const { video, close } = activeMedia;
  video.pause();
  video.removeAttribute('src');
  video.load();
  close();
  activeMedia = null;
}

function openRoom(id, refresh = false) {
  $('.shell').classList.remove('show-contacts');
  if (room === id && !refresh) return;
  room = id;
  $('#feedback').textContent = '';
  renderRooms();
  renderConversation();
  if (id === 'cloud' && cloudConfigured && !cloud.ready && !cloud.loading) loadCloud('');
}

function fileLabel(bytes) {
  if (typeof bytes !== 'number') return '夸克网盘';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB · 夸克网盘';
}

function videoCard(item, primary = false) {
  const card = element('article', 'video-card' + (primary ? ' featured' : ''));
  const cover = element('div', 'video-cover');
  const meta = element('div', 'video-meta');
  const text = element('div', 'video-copy');
  text.append(element('strong', '', item.title), element('span', '', item.subtitle));
  const toggle = button('icon-button video-toggle', '', play, 'play');
  toggle.setAttribute('aria-label', '播放 ' + item.title);
  meta.append(glyph('video', 'file-icon'), text, toggle);

  if (item.poster) {
    const image = element('img');
    image.src = item.poster;
    image.alt = '';
    cover.append(image);
    const playCover = button('cover-play', '', play, 'play');
    playCover.setAttribute('aria-label', '在会话中播放 ' + item.title);
    cover.append(playCover);
  }
  const error = element('p', 'play-error');
  error.setAttribute('role', 'status');

  function play() {
    if (activeMedia?.card === card) {
      stopMedia();
      renderDetails();
      toggle.focus();
      return;
    }
    stopMedia();
    error.textContent = '';
    const video = element('video', 'player');
    video.controls = true;
    video.playsInline = true;
    if (item.poster) video.poster = item.poster;
    video.src = item.src;
    const resumeAt = Number(progress[item.id] ?? 0);
    let lastSaved = Math.floor(resumeAt);
    function remember() {
      if (!video.duration || !Number.isFinite(video.duration)) return;
      const time = video.ended ? 0 : video.currentTime;
      if (Math.floor(time) === lastSaved) return;
      progress[item.id] = time;
      lastSaved = Math.floor(time);
      if (!item.temporary) save('cloud-desk:progress', progress);
    }
    video.addEventListener('loadedmetadata', () => {
      if (resumeAt > 0 && resumeAt < video.duration - 0.5) video.currentTime = resumeAt;
    });
    for (const event of ['timeupdate', 'seeked', 'ended']) video.addEventListener(event, remember);
    video.addEventListener('error', async () => {
      if (activeMedia?.video !== video) return;
      let message = '无法播放，请检查链接、文件访问权限或浏览器编码支持。';
      if (item.source === '夸克网盘') {
        try {
          const response = await fetch(item.src, { headers: { Range: 'bytes=0-0' } });
          if (!response.ok && response.headers.get('content-type')?.includes('application/json')) {
            message = (await response.json()).error;
          } else {
            await response.body?.cancel();
          }
        } catch {
          message = '无法连接 OpenList，请检查服务状态。';
        }
      }
      if (activeMedia?.video === video) error.textContent = message;
    });
    cover.append(video);
    card.classList.add('playing');
    toggle.setAttribute('aria-label', '收起 ' + item.title);
    toggle.innerHTML = icon('close');
    activeMedia = { card, video, item, close() {
      video.remove();
      card.classList.remove('playing');
      toggle.setAttribute('aria-label', '播放 ' + item.title);
      toggle.innerHTML = icon('play');
    } };
    renderDetails();
    video.play().catch(() => {});
    video.focus({ preventScroll: true });
  }

  card.append(cover, meta, error);
  return card;
}

function messageLine(author, time, person) {
  const row = element('div', 'message-heading');
  const badge = person ? avatar(person) : glyph('video', 'avatar');
  badge.classList.add('message-avatar');
  row.append(badge, element('strong', '', author));
  if (time) row.append(element('time', '', time));
  return row;
}

function renderDemo(conversation) {
  const day = element('div', 'date-divider', '今天 09:40');
  const zhiwei = sections.find(section => section.id === 'zhiwei');
  const intro = element('p', 'bubble intro', '上午的两段影像预览已经整理好了。先看极光那一段，再一起确认日落的转场。');
  conversation.append(day, messageLine('许知微', '09:41', zhiwei), intro);
  conversation.append(videoCard(demos[0], true));
  conversation.append(messageLine('许知微', demos[1].time, zhiwei), videoCard(demos[1]));
  conversation.append(element('p', 'bubble outgoing', '好的，我先看一下夜景的开场。'));
}

function renderContact(conversation, section) {
  conversation.append(element('div', 'date-divider', section.time),
    messageLine(section.author || section.title, '', section),
    element('p', 'bubble intro', section.message));
  if (section.clip !== undefined) conversation.append(videoCard(demos[section.clip]));
  conversation.append(element('p', 'bubble outgoing', section.reply));
}

function renderSaved(conversation) {
  const items = messages.filter(item => (item.room ?? 'inbox') === room);
  if (!items.length && room === 'inbox') {
    const empty = element('div', 'empty centered');
    empty.append(glyph('bookmark', 'empty-mark'), element('h3', '', '收藏还是空的'),
      element('p', '', '在这里保存视频直链、夸克分享和笔记。'),
      button('secondary', '添加到收藏', () => $('#add-dialog').showModal(), 'plus'));
    conversation.append(empty);
    return;
  }
  if (items.length) conversation.append(element('div', 'date-divider', room === 'inbox' ? '本机收藏' : '本机消息'));
  for (const item of items) {
    if (item.type === 'video') {
      conversation.append(videoCard(item));
    } else if (item.type === 'share') {
      const link = element('a', 'share-card');
      link.href = item.src;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const copy = element('span', 'video-copy');
      copy.append(element('strong', '', '夸克网盘分享'), element('span', '', '在夸克原站打开，保存后可从挂载目录播放'));
      link.append(glyph('cloud', 'file-icon'), copy, glyph('link'));
      conversation.append(link);
    } else {
      conversation.append(element('p', 'bubble outgoing', item.title));
    }
  }
}

async function loadCloud(path, page = 1) {
  cloudRequest?.abort();
  const request = new AbortController();
  cloudRequest = request;
  if (page === 1) cloud = { path, page: 0, entries: [], loading: true, ready: false, more: false, error: '' };
  cloud.loading = true;
  cloud.error = '';
  if (room === 'cloud') renderConversation();
  try {
    const query = new URLSearchParams({ path, page });
    const response = await fetch('/api/library?' + query, { signal: request.signal });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    if (cloudRequest !== request) return;
    cloud.entries.push(...data.entries);
    cloud.page = page;
    cloud.more = data.more;
    cloud.ready = true;
  } catch (error) {
    if (cloudRequest !== request) return;
    cloud.error = error.message === 'Failed to fetch' ? '无法连接本地服务。' : error.message;
  } finally {
    if (cloudRequest === request) {
      cloud.loading = false;
      cloudRequest = null;
      if (room === 'cloud') renderConversation();
    }
  }
}

function renderCloud(conversation) {
  if (!cloudConfigured) {
    const empty = element('div', 'empty centered');
    empty.append(glyph('cloud', 'empty-mark'), element('h3', '', '连接夸克网盘'),
      element('p', '', '在 OpenList 挂载夸克目录，然后按 README 填写本地配置并重启工作台。'),
      button('secondary', '使用帮助', () => $('#help-dialog').showModal(), 'help'));
    conversation.append(empty);
    return;
  }
  const crumb = element('div', 'pathbar');
  const parts = cloud.path ? cloud.path.split('/') : [];
  crumb.append(button('chip', '网盘目录', () => loadCloud(''), 'cloud'));
  parts.forEach((part, index) => {
    crumb.append(glyph('chevron'), button('chip', part, () => loadCloud(parts.slice(0, index + 1).join('/'))));
  });
  conversation.append(crumb);
  for (const entry of cloud.entries) {
    const path = cloud.path ? cloud.path + '/' + entry.name : entry.name;
    if (entry.directory) {
      conversation.append(button('folder-card', entry.name, () => loadCloud(path), 'folder'));
      continue;
    }
    conversation.append(videoCard({
      id: 'quark:' + path, title: entry.name, subtitle: fileLabel(entry.size),
      src: '/api/video?' + new URLSearchParams({ path }), source: '夸克网盘',
    }));
  }
  if (cloud.loading) conversation.append(element('p', 'empty', '正在读取网盘目录…'));
  else if (cloud.error) {
    conversation.append(element('p', 'empty', cloud.error),
      button('secondary', '重试', () => loadCloud(cloud.path, cloud.page + 1)));
  } else if (cloud.more) {
    conversation.append(button('secondary', '加载更多', () => loadCloud(cloud.path, cloud.page + 1)));
  } else if (!cloud.entries.length) {
    conversation.append(element('p', 'empty', '该目录没有可播放的视频或子文件夹。'));
  }
}

function renderConversation() {
  stopMedia();
  const section = sections.find(item => item.id === room);
  $('#room-avatar').replaceChildren(avatar(section));
  $('#room-title').textContent = section.title;
  $('#room-subtitle').textContent = section.subtitle;
  const conversation = $('#conversation');
  conversation.replaceChildren();
  conversation.scrollTop = 0;
  if (room === 'demo') renderDemo(conversation);
  if (room === 'cloud') renderCloud(conversation);
  if (section.message) renderContact(conversation, section);
  renderSaved(conversation);
  const input = $('#message');
  input.placeholder = room === 'cloud' || room === 'inbox'
    ? '写笔记，或粘贴视频链接…'
    : '给 ' + section.title + ' 发一条本机消息…';
  renderDetails();
}

function renderDetails() {
  const details = $('#details');
  details.replaceChildren(element('h2', '', '会话资料'));
  const item = activeMedia?.item;
  const card = element('div', 'detail-card');
  const section = sections.find(item => item.id === room);
  card.append(avatar(section), element('strong', '', item?.title ?? section.title),
    element('span', '', item?.source ?? section.short));
  details.append(card);
  if (room === 'demo') {
    details.append(element('h3', '', '会话文件'));
    for (const demo of demos) {
      const node = button('detail-file', demo.title, () => {
        const target = Array.from(document.querySelectorAll('.video-toggle')).find(control =>
          control.getAttribute('aria-label') === '播放 ' + demo.title ||
          control.getAttribute('aria-label') === '收起 ' + demo.title);
        target?.closest('.video-card').scrollIntoView({ block: 'nearest' });
        if (target?.getAttribute('aria-label') === '播放 ' + demo.title) target.click();
      }, 'video');
      details.append(node);
    }
  }
  const storage = element('div', 'detail-tip');
  storage.append(glyph('bookmark'), element('p', '', '视频进度与收藏保存在当前浏览器。'));
  details.append(storage);
}

function webLink(text) {
  try {
    const url = new URL(text);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function addText(raw, onlyLink = false) {
  const text = raw.trim();
  if (!text) return '请输入笔记或视频链接。';
  const embedded = text.match(/https?:\/\/pan\.quark\.cn\/s\/[A-Za-z0-9_-]+(?:\?[^\s<>"，。；]*)?/i);
  const url = webLink(embedded ? embedded[0] : text);
  const isShare = url?.hostname === 'pan.quark.cn' && url.pathname.startsWith('/s/');
  if (onlyLink && !url) return '请输入有效的 HTTP(S) 视频直链或夸克分享链接。';
  let title = text;
  let type = 'note';
  if (url) {
    type = isShare ? 'share' : 'video';
    const leaf = url.pathname.split('/').filter(Boolean).at(-1);
    try {
      title = leaf ? decodeURIComponent(leaf) : url.hostname;
    } catch {
      title = leaf || url.hostname;
    }
  }
  const destination = room === 'cloud' ? 'inbox' : room;
  messages = [...messages, { id: crypto.randomUUID(), room: destination, type, title, src: url?.href, subtitle: '链接 · 浏览器播放', source: '收藏链接' }];
  save('cloud-desk:messages', messages.filter(item => !item.temporary));
  if (destination === 'inbox') filter = 'all';
  openRoom(destination, true);
  $('#conversation').scrollTop = $('#conversation').scrollHeight;
  return '';
}

for (const node of document.querySelectorAll('[data-icon]')) node.innerHTML = icon(node.dataset.icon);
for (const node of document.querySelectorAll('[data-nav]')) node.addEventListener('click', () => {
  setFilter('all');
  openRoom(node.dataset.nav);
});
for (const node of document.querySelectorAll('[data-filter]')) node.addEventListener('click', () => {
  setFilter(node.dataset.filter);
  if (node.closest('.rail')) $('.shell').classList.add('show-contacts');
});
for (const node of document.querySelectorAll('.dialog-close')) node.addEventListener('click', () => node.closest('dialog').close());
$('#search').addEventListener('input', renderRooms);
$('#add').addEventListener('click', () => $('#add-dialog').showModal());
$('#insert-link').addEventListener('click', () => $('#add-dialog').showModal());
$('#show-demo').addEventListener('click', () => { setFilter('all'); openRoom('demo'); });
$('#mobile-contacts').addEventListener('click', () => $('.shell').classList.toggle('show-contacts'));
$('#help').addEventListener('click', () => $('#help-dialog').showModal());
$('#attach').addEventListener('click', () => $('#files').click());
$('#dialog-file').addEventListener('click', () => $('#files').click());
$('#toggle-details').addEventListener('click', () => {
  const visible = $('.shell').classList.toggle('details-overlay');
  $('#toggle-details').setAttribute('aria-expanded', String(visible));
});
$('#files').addEventListener('change', event => {
  const files = Array.from(event.currentTarget.files);
  if (!files.length) return;
  const dialog = $('#add-dialog');
  if (dialog.open) dialog.close();
  const destination = room === 'cloud' ? 'inbox' : room;
  for (const file of files) {
    messages.push({
      id: crypto.randomUUID(), room: destination, type: 'video', title: file.name, src: URL.createObjectURL(file),
      subtitle: '本地文件 · 仅当前标签页', source: '本地文件', temporary: true,
    });
  }
  event.currentTarget.value = '';
  if (destination === 'inbox') filter = 'all';
  openRoom(destination, true);
  $('#conversation').scrollTop = $('#conversation').scrollHeight;
});
$('#composer').addEventListener('submit', event => {
  event.preventDefault();
  const input = $('#message');
  const error = addText(input.value);
  $('#feedback').textContent = error;
  if (!error) input.value = '';
});
$('#message').addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    $('#composer').requestSubmit();
  }
});
$('#add-link').addEventListener('submit', event => {
  event.preventDefault();
  const input = $('#link');
  const error = addText(input.value, true);
  if (error) {
    input.setCustomValidity(error);
    input.reportValidity();
    return;
  }
  input.value = '';
  $('#add-dialog').close();
});
$('#link').addEventListener('input', event => event.currentTarget.setCustomValidity(''));
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
    event.preventDefault();
    $('.shell').classList.add('show-contacts');
    $('#search').focus();
    $('#search').select();
  }
});
$('#search').addEventListener('focus', () => $('.shell').classList.add('show-contacts'));

openRoom('demo');
fetch('/api/config')
  .then(response => response.json())
  .then(({ configured }) => {
    cloudConfigured = configured;
    $('#connection').textContent = configured ? 'OpenList 已配置' : '本机工作台';
    if (room === 'cloud' && configured) loadCloud('');
  })
  .catch(() => { $('#connection').textContent = '本机服务连接失败'; });
