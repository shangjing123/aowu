<p align="center">
  <a href="https://shangjing123.github.io/aowu/"><img src="docs/assets/aowu.jpg" alt="嗷呜 AOWU — Xiaobao the corgi on the interactive product page" width="920"></a>
</p>

<h1 align="center">嗷呜 AOWU</h1>

<p align="center">
  不在家时，也能陪陪它。<br>
  和小宝在 3D 小屋里玩一会儿，体验智能项圈，记下它的日常，把喜欢的瞬间装进贴纸罐。
</p>

<p align="center">
  <img src="https://img.shields.io/badge/AOWU-1.1.0-286341?style=flat-square" alt="AOWU 1.1.0">
  <img src="https://img.shields.io/badge/Node.js-22%20%7C%2024-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js 22 and 24">
  <img src="https://img.shields.io/badge/local--first-IndexedDB-168f91?style=flat-square" alt="Local-first IndexedDB">
  <img src="https://img.shields.io/badge/Three.js-r183-274037?style=flat-square&logo=three.js&logoColor=white" alt="Three.js r183">
  <a href="https://github.com/shangjing123/aowu/actions/workflows/ci.yml"><img src="https://github.com/shangjing123/aowu/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

<p align="center">
  <a href="https://shangjing123.github.io/aowu/app/#home"><strong>在线体验</strong></a>
  ·
  <a href="#五分钟安装"><strong>五分钟安装</strong></a>
  ·
  <a href="https://github.com/shangjing123/aowu/issues"><strong>反馈问题</strong></a>
</p>

