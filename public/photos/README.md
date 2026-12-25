# 把回忆照片放在这里

建议准备三张照片，命名为 us-1.jpg、us-2.jpg、us-3.jpg。
JPG、PNG、WebP 都可以；保留实际扩展名，不能通过改后缀转换格式。
手机 HEIC 照片先导出为 JPG。建议每张 500 KB 左右、最长边 1600 像素左右。

然后打开 src/config/romance.js，把三项 memories 的 image 分别填写为：

```js
image: 'photos/us-1.jpg'
image: 'photos/us-2.jpg'
image: 'photos/us-3.jpg'
```

同时修改每项的 title（标题）、date（日期或一句话）、text（当时的故事）。
路径不写 public/，文件名大小写必须一致。只放文件不会自动显示，需要填写配置并重新发布。
没有照片时 image 保持空字符串，页面会显示装饰挂件。

这些文件随公开网站发布，请选择适合公开的照片。
