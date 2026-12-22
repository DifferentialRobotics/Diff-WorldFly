# 安全策略

请通过仓库的 **Security → Report a vulnerability** 私下报告安全问题，并附上受影响版本与复现步骤。公开 Issue 请移除访问令牌、代理配置、设备信息和原始飞行日志。

## 本地部署

- 将 Web 和推理服务绑定至 `127.0.0.1`。
- 按[地图配置](../docs/SETUP.zh-CN.md#地图配置)限制 Cesium ion 令牌的权限和来源。共用设备上请取消勾选 **Remember on this device**。
- **Clear saved token** 仅清除本机浏览器记录。曾公开的令牌应在 [Cesium ion](https://ion.cesium.com/tokens) 中撤销或重新生成。
- 只加载来源可信、版本匹配的模型文件。
