<div align="center">

# 云笺 · 夸克视频工作台

**用会话整理视频，点开消息就在原处播放。**

桌面端优先 · 免安装依赖 · 本机运行 · 支持 OpenList

[快速开始](#快速开始) · [接入夸克网盘](#接入夸克网盘) · [片源支持](#片源支持) · [开发与验证](#开发与验证)

</div>

![云笺桌面界面，左侧是导航，中间是虚构联系人和群聊，右侧是含视频卡片的会话](docs/workspace.png)

## 功能

- **会话内播放** — 视频在消息卡片里展开。切换会话会停止当前视频，下次打开时从保存的进度继续。
- **虚构联系人** — 内置五位联系人和三个群聊，可按类型筛选或按名称搜索。每个会话的示例内容和本机消息独立保存。
- **夸克网盘目录** — 通过 OpenList 浏览挂载的文件夹，直接点开其中的视频。播放请求按需传输，支持进度拖动。
- **本机收藏** — 收藏视频直链、夸克分享链接和笔记，也可以从设备选取视频试播。使用 Ctrl / ⌘ + K 搜索会话。
- **离线演示** — 内置两段原创 WebM 短片，启动后即可验证播放体验。

## 快速开始

需要 [Node.js](https://nodejs.org/) 22 或更新版本。在项目目录运行：

~~~sh
npm start
~~~

打开 [http://127.0.0.1:4173](http://127.0.0.1:4173)，进入「栖光影像组」，点击「山脊上的极光」。左侧可切换联系人和群聊。示例身份和消息为虚构内容，发送的消息仅在当前浏览器保存。

## 接入夸克网盘

OpenList 负责连接夸克网盘，云笺负责在会话里展示和播放视频。已经运行 OpenList 的用户可以直接从第 2 步开始。

### 1. 在本机启动 OpenList

启动 Docker Desktop 后，在 PowerShell 或其他终端运行以下命令。容器端口只映射到本机，配置保存在 Docker 卷 `openlist-data`。

~~~sh
docker run -d --name openlist --restart unless-stopped -p 127.0.0.1:5244:5244 -v openlist-data:/opt/openlist/data openlistteam/openlist:latest
docker logs openlist
~~~

从首次启动日志查看 `admin` 的初始密码，打开 [OpenList 管理后台](http://127.0.0.1:5244/@manage) 登录。已有同名容器时，可用 `docker start openlist` 启动。也可以按官方文档直接安装 Windows 版本。 [Docker 安装文档](https://doc.oplist.org/guide/installation/docker) · [Windows 安装文档](https://doc.oplist.org/guide/installation/manual)

### 2. 挂载自己的夸克网盘

1. 在 OpenList 后台进入「存储 → 添加」，选择 **夸克 TV（QuarkTV）**，挂载路径设置为 `/夸克`。
2. 打开 **Web 代理** 和 **启用签名** 后保存。云笺使用 OpenList 的签名下载地址接收视频数据。
3. 返回存储列表，用手机夸克 App 扫码并确认。二维码未显示时切换到「表格布局」。扫码后，将这条存储禁用一次，再重新启用。
4. 打开 [OpenList 首页](http://127.0.0.1:5244/)，进入 `/夸克`，确认能看到文件，并选一个 MP4 试播。 [夸克驱动文档](https://doc.oplist.org/guide/drivers/quark) · [存储通用设置](https://doc.oplist.org/guide/drivers/common)

### 3. 配置云笺并试播

在 OpenList 后台的「设置 → 其他 → 令牌」复制 OpenList 令牌。把项目根目录的 `.env.example` **复制**为 `.env`，编辑为下面的格式。`OPENLIST_ROOT` 要与上一步设置的挂载路径一致。 [OpenList 令牌文档](https://doc.oplist.org/configuration/other#token)

~~~dotenv
PORT=4173
OPENLIST_URL=http://127.0.0.1:5244
OPENLIST_TOKEN=YOUR_OPENLIST_TOKEN
OPENLIST_ROOT=/夸克
~~~

把 `YOUR_OPENLIST_TOKEN` 替换为实际令牌即可。真实令牌只放在本机的 `.env` 中，Git 会忽略该文件。修改后重启 `npm start`，打开 [云笺](http://127.0.0.1:4173/)，从左侧「网盘文件」进入夸克目录并点击视频卡片。

### 常见问题

- **云笺仍显示需要连接夸克**。确认文件名是 `.env`，文件在项目根目录，并且修改后重启了云笺。
- **无法读取目录**。先确认 OpenList 首页能打开该目录，再核对服务地址、令牌和挂载路径。
- **有文件但播放失败**。在 OpenList 试播同一文件，再检查存储的 Web 代理、签名和文件权限。也可以用 H.264 编码的 MP4 排查浏览器格式兼容性。

## 片源支持

| 片源 | 使用方式 |
| --- | --- |
| 夸克个人网盘 | 从已挂载的 OpenList 目录选取文件，在当前会话播放。 |
| 夸克分享链接 | 在收藏中保存分享卡片，从夸克原站打开。保存到挂载目录后，可回工作台播放。 |
| 视频直链 | 粘贴 HTTP(S) 视频地址。可播格式由浏览器和文件编码决定，推荐 H.264 MP4 或 VP8/VP9 WebM。 |
| 本地文件 | 点击输入区的附件图标，选择视频。文件留在当前标签页，刷新后可重新选择。 |

进度、笔记和链接收藏存放在当前浏览器。若浏览器禁止本地存储，当次仍可使用。

## 开发与验证

~~~sh
npm run check
npm test
~~~

- **public/** 放置原生 HTML、CSS、JavaScript 和演示短片。
- **server.mjs** 负责提供静态页面、读取 OpenList 目录和转发视频字节范围。
- **test/** 使用本地 OpenList 模拟服务覆盖目录过滤、签名播放、Range 和错误反馈。

项目以 [douyin-workspace](https://github.com/lugaorunf-max/douyin-workspace) 的会话内视频交互为参考。云笺采用独立界面，与钉钉、夸克和 OpenList 无官方关联。

## 许可

[MIT](LICENSE)。