> [!NOTE]
> [产品介绍页](https://shangjing123.github.io/aowu/) 和 [小宝的家](https://shangjing123.github.io/aowu/app/#home) 都可以直接打开，无需登录或填写 API Key。另见 [English README](README.md)。

> [!IMPORTANT]
> **当前为交互原型。** 小宝的活动、客厅视频、项圈连接和心率均为演示，不能据此判断真实宠物的状态。手动记录和照片会保存在当前浏览器，请在清理网站数据前导出。

## 嗷呜是什么？

离开家以后，偶尔想看看小狗在忙什么。打开嗷呜，可以从柯基的视角看看熟悉的客厅。切到全景，点一下沙发，小宝会走过去，跳上去，留下一句「我给你留了个位置，回来挨着我坐吧」。

你还可以记下真实的饮水、进食和养护计划，给每次拍照存一份原图，再为喜欢的瞬间做张贴纸。抠图、养护问答和记录都在浏览器内完成。

## 五个组成部分

| 模块 | 可以做什么 | 入口 |
| --- | --- | ---: |
| [3D 小屋](docs/app/room.js) | 切换三种镜头，陪小宝玩球、吃饭和小睡 | [空间](https://shangjing123.github.io/aowu/app/#home) |
| [小宝心声](docs/app/pet-voice.js) | 随动作读到小宝的第一人称小短句 | [心声](https://shangjing123.github.io/aowu/app/#home) |
| [PulseLink](docs/app/pulselink.js) | 模拟项圈配对，查看电量、信号和心率曲线 | [健康](https://shangjing123.github.io/aowu/app/#health) |
| [养护档案](docs/app/dashboard.js) | 记录饮食、复诊、照片，导出日历计划 | [历史记录](https://shangjing123.github.io/aowu/app/#history) |
| [贴纸收藏罐](docs/app/jar.js) | 把相片里的小狗抠出来、描边、入罐 | [收集](https://shangjing123.github.io/aowu/app/#jar) |

小屋使用实时 3D 场景，柯基采用多姿态图集制作的 2.5D 角色。点下方截图即可打开对应界面。

<p align="center">
  <a href="https://shangjing123.github.io/aowu/app/#home"><img width="30%" src="docs/assets/home.jpg" alt="小宝的家 · 3D home"></a>
  <a href="https://shangjing123.github.io/aowu/app/#health"><img width="30%" src="docs/assets/health.jpg" alt="健康 · PulseLink"></a>
  <a href="https://shangjing123.github.io/aowu/app/#jar"><img width="30%" src="docs/assets/jar.jpg" alt="收集 · Sticker jar"></a>
</p>

## 在线版与本机版

| 功能 | GitHub Pages | 本机运行 |
| --- | --- | --- |
| 逛小屋、玩球、喂食 | 可以互动 | 可以互动 |
| 项圈和客厅摄像头 | 模拟 | 模拟 |
| 记录与贴纸 | 当前浏览器 | 本机访问地址下的浏览器，数据独立 |
| 小宝心声 | 内置台词 | 内置台词，可选模型单次创作 |
| API Key | 无需填写 | 仅填写在本机项目根目录 |

## 运行要求

- 推荐使用支持 WebGL 2、WebAssembly、IndexedDB 的现代浏览器。
- 本机启动器使用 Python 3.9 以上版本。运行前端检查需要 Node.js 22 或 24 和 npm。
- 仓库内已附浏览器运行资源，无需安装前端依赖或打包。

| 组件 | 版本 |
| --- | --- |
| Three.js | `0.183.2` |
| MediaPipe Tasks Vision | `0.10.32` |
| Node.js 测试环境 | `22.x`、`24.x` |

## 五分钟安装

```sh
git clone https://github.com/shangjing123/aowu.git
cd aowu
python3 scripts/serve.py --open
```

Windows 使用 `py -3 scripts/serve.py --open`。默认只监听本机 4173 端口。若端口占用，请用终端打印的地址。

### 打开应用

从 [本机介绍页](http://127.0.0.1:4173/) 点「进入小宝的家」，或直接访问 [本机应用](http://127.0.0.1:4173/app/#home)。建议使用启动器打开，以便浏览器正确加载模型和脚本。

### API Key

可选功能。想让模型多写一句心声时，在项目根目录创建 `.env.local`，已有文件就直接打开。

```sh
cp -n .env.example .env.local
```

在等号右边依次填写自己信任的服务商提供的完整 HTTPS 接口地址、模型 ID 和密钥。接口路径应以 `/chat/completions` 结束，使用 Bearer 授权，返回 `choices[0].message.content` 文本。相同名称的环境变量优先。

```dotenv
AOWU_API_URL=
AOWU_API_MODEL=
AOWU_API_KEY=
```

进入 **收集 → 基本设置 → 小宝心声设置 → 生成一句新心声**。每次点击由本机启动器请求一次服务商，可能产生费用。只发送固定的创作提示，不发送照片、档案或养护问答。预览后选择「到小屋里看这句话」，刷新即清除。

切勿把配置放进 `docs/`、截图或公开仓库。安全说明见 [SECURITY.md](SECURITY.md)。

### 命令行

```sh
npm run dev
npm run check
python3 -m unittest discover -s tests -p 'test_*.py'
```

另开终端运行检查。部署静态页面时，GitHub Pages 选 `main` 分支的 `/docs` 目录，保留目录结构。

## 怎么体验五个模块

### 3D 小屋

空间 → 视角 → 小屋全景 → 喂食 → 小睡。拖动画面调整镜头，双指或滚轮缩放。点空地让小宝走过去。

### 小宝心声

留意左下角最近两句话。点气泡能回看当天动态。睡着后暂停闲聊，醒来再和主人说话。

### PulseLink

健康 → 项圈详情。切换演示开关，再回空间查看读数变化。关闭演示后仍可手动记一笔。

### 养护档案

健康 → 记一笔 → 饮水 → 历史记录。当天多次饮水会累加，手填信息优先。「问问嗷呜」支持本机检索，不提供诊疗。

### 贴纸收藏罐

收集 → 拍照收集 → 确认主体 → 修整轮廓 → 保存。抠图失败时可手动圈选。「试装一罐」只放入演示贴纸。

## 本机数据和导出

| 模块 | 默认位置 |
| --- | --- |
| 3D 小屋 | 浏览器偏好和当前页面内存 |
| 小宝心声 | 本次页面内存，模型配置保留在本机的 `.env.local` |
| 项圈 | 演示开关在 IndexedDB，模拟读数在内存 |
| 养护档案 | IndexedDB 的 `aowu-pocket-world` 数据库 |
| 贴纸罐 | 浏览器内的照片与贴纸，可导出 PNG |

支持 HTML 档案、打印卡、PNG 和日历文件。下载或分享产生的副本请单独管理。详见 [隐私说明](PRIVACY.md)。

## 授权与素材

本次公开展示未给原创代码和美术素材附加新的使用许可。第三方软件和素材保留原许可，详见 [来源清单](THIRD_PARTY_NOTICES.md)。

## 参与项目

请阅读 [参与指南](CONTRIBUTING.md) 和 [社区约定](CODE_OF_CONDUCT.md)，提交问题时请用示例数据。

