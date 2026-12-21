# 送你一场跨年烟花

一张可以互动的跨年倒计时贺卡网页。

**流程：** 拆信封 → 开场字幕 → 实时倒计时 → 零点倒数 → 最后一封信。

倒计时页面上可以点夜空放烟花、许愿放孔明灯、抽新年签。许下的愿望和抽到的签都能做成分享海报。

[打开贺卡](https://freshman-sustc.github.io/Happy-New-Year/) · [查看访问统计](https://freshman-sustc.github.io/Happy-New-Year/stats.html) · [下载单文件贺卡](https://github.com/freshman-sustc/Happy-New-Year/raw/refs/heads/main/dist/index.html)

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

本站从 `gh-pages` 分支的根目录发布。顶部的「打开贺卡」指向网站首页，「查看访问统计」指向同一目录下的 `stats.html`。

1. 在 `main` 分支修改源码，运行 `python3 build.py`，提交源码和构建结果。
2. 将 `dist/` 内的文件同步到 `gh-pages` 分支根目录，包括三个 HTML 文件和两张分享封面 `share.jpg`、`share-square.jpg`。仅更新 `main` 不会自动更新线上版本。
3. 在 [Actions](https://github.com/freshman-sustc/Happy-New-Year/actions) 确认部署成功后，打开顶部的两个链接检查页面。

### 分享封面

Facebook 的 Open Graph 封面为 [横版图片](https://freshman-sustc.github.io/Happy-New-Year/share.jpg)（1200 × 630），另为聊天缩略图提供 [方版图片](https://freshman-sustc.github.io/Happy-New-Year/share-square.jpg)（600 × 600）。实际预览由客户端决定。微信自定义分享还需要公众号 JS-SDK 授权和签名。

替换封面时请更新 `src/` 下的两张同名图片并重新打包。迁移到其他网址时，同步修改 `src/index.html` 中的分享地址、图片地址和 canonical 链接。

## 文件说明

```text
├── README.md
├── build.py            将 6 个脚本内联到贺卡，同步中文副本和统计页
├── dev-server.mjs      本地预览 dist/，默认端口 7100
├── package.json        npm 脚本
├── dist/
│   ├── share.jpg 和 share-square.jpg  分享封面
│   ├── index.html      网页入口
│   ├── 新年好.html     与 index.html 内容相同
│   └── stats.html      访问统计页
└── src/
    ├── share.jpg 和 share-square.jpg  封面原图
    ├── index.html      页面结构、样式、信封与信件
    ├── app.js          倒计时、许愿、抽签和海报交互
    ├── fx.js           烟花、星空和城市夜景
    ├── countdown.mp3   台北跨年现场倒数与欢呼，打包时内嵌到贺卡
    ├── audio.js        音效和背景音乐
    ├── poster.js       分享海报绘制
    ├── data.js         身份分类、愿望灵感和新年签
    ├── analytics.js    上报页面访问事件
    └── stats.html      获取并展示访问统计
```

## 访问统计

贺卡加载时，`src/analytics.js` 尝试发送一次 `pageview` 事件。上报内容包含事件名和随机访客标识，不含愿望、签文、照片或音乐。PV 表示页面浏览次数，UV 按保存在浏览器本地的随机标识去重。更换浏览器或清除本地数据后，同一人可能被重复计数。

统计页和贺卡仍托管在 GitHub Pages。访问上报和汇总查询由 [Cloudflare Worker](worker/) 处理，数据保存在 D1。本地预览不计入正式访问。正式站点只上报随机标识、访问事件和是否持有旧版标识，不上传表单内容。D1 保存标识摘要、浏览次数、是否计入新增 UV 和最近访问时间。

原服务迁移时可恢复的累计基数为 56 PV、42 UV。旧接口没有提供访客明细，因此沿用旧浏览器标识估算回访。历史故障期间未成功记录的访问无法补回。若需迁移域名，同步修改 Worker 的来源限制及 `src/analytics.js`、`src/stats.html`，然后重新打包。

## 功能一览

- **倒计时：** 全球统一按上海时间（`Asia/Shanghai`，UTC+8）倒数到元旦零点。
  - 1 月 1 日到 7 日打开，显示新年已经到来。
  - 1 月 7 日之后打开，会开始倒数下一个元旦。
- **放烟花：** 点夜空放一朵，长按蓄力放大的；每次打开贺卡可收集 5 个彩蛋。只有手动放的烟花计数，长按蓄力也算一朵。
  - 第 5 朵「金星点灯」和第 10 朵「蝶舞流光」会点亮双层金星和振翅的蝴蝶。
  - 第 15 朵「梅开五福」依次绽放五片花瓣，第 20 朵「福到万家」送出金红色的福字。
  - 第 30 朵「星河入梦」会展开三条旋转的星臂。
- **许愿和抽签：** 七种身份，分别是通用、学生党、研究生、打工人、父母长辈、宝爸宝妈、恋爱中。
  - 每种身份有 12 条愿望灵感。
  - 新年签共 70 支，按身份分组。
- **分享海报：** 有愿望海报和新年签海报两种。
  - 两种样式：夜空和红色。
  - 可以用本机照片当背景。
- **提前跨年：** 随时彩排一次 10 秒的零点倒数。彩排和上海时间跨年均使用现场录音，中文倒数后，欢呼声中会响起两声「新年快乐」。右上角的静音开关同时控制配音、音乐和音效。
- **背景音乐：** 三种选择。
  - 自带的八音盒《友谊地久天长》（传统民歌，公有领域）
  - 看的人从自己设备里选一首
  - 保留烟花声和倒数配音

## 注意

- 照片和自选的音乐只在看的人自己的设备上使用，不会上传。
- 毛笔字和数字用的是谷歌字体。在国内加载不了时，会换成手机自带的字体，功能不受影响。
- 在微信里打开时不能直接下载文件，海报要靠长按图片保存。


## 跨年现场录音

倒数和欢呼取自 [NEW_YEAR_2012.wav](https://freesound.org/people/GaryBard/sounds/140198/)，两声「新年快乐」取自 [NEW_YEAR_2013.wav](https://freesound.org/people/GaryBard/sounds/172872/) 约 04:04 至 04:09 的片段。两段原声均由 GaryBard 在台北信义区录制，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可。贺卡对录音做了剪辑、倒数节奏校准、均衡、混音和 MP3 转码。再发布时请保留署名、来源、许可和修改说明。
