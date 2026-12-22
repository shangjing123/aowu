<p align="center">
  <a href="https://shangjing123.github.io/aowu/"><img src="docs/assets/aowu.jpg" alt="嗷呜 AOWU — Xiaobao the corgi on the interactive product page" width="920"></a>
</p>

<h1 align="center">嗷呜 AOWU</h1>

<p align="center">
  A local-first pet companion for the moments you spend apart.<br>
  Explore Xiaobao’s 3D home, try a smart collar, keep a care journal and collect photo stickers.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/AOWU-1.1.0-286341?style=flat-square" alt="AOWU 1.1.0">
  <img src="https://img.shields.io/badge/Node.js-22%20%7C%2024-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js 22 and 24">
  <img src="https://img.shields.io/badge/local--first-IndexedDB-168f91?style=flat-square" alt="Local-first IndexedDB">
  <img src="https://img.shields.io/badge/Three.js-r183-274037?style=flat-square&logo=three.js&logoColor=white" alt="Three.js r183">
  <a href="https://github.com/shangjing123/aowu/actions/workflows/ci.yml"><img src="https://github.com/shangjing123/aowu/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

<p align="center">
  <a href="https://shangjing123.github.io/aowu/app/#home"><strong>Live interactive demo</strong></a>
  ·
  <a href="#five-minute-installation"><strong>Five-minute installation</strong></a>
  ·
  <a href="https://github.com/shangjing123/aowu/issues"><strong>Report an issue</strong></a>
</p>

