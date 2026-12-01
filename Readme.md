# 智策扫描

本地优先的安卓文档扫描与 OCR 应用。作者：**智策ai张翀**。

- 拍照/相册导入 → 自动边缘检测 → 透视校正 → 去阴影/黑白增强 → 多页 PDF
- 中文 OCR：**RapidOCR**（PP-OCRv4 + ONNX Runtime，完全离线）
- 可选 WebDAV 同步；无账号体系、无广告、无崩溃上报
- Android 10+（minSdk 29）

## 下载

GitHub Releases 最新版：<https://github.com/openclawzhangchong/zhice-scan/releases/latest>

产品主页：<https://openclawzhangchong.github.io/zhice-scan/>

## 构建

发布流程在 `.github/workflows/build-release.yml`：手动触发 `workflow_dispatch` 或推送 `v*` 标签，
云端构建签名 APK 并发布到 Releases。需要在仓库 Secrets 中配置：

| Secret | 说明 |
| --- | --- |
| `KEYSTORE_BASE64` | 发布 keystore 的 base64 文本 |
| `KEYSTORE_ALIAS` | 签名别名 |
| `KEYSTORE_PASSWORD` | keystore 密码 |
| `KEYSTORE_ALIAS_PASSWORD` | 别名密码 |

本地构建（需要 JDK 17、Android SDK 34、NDK 27.3.13750724）：

```bash
corepack enable
yarn install
bash scripts/native-libs/build.sh 4.13.0 5.5.1 android
ns build android --release --key-store-path <jks> --key-store-password <pwd> \
  --key-store-alias <alias> --key-store-alias-password <pwd> --env.sentry=0
```

## 来源与许可

基于 [OSS Document Scanner](https://github.com/ossappscollective/OSS-DocumentScanner)（MIT）二次开发。
上游版权与许可声明保留在 [LICENSE](LICENSE)，本项目的修改说明见 [NOTICE](NOTICE)。
中文 OCR 使用 [RapidOCR4j-Android](https://github.com/hzkitty/RapidOCR4j-Android)（Apache-2.0）。
