# Diff-WorldFly 部署指南

## 地图配置

![Diff-WorldFly 启动界面](assets/start-screen.png)

1. 登录 [Cesium ion](https://ion.cesium.com/)，在 Asset Depot 中确认已添加 Google Photorealistic 3D Tiles（资产 2275207）。
2. 在 [Access Tokens](https://ion.cesium.com/tokens) 创建项目专用令牌。选择 `assets:read` 和城市搜索所需的 `geocode`，将资产授权限制为上述地图。
3. 在 Allowed URLs 中填写实际访问地址，例如 `http://127.0.0.1:8080/`。使用 localhost 时也加入 `http://localhost:8080/`。保留浏览器的来源信息。
4. 在启动页粘贴令牌。勾选 **Remember on this device** 后，场景初始化成功才会保存到当前浏览器的本地存储。下次启动可直接使用、输入新值替换或点击 **Clear saved token** 清除。

本项目通过 ion 获取 Google 三维瓦片，无须另填 Google Maps API Key。401 通常表示令牌被拒绝，403 请检查资产、来源限制及账户权限，429 请检查配额或稍后重试。若连接超时，先检查浏览器对 Cesium 和 Google 服务的网络访问。详见 [ion 令牌管理](https://cesium.com/learn/ion/cesium-ion-access-tokens/)。

地图内容受 [Cesium 第三方条款](https://cesium.com/legal/terms-for-google/) 和 [Google Map Tiles 使用政策](https://developers.google.com/maps/documentation/tile/policies)约束。将地图内容用于视觉推理前，请确认相应授权。

## 本机推理环境

以下命令从仓库根目录运行。推荐 Ubuntu 22.04、Python 3.10、Node.js 22 和支持 CUDA 的 NVIDIA 显卡。

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu126
python -m pip install -r requirements-local.txt
python -c 'import torch; assert torch.cuda.is_available()'
git clone https://github.com/Insta360-Research-Team/DA360.git third_party/DA360
git -C third_party/DA360 checkout 93dd3fc32e8e8751ac1e4b26ff1a575adfc55661
mkdir -p third_party/Cesium asset/vendor
curl -fL https://registry.npmjs.org/cesium/-/cesium-1.117.0.tgz | tar -xz --strip-components=3 -C third_party/Cesium package/Build/Cesium
curl -fL https://cdn.jsdelivr.net/npm/playcanvas@2.17.2/build/playcanvas.min.js -o asset/vendor/playcanvas.min.js
```

## 模型和标定

| 文件 | 默认位置 | 来源 |
| --- | --- | --- |
| DA360 Large | `models/da360/DA360_large.pth` | [DA360 官方 Hugging Face (`hljiang/DA360`)](https://huggingface.co/hljiang/DA360)（上游代码见 [DA360](https://github.com/Insta360-Research-Team/DA360)，遵循上游许可协议，不随本仓库二次分发） |
| YOPO360 d70_h30_epoch30 | `models/yopo360/d70_h30_epoch30/epoch30.pth` | [GitHub Release v1.0.0 公开下载 (`epoch30.pth`)](https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v1.0.0/epoch30.pth) |
| 仿真深度标定 | `config/calibration/da360-v1/depth_calibration.json` | 项目仿真标定参数（已内置） |

默认使用 `models/yopo360/`。若对应文件不存在，启动器会尝试旧目录 `models/yopo/` 下的同名相对路径。显式指定的 `YOPO_MODEL_PATH_HOST` 优先，路径错误时直接报错。

模型文件不随代码分发。启动时可通过环境变量 `DA360_MODEL_PATH_HOST`、`YOPO_MODEL_PATH_HOST` 和 `DA360_DEPTH_CALIB_PATH_HOST` 覆盖上述路径。标定文件对应 DA360 Large、双三次插值和 0.46 输入缩放，仅经仿真人工验收，未通过自动精度检查。更换模型或投影参数后需要重新标定。

## 启动和停止

```bash
./start-local.sh
```

服务就绪后访问 http://127.0.0.1:8080/ 。可通过推理服务的 [/health](http://127.0.0.1:5688/health) 和 [/yopo/health](http://127.0.0.1:5688/yopo/health) 查看模型状态。在启动终端按 Ctrl+C 关闭两个服务。

在另一个终端运行 `./scripts/launch-chrome-gpu.sh` 可使用专用 Chrome 配置启动仿真。默认输出显示 CUDA 设备、权重文件、参数覆盖率、服务地址和异常。Chrome 启动器会报告 GPU 选择结果。NVIDIA 验证依据是 `nvidia-smi` 检测到专用 Chrome 进程。

需要排查启动或推理延迟时，分别使用 `./start-local.sh --verbose` 和 `./scripts/launch-chrome-gpu.sh --verbose`。前者增加模型预热、规划参数、HTTP 请求状态和每帧联合规划耗时，后者显示浏览器配置目录、日志路径和启动进程号。预热耗时只反映首次前向计算。权重覆盖率表示匹配的模型参数占比，实际航点执行情况请查看飞行日志。

使用 Docker 时需另装 NVIDIA Container Toolkit。准备相同的源码、渲染库和权重后运行以下命令。

```bash
docker build -f docker/Dockerfile.da360-yopo -t diff-worldfly-da360-yopo:latest .
DA360_MODEL_PATH_HOST="$PWD/models/da360/DA360_large.pth" \
DA360_DEPTH_CALIB_PATH_HOST="$PWD/config/calibration/da360-v1/depth_calibration.json" \
./scripts/start-all.sh
```

用 `./scripts/stop-all.sh` 停止 Docker 版本。
