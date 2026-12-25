# 冬日来信 · 个人定制版

基于 https://github.com/zwxll/galaxy-christmas-tree 。原作者 zwxll，抖音号 Vvxxx1223。
保留原 README 中的原创来源与使用要求。

## 已实现

- 触摸/鼠标擦霜开场，也可使用按钮直接打开。
- 五颗心意星星，点击收集不同的心意，刷新后保留进度。
- 十枚可选回忆挂件，翻开后展示照片、日期与文字。
- 礼物拆封动画，分别打开情书、约会邀请和专属烟花。
- 四种心情，各自有不同的回应和后续入口。
- 选择/随机抽取约会，生成并下载 PNG 邀请卡。
- 许愿流星，保存、恢复与清除愿望。
- 原项目 3D 星河、照片挂件、音乐、手势控制和烟花。
- 键盘操作、可跳过开场、减少动态效果偏好和手机布局。

## 修改内容

第一次填写，先看仓库根目录的 `定制填写清单.md`。素材文件夹已建立，里面有各自的使用说明。

编辑 `src/config/romance.js`，其中所有默认文案为可替换的示例，没有虚构真实的交往日期。

- `recipient`：她的昵称。
- `sender`：你的署名。
- `since`：交往日期，格式 `YYYY-MM-DD`，留空不显示天数。
- `reasons`：点击五颗星星出现的心意。
- `memories`：最多十段回忆的标题、日期、照片路径与故事。
- `letter`：情书，每个数组项是一段。
- `voice`：你的录音路径，留空不显示播放器。
- `dates`：约会选项。
- `finale`：烟花祝福文字。

照片放入 `public/photos/`，例如 `public/photos/us-1.jpg`，在配置中填 `photos/us-1.jpg`。
录音放入 `public/audio/voice/`，例如 `public/audio/voice/for-you.mp3`，在配置中填 `audio/voice/for-you.mp3`。
使用相对路径以适配 GitHub Pages 仓库子目录。

## 开发和发布

安装 Node.js 22 后：

```sh
npm ci
npm run dev
npm test
npm run build
```

将源码推送至自己的 GitHub 仓库 main 分支，在 Settings → Pages → Source 选择 GitHub Actions。
仓库中的 `.github/workflows/deploy.yml` 会先测试，再构建并发布 dist。

也可将构建后的 dist 作为静态站点发布。不要通过双击 index.html 预览 ES 模块网站；使用 HTTP 服务。

## 数据行为

本版本不连接原作者的 Supabase 云端分享服务，不会将照片、愿望或约会选择上传到该服务。
愿望、星星进度、回忆发现和约会选择仅保存在当前浏览器的 localStorage 中。
清除浏览器数据或换设备后不会同步；保存邀请卡后可自行发送给对方。
设置界面临时上传的照片仅在本机保存。要让对方首次打开就看到照片，需要把文件放入 public 并配置 memories。
GitHub Pages 是公开网页，配置和照片也可以被访问；请只上传适合公开的内容。

## 验证

新增 tests/romance.test.mjs 验证互动、弹窗生命周期、擦霜覆盖判定、状态持久化、输入文本安全与恢复行为。
DOM 测试不代表真实手机浏览器、音频播放和 WebGL 性能已经得到验证。

## 最新素材版

已内置十张AI示例插画与28秒中文示例语音。页面支持选择0～10张照片；配置中 enabled 可停用单张，albumEnabled 可关闭整本相册。详情以《定制填写清单.md》为准。
