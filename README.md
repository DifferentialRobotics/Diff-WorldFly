<img src="asset/display/diff-color.png" align="right" width="210" alt="微分智飞 Differential Robotics">

# Diff-WorldFly

## 概述

**Diff-WorldFly** 是微分智飞（Differential Robotics）开发的无人机视觉导航与飞行仿真平台。平台通过 CesiumJS 加载 Google Photorealistic 3D Tiles，在真实城市的三维模型中模拟无人机飞行。用户可以手动操控无人机，也可以指定目标航点，观察无人机如何利用全景视觉规划并跟踪局部轨迹。

<p align="center">
  <a href="https://github.com/cn-ryw/Fastlab_world_fly/releases/download/v0.1.1-demo.20260818/landmark-new-york-wtc-g-waypoint-01-20260818.mp4"><img src="docs/assets/demo/poster-landmark-new-york-wtc-g-waypoint-01-20260818.jpg" width="49%" alt="纽约地标导航演示"></a>
  <a href="https://github.com/cn-ryw/Fastlab_world_fly/releases/download/v0.1.1-demo.20260818/landmark-paris-eiffel-tower-g-waypoint-01-20260818.mp4"><img src="docs/assets/demo/poster-landmark-paris-eiffel-tower-g-waypoint-01-20260818.jpg" width="49%" alt="巴黎地标导航演示"></a>
</p>

## 功能特点

- **城市飞行**　搜索城市，在地面或建筑表面设置起飞位置，自由切换第一人称与第三人称视角。
- **全景感知**　将六面相机图像投影为 360° 全景图，使用 DA360 估计相对视差，经仿真标定得到近似米制深度。
- **自主导航**　YOPO 根据深度、飞行状态和目标航点生成局部轨迹，SO3 控制器跟踪轨迹并更新无人机状态。
- **多种操控方式**　支持键鼠、手柄及 RadioMaster T8L 遥控器，提供 FPV、Drone (Easy)、Level 和 SO3 四种模式。

## 仿真演示

| 场景 | 飞行任务 |
| --- | --- |
| 纽约 · 世界贸易中心 | [固定航点导航](https://github.com/cn-ryw/Fastlab_world_fly/releases/download/v0.1.1-demo.20260818/landmark-new-york-wtc-g-waypoint-01-20260818.mp4) · [遥控器滚动航点](https://github.com/cn-ryw/Fastlab_world_fly/releases/download/v0.1.1-demo.20260818/landmark-new-york-wtc-t8l-rolling-waypoint-20260818.mp4) |
| 巴黎 · 埃菲尔铁塔 | [固定航点导航](https://github.com/cn-ryw/Fastlab_world_fly/releases/download/v0.1.1-demo.20260818/landmark-paris-eiffel-tower-g-waypoint-01-20260818.mp4) |

[更多城市导航演示](https://github.com/cn-ryw/Fastlab_world_fly/releases/tag/v0.1.1-demo.20260818) · [飞行模式演示](https://github.com/cn-ryw/Fastlab_world_fly/releases/tag/v0.1.0-demo.20260814)

## 系统架构

```mermaid
flowchart LR
    A[三维城市场景] --> B[全景 RGB]
    B --> C[DA360 深度估计]
    C --> D[YOPO 局部规划]
    E[目标航点] --> D
    D --> F[SO3 轨迹跟踪]
    F --> G[无人机动力学]
    G -->|相机位姿| A
    G -->|飞行状态| D
```

浏览器负责三维渲染、全景图像采集和飞行控制。本机 GPU 服务负责深度估计和轨迹规划。详细接口和数据流见[系统架构](docs/ARCHITECTURE.zh-CN.md)。

## 运行环境

| 功能 | 依赖 |
| --- | --- |
| 地图浏览 | Python 3、支持 WebGL 2 的桌面浏览器、Cesium ion 访问令牌、可访问地图服务的网络 |
| 视觉导航 | Linux、NVIDIA GPU、CUDA 版 PyTorch、DA360 和 YOPO 模型权重及深度标定文件 |
| 遥控器接入 | 支持 Web Serial 的 Chrome 浏览器及兼容设备 |

## 快速开始

### 1. 获取项目

```bash
git clone https://github.com/cn-ryw/Fastlab_world_fly.git Diff-WorldFly
cd Diff-WorldFly
```

### 2. 启动地图或完整仿真

首次体验地图可直接运行以下命令。浏览器会在缺少本地渲染库时从 CDN 加载。

```bash
python3 scripts/serve.py 8080
```

如需自主导航，请先按[部署指南](docs/SETUP.zh-CN.md)准备环境、模型权重和标定文件，关闭上述预览服务，再启动完整仿真。

```bash
./start-local.sh
```

### 3. 配置地图

打开 [本地仿真页面](http://127.0.0.1:8080/)，输入 [Cesium ion Access Token](https://ion.cesium.com/tokens)，点击 **Start Simulation**。首次申请请参阅[地图配置](docs/SETUP.zh-CN.md#地图配置)。

### 4. 开始飞行

界面默认使用英文，可在启动页或按 **Tab** 打开设置，选择 **Language / 语言 → 简体中文**。小地图默认机头朝上，可在设置中切换为北向上。

1. 搜索城市，按住 **I** 并点击地面或屋顶设置起飞点。
2. 使用 **W / A / S / D** 微调位置，按 **O** 确认并选择视角。
3. 在完整仿真的 **SO3** 模式下，按住 **G** 并点击目标位置设置航点，滚轮可调整目标高度。
4. 按 **C** 取消导航。

## 详细文档

[操作指南](docs/USER_GUIDE.zh-CN.md) · [规划策略](docs/yopo-strategy-selection.md) · [深度标定](docs/research/da360-sim-calibration/README.zh-CN.md) · [贡献指南](CONTRIBUTING.md) · [安全策略](SECURITY.md)

## 致谢与许可

项目源自 [MindCloud World Fly](https://github.com/superboySB/MindCloud_World_Fly)，感谢 [CesiumJS](https://github.com/CesiumGS/cesium)、[DA360](https://github.com/Insta360-Research-Team/DA360)、[YOPO](https://github.com/TJU-Aerial-Robotics/YOPO)、[YOPO_360](https://github.com/zwhhhhh9/YOPO_360) 及相关开源贡献者。

项目代码采用 [Apache License 2.0](LICENSE)。第三方模型、地图数据及品牌标识适用各自的许可和使用条件，详见 [NOTICE](NOTICE)。
