# 送你一场跨年烟花

一张可以互动的跨年倒计时贺卡网页。

**流程：** 拆信封 → 开场字幕 → 实时倒计时 → 零点倒数 → 最后一封信。

倒计时页面上可以点夜空放烟花、许愿放孔明灯、抽新年签。许下的愿望和抽到的签都能做成分享海报。

[打开贺卡](https://3zfn2h4il7obo.ok.kimi.link/) · [查看访问统计](https://3zfn2h4il7obo.ok.kimi.link/stats.html) · [下载单文件贺卡](https://github.com/freshman-sustc/Happy-New-Year/raw/refs/heads/main/dist/index.html)

## 怎么分享

- **发链接**　复制上方「打开贺卡」的网址，对方用手机浏览器打开即可。想提前体验零点效果，可以选择「提前跨年」彩排 10 秒倒数。
- **发文件**　下载 `dist/index.html` 或 `dist/新年好.html`，任选一个发给对方。两份内容相同，浏览器可直接打开，无需安装开发工具。在线字体和访问统计需要联网。
- **发布自己的版本**　把 `dist/` 里的文件上传到静态网站根目录，让 `index.html` 直接作为首页。只分享贺卡时，上传这一个文件就够了。

## 自定义贺卡

源码和构建脚本都在仓库根目录下。修改 `src/` 后重新打包，直接修改 `dist/` 的内容会在下次构建时被覆盖。

| 想改什么 | 在哪改 |
|---|---|
| 收件人称呼（默认"亲爱的你"） | `src/index.html` 里三处 `<span class="to">亲爱的你</span>` |
| 最后那封信的正文 | `src/index.html` 里 `<article class="letter">` 下面的第一个 `<p>` |
| 落款（默认"—— 一个惦记你的人"） | `src/index.html` 里的 `<p class="from">` |
| 信封上的大标题 | `src/index.html` 里的 `<h1>`；浏览器标签上的标题在 `<title>` |
| 身份分类、愿望灵感、新年签 | `src/data.js`；每支签的格式是 `[签名, 等级, 签文, 宜, 忌]` |

### 打包与预览

在包含 `build.py` 的仓库根目录运行以下命令。打包只需要 Python 3，预览服务器使用 Node.js 内置模块，无需安装第三方依赖。

```bash
python3 build.py
node dev-server.mjs --host 127.0.0.1
```

打开 [本地贺卡](http://127.0.0.1:7100/) 或 [本地统计页](http://127.0.0.1:7100/stats.html)。修改源码后，另开终端再次运行 `python3 build.py`，再刷新浏览器。按 `Ctrl+C` 停止预览。

安装了 npm 也可以用 `npm run dev -- --host 127.0.0.1` 启动预览。端口被占用时，在启动命令末尾加上 `--port 7200`，访问地址中的端口也改为 `7200`。

### 使用 GitHub Pages

如果从本仓库的 `main` 分支根目录发布，贺卡入口位于 `dist/`。仓库首页显示的 README 和贺卡是两个不同的页面。

1. 将修改后的 `src/` 和重新生成的 `dist/` 一起提交到 `main`。
2. 打开 [Settings → Pages](https://github.com/freshman-sustc/Happy-New-Year/settings/pages)，在 **Build and deployment** 中选择 **Deploy from a branch**，选中 `main` 和 `/ (root)`，保存。
3. 在 [Actions](https://github.com/freshman-sustc/Happy-New-Year/actions) 确认部署成功后，访问 `https://freshman-sustc.github.io/Happy-New-Year/dist/`。统计页在同一路径下的 `stats.html`。

如果想让网址以 `/Happy-New-Year/` 结尾，可以用 GitHub Actions 单独发布 `dist/` 的内容。更新 GitHub Pages 不会同步更新顶部的 Kimi 托管版本。

## 文件说明

```text
├── README.md
├── build.py            将 6 个脚本内联到贺卡，同步中文副本和统计页
├── dev-server.mjs      本地预览 dist/，默认端口 7100
├── package.json        npm 脚本
├── dist/
│   ├── index.html      网页入口
│   ├── 新年好.html     与 index.html 内容相同
│   └── stats.html      访问统计页
└── src/
    ├── index.html      页面结构、样式、信封与信件
    ├── app.js          倒计时、许愿、抽签和海报交互
    ├── fx.js           烟花、星空和城市夜景
    ├── audio.js        音效和背景音乐
    ├── poster.js       分享海报绘制
    ├── data.js         身份分类、愿望灵感和新年签
    ├── analytics.js    上报页面访问事件
    └── stats.html      获取并展示访问统计
```

## 访问统计

贺卡加载时，`src/analytics.js` 尝试发送一次 `pageview` 事件。上报内容包含事件名和随机访客标识，不含愿望、签文、照片或音乐。PV 表示页面浏览次数，UV 按保存在浏览器本地的随机标识去重。更换浏览器或清除本地数据后，同一人可能被重复计数。

**本地预览也会向当前配置的远程服务上报。** 统计页从同一服务读取汇总数据。仓库只包含前端，GitHub Pages 不提供统计后端。

- 不需要统计时，把 `src/analytics.js` 中的 `API_BASE` 设为 `''`，重新打包即可停止上报。可省略发布 `stats.html`。
- 使用自己的统计服务时，同步修改 `src/analytics.js` 和 `src/stats.html` 中的 `API_BASE`，再重新打包。服务需支持 `POST /api/analytics/collect` 和 `GET /api/analytics/summary`。

## 功能一览

- **倒计时：** 按看的人所在时区，数到下一个元旦零点。
  - 1 月 1 日到 7 日打开，显示新年已经到来。
  - 1 月 7 日之后打开，会开始倒数下一个元旦。
- **放烟花：** 点夜空放一朵，长按蓄力放大的；放满 20 朵有彩蛋。
- **许愿和抽签：** 七种身份，分别是通用、学生党、研究生、打工人、父母长辈、宝爸宝妈、恋爱中。
  - 每种身份有 12 条愿望灵感。
  - 新年签共 70 支，按身份分组。
- **分享海报：** 有愿望海报和新年签海报两种。
  - 两种样式：夜空和红色。
  - 可以用本机照片当背景。
- **提前跨年：** 随时彩排一次 10 秒的零点倒数。
- **背景音乐：** 三种选择。
  - 自带的八音盒《友谊地久天长》（传统民歌，公有领域）
  - 看的人从自己设备里选一首
  - 只留烟花声

## 注意

- 照片和自选的音乐只在看的人自己的设备上使用，不会上传。
- 毛笔字和数字用的是谷歌字体。在国内加载不了时，会换成手机自带的字体，功能不受影响。
- 在微信里打开时不能直接下载文件，海报要靠长按图片保存。
