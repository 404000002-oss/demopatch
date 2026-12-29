# DemoPatch · 可试玩的网页改版对比

[English](README.md) · [在线试用](https://404000002-oss.github.io/demopatch/)

把网页改动做成一个可以亲手试的链接。DemoPatch 把两版网页并排打开，在两边执行同一组操作，适合把 UI 改版发给 PR 审阅者、设计同事和测试人员。

在线版点 **Replay** 即可体验一段选片流程示例。两边输入同一条批注，旧流程要求先选素材，新流程按当前素材保存并生成交接预览。这两页是用来说明改版效果的示例。

## 对比自己的网页

1. 克隆仓库，在项目根目录运行 `python -m http.server 8000`，浏览器打开 `http://localhost:8000/`。
2. 把两版 HTML 放到 DemoPatch 的站点目录下，并在两版中加载 `bridge.js`。
3. 对应的按钮使用相同的 `data-demo` 名称，文本框使用相同的 `data-demo-text` 名称。
4. 在 **Use your own pages** 加载两版页面。点击 **Record steps**，在左边操作，完成后停止录制。
5. 点 **Replay** 重放。需要分享时，将两版页面和 DemoPatch 一起发布到别人能访问的站点，再点 **Copy share link**。

首版支持同源 HTML 页面中标记过的按钮和文本框。请用测试页面和示例数据。录入的文字会写进分享链接，拿到链接的人可以查看。页面和回放都在浏览器中运行。

[MIT 许可证](LICENSE)