> [!NOTE]
> The [product page](https://shangjing123.github.io/aowu/) and [interactive app](https://shangjing123.github.io/aowu/app/#home) work without signing in or entering an API key. The interface is in Chinese. See the [中文使用说明](README.zh-CN.md) for the Chinese guide.

> [!IMPORTANT]
> **Interactive prototype.** The corgi, living room video, device pairing, pulse and activity values are simulations. They cannot tell you whether a real animal is safe or diagnose a condition. Photos and manual entries are real browser data. Export important records before clearing site storage.

## What is AOWU?

AOWU is a mobile web companion for people who miss their dog while they are out. Walk through the apartment from a corgi’s point of view, switch to the overhead camera and tap the sofa. Xiaobao walks over, settles down and leaves you a short message.

The same app lets you track meals and water, keep dated photos and turn a favourite picture into a sticker. The app has no account system or analytics. On-device image segmentation and care lookup work without a model subscription.

## Five components

| Component | Everyday use | Entry point |
| --- | --- | ---: |
| [3D home](docs/app/room.js) | Look around, feed the dog, play ball or take a nap. | [空间](https://shangjing123.github.io/aowu/app/#home) |
| [Xiaobao’s voice](docs/app/pet-voice.js) | Read short first-person lines as the dog moves, eats and rests. | [心声](https://shangjing123.github.io/aowu/app/#home) |
| [PulseLink](docs/app/pulselink.js) | Try simulated pairing, inspect the pulse chart and switch off demo data. | [健康](https://shangjing123.github.io/aowu/app/#health) |
| [Care journal](docs/app/dashboard.js) | Log daily care, check previous dates and export a calendar reminder. | [历史记录](https://shangjing123.github.io/aowu/app/#history) |
| [Sticker jar](docs/app/jar.js) | Cut out a pet photo, refine the edge and drop it into the jar. | [收集](https://shangjing123.github.io/aowu/app/#jar) |

The room uses real-time 3D geometry and a multi-pose 2.5D corgi. The camera modes share one activity state. The images below link directly to the three main screens.

<p align="center">
  <a href="https://shangjing123.github.io/aowu/app/#home"><img width="30%" src="docs/assets/home.jpg" alt="小宝的家 · 3D home"></a>
  <a href="https://shangjing123.github.io/aowu/app/#health"><img width="30%" src="docs/assets/health.jpg" alt="健康 · PulseLink"></a>
  <a href="https://shangjing123.github.io/aowu/app/#jar"><img width="30%" src="docs/assets/jar.jpg" alt="收集 · Sticker jar"></a>
</p>

## Online demo vs. local installation

| Capability | Online demo | Local installation |
| --- | --- | --- |
| Pet view, room overview, feeding and sleep | Interactive | Interactive |
| PulseLink and living room camera | Simulated | Simulated |
| Journal, cutouts, stickers and exports | Current browser | Current browser on the local origin |
| Action-based pet dialogue | Built-in lines | Built-in lines |
| Generate one extra line through a model | Built-in preview only | Optional, explicit request with local credentials |
| API key | Never requested | Optional, outside the web directory |

## Requirements

- A current browser with WebGL 2, WebAssembly and IndexedDB for the full experience.
- Python 3.9 or later for the included local preview server.
- Node.js 22 or 24 and npm for development checks. Opening the site does not require Node.js.

The project ships the browser runtime and assets. A fresh checkout runs without a build step or dependency install.

| Component | Version |
| --- | --- |
| Three.js | `0.183.2` |
| MediaPipe Tasks Vision | `0.10.32` |
| Node.js test matrix | `22.x` and `24.x` |
| Local preview | Python standard library |

[CI](.github/workflows/ci.yml) runs syntax, static file, behaviour and provider-adapter checks on Ubuntu. The [browser QA scripts](qa) use Playwright with Chrome separately.

## Five-minute installation

Clone the repository and start the local preview from the checkout.

```sh
git clone https://github.com/shangjing123/aowu.git
cd aowu
python3 scripts/serve.py --open
```

On Windows, use `py -3 scripts/serve.py --open`. The launcher binds to `127.0.0.1` and prints its URL. The default port is 4173. If the port is in use, the launcher picks a free one. Use HTTP for the local preview so modules, models and WASM can load.

### Open the AOWU app

Open [the local introduction](http://127.0.0.1:4173/) and select **进入小宝的家**, or go directly to [the local app](http://127.0.0.1:4173/app/#home). Substitute the port printed by the launcher if necessary.

- **空间** opens Xiaobao’s home. Choose **视角** to change the camera.
- **健康** opens the collar demo, daily entries and care assistant.
- **收集** opens the sticker jar. Scroll to **基本设置** for the profile and voice settings.

### API Key

This step is optional. The public site never reads a private configuration file. To generate a new line of dialogue on your own machine, copy the empty [configuration template](.env.example) once, unless you already have a local file.

```sh
cp -n .env.example .env.local
```

Open `.env.local` in a text editor. Enter the values after the equals signs.

```dotenv
AOWU_API_URL=
AOWU_API_MODEL=
AOWU_API_KEY=
```

Use your provider’s complete HTTPS URL ending in `/chat/completions`, a supported model ID and a key for that service. The adapter expects Bearer authorization and a text response under `choices[0].message.content`. A matching environment variable takes precedence over the file.

Open **收集 → 基本设置 → 小宝心声设置 → 生成一句新心声**. The [local adapter](scripts/voice.py) sends one fixed writing prompt when you press the button. The provider may charge for the request. It receives no photos, journal entries or care questions. Review the line and choose **到小屋里看这句话** to display it once. The line disappears on reload.

Keep `.env.local` in the repository root. Never place it in `docs/`, commit it, or paste its contents into an issue. See [SECURITY.md](SECURITY.md).

### Use the project from the command line

```sh
npm run dev
npm run check
python3 -m unittest discover -s tests -p 'test_*.py'
```

Run the checks in a second terminal while the preview is open. To publish your own static copy, serve [docs/](docs/) unchanged. This repository uses GitHub Pages from the `main` branch and the `/docs` folder. No provider settings are needed for deployment.

## How to use the components

### 3D home

```text
空间 → 视角 → 小屋全景 → 喂食 → 小睡
```

Drag to rotate the room, pinch or scroll to zoom and tap a clear spot to walk. The third view uses a prerecorded living room loop. Switching views keeps the current activity.

### Xiaobao’s voice

```text
吃了两口 → 走向沙发 → 小睡 → 醒来
```

The two most recent lines appear in the lower left. Tap a line to open the day’s activity. The character stops chatting during sleep. A line such as “我困了，主人，我要去沙发上睡一会儿。” describes a virtual action.

### PulseLink

```text
健康 → 项圈详情 → 退出演示 → 重新体验
```

Watch the simulated pulse chart update, then turn off the demonstration. The room and health views share this preference. Device values never become manual health entries.

### Care journal

```text
健康 → 记一笔 → 饮水 → 历史记录
```

Record two drinks on the same date to see the total. Manual records take priority over demonstration values. Try **问问嗷呜** to look up the day’s notes locally. The assistant cannot diagnose illnesses or prescribe treatment.

### Sticker jar

```text
收集 → 拍照收集 → 选择主体 → 修整轮廓 → 保存 → 摇一摇
```

Start with a sample or a photo. Adjust the crop and mark the subject, then erase or restore edges. Use a manual outline if segmentation is unavailable. The trial jar leaves your saved collection unchanged.

## Local data and outputs

| Component | Default local data |
| --- | --- |
| 3D home | Preferences in IndexedDB, current camera in memory |
| Xiaobao’s voice | Current lines in memory, optional provider settings in root `.env.local` |
| PulseLink | Demo preference in IndexedDB, simulated readings in memory |
| Care journal | IndexedDB `aowu-pocket-world` stores `settings`, `records` and `plans` |
| Sticker jar | Local photos and sticker blobs, downloadable PNGs |

Exports include HTML records, printable cards, PNG images and calendar files. Copies saved to your device or shared through another app remain there after you clear the site. Read [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md) before sharing.

## License and third-party assets

The original project is published for viewing. No additional license for reuse of the original code or artwork is granted here. Contact the maintainer before redistribution. Third-party software, scene components, textures and video retain their own terms. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) before contributing. Please reproduce issues with sample data and omit personal photos and credentials.

