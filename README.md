<div align="center">

<a href="https://github.com/DifferentialRobotics">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="asset/display/diff-white.png">
    <img src="asset/display/diff-color.png" width="220" alt="微分智飞 Differential Robotics">
  </picture>
</a>

# Diff-WorldFly

### 真实三维城市中的无人机全景视觉导航与闭环飞行仿真平台

[![CI](https://github.com/DifferentialRobotics/Diff-WorldFly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DifferentialRobotics/Diff-WorldFly/actions/workflows/ci.yml)
[![Project Page](https://img.shields.io/badge/Project-Homepage-0f766e?style=flat)](https://differentialrobotics.github.io/Diff-WorldFly/)
[![Release](https://img.shields.io/badge/release-v1.0.0-2563eb?style=flat)](https://github.com/DifferentialRobotics/Diff-WorldFly/releases/tag/v1.0.0)
[![License](https://img.shields.io/badge/license-Apache--2.0-1f6feb?style=flat)](LICENSE)
[![CesiumJS](https://img.shields.io/badge/CesiumJS-Google%203D%20Tiles-0b8f87?style=flat)](https://github.com/CesiumGS/cesium)
[![Pipeline](https://img.shields.io/badge/Pipeline-DA360%20%2B%20YOPO360-ea580c?style=flat)](#系统架构)

**简体中文** · [English](README_EN.md)

<br>

<img src="docs/assets/demo/diff-worldfly-demo-overview.gif" width="960" alt="Diff-WorldFly 飞行模式与地标城市导航演示">

</div>

## 概述

**Diff-WorldFly** 是面向城市无人机感知、规划与控制研究的浏览器端闭环仿真平台。平台基于 CesiumJS 加载 Google Photorealistic 3D Tiles，在真实城市三维场景中完成从感知、规划到控制的完整闭环：六面相机生成 360° 全景图像，DA360 估计深度，YOPO360 规划局部轨迹，SO3 控制器以 200 Hz 跟踪轨迹并更新飞行状态。

<div align="center">
<table>
<tr>
<td align="center" width="25%"><strong>真实城市场景</strong><br><sub>CesiumJS · Google 3D Tiles</sub></td>
<td align="center" width="25%"><strong>360° 全景感知</strong><br><sub>六面相机 · DA360 深度估计</sub></td>
<td align="center" width="25%"><strong>闭环自主避障</strong><br><sub>YOPO360 局部规划 · SO3 轨迹跟踪</sub></td>
<td align="center" width="25%"><strong>多种操控方式</strong><br><sub>键鼠 · 手柄 · RadioMaster T8L</sub></td>
</tr>
</table>
</div>

## 演示

点击封面可下载对应的 1080p 视频。

### 地标城市导航

<table>
<tr>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.1-demo.20260818/landmark-new-york-wtc-g-waypoint-01-20260818.mp4"><img src="docs/assets/demo/poster-landmark-new-york-wtc-g-waypoint-01-20260818.jpg" width="100%" alt="纽约世界贸易中心 固定航点导航 1"></a><br>
  <b>纽约 · 世界贸易中心 I</b><br><sub>固定航点导航</sub>
</td>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.1-demo.20260818/landmark-new-york-wtc-g-waypoint-02-20260818.mp4"><img src="docs/assets/demo/poster-landmark-new-york-wtc-g-waypoint-02-20260818.jpg" width="100%" alt="纽约世界贸易中心 固定航点导航 2"></a><br>
  <b>纽约 · 世界贸易中心 II</b><br><sub>固定航点导航</sub>
</td>
</tr>
<tr>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.1-demo.20260818/landmark-new-york-wtc-t8l-rolling-waypoint-20260818.mp4"><img src="docs/assets/demo/poster-landmark-new-york-wtc-t8l-rolling-waypoint-20260818.jpg" width="100%" alt="纽约世界贸易中心 遥控器滚动航点导航"></a><br>
  <b>纽约 · 世界贸易中心 III</b><br><sub>遥控器滚动航点导航</sub>
</td>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.1-demo.20260818/landmark-paris-eiffel-tower-g-waypoint-01-20260818.mp4"><img src="docs/assets/demo/poster-landmark-paris-eiffel-tower-g-waypoint-01-20260818.jpg" width="100%" alt="巴黎埃菲尔铁塔 固定航点导航 1"></a><br>
  <b>巴黎 · 埃菲尔铁塔 I</b><br><sub>固定航点导航</sub>
</td>
</tr>
<tr>
<td colspan="2" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.1-demo.20260818/landmark-paris-eiffel-tower-g-waypoint-02-20260818.mp4"><img src="docs/assets/demo/poster-landmark-paris-eiffel-tower-g-waypoint-02-20260818.jpg" width="49%" alt="巴黎埃菲尔铁塔 固定航点导航 2"></a><br>
  <b>巴黎 · 埃菲尔铁塔 II</b><br><sub>固定航点导航</sub>
</td>
</tr>
</table>

### 飞行模式

<table>
<tr>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.0-demo.20260814/demo-fpv-20260814.mp4"><img src="docs/assets/demo/poster-fpv.jpg" width="100%" alt="FPV 手动飞行"></a><br>
  <b>FPV</b><br><sub>手动控制姿态与油门</sub>
</td>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.0-demo.20260814/demo-easy-mode-20260814.mp4"><img src="docs/assets/demo/poster-easy.jpg" width="100%" alt="Drone (Easy) 增稳飞行"></a><br>
  <b>Drone (Easy)</b><br><sub>增稳平移飞行</sub>
</td>
</tr>
<tr>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.0-demo.20260814/demo-t8l-rolling-waypoint-20260814.mp4"><img src="docs/assets/demo/poster-t8l.jpg" width="100%" alt="T8L 滚动航点"></a><br>
  <b>T8L 滚动航点</b><br><sub>遥控器引导前方 50 m 航点，自主避障</sub>
</td>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.0-demo.20260814/demo-g-fixed-waypoint-20260814.mp4"><img src="docs/assets/demo/poster-g-goal.jpg" width="100%" alt="G 固定航点"></a><br>
  <b>G 固定航点</b><br><sub>点击场景或小地图设定目标，自主飞抵</sub>
</td>
</tr>
</table>

## 系统架构

<p align="center">
  <img src="docs/assets/architecture/diff-worldfly-architecture.png" width="100%" alt="Diff-WorldFly 闭环仿真架构">
</p>

<p align="center"><em>闭环仿真架构：任务输入、全景感知、局部规划、飞行控制与状态反馈。</em></p>


| 模块         | 运行位置          | 功能                                                                 |
| ------------ | ----------------- | -------------------------------------------------------------------- |
| 场景与任务   | 浏览器            | 渲染三维城市，接收固定航点或遥控器滚动航点                           |
| 全景感知     | 浏览器 + 本机 GPU | 六面相机拼接 384×192 全景图，DA360 估计相对视差并按标定参数换算深度 |
| 局部规划     | 本机 GPU          | YOPO360 评估 72 个候选轨迹基元，输出所选轨迹的终端状态                   |
| 控制与动力学 | 浏览器            | 拟合五次多项式轨迹，按 5 ms 仿真步长执行 SO3 控制和动力学更新                      |

推理服务默认监听 `127.0.0.1:5688`。接口与数据流详见[系统架构文档](docs/ARCHITECTURE.zh-CN.md)；矢量源文件见 [SVG](docs/assets/architecture/diff-worldfly-architecture.svg) 与[技术细节图](docs/assets/architecture/diff-worldfly-system-architecture.svg)。

## 运行环境


| 功能               | 依赖                                                                     |
| ------------------ | ------------------------------------------------------------------------ |
| 地图浏览与手动飞行 | Python 3、支持 WebGL 2 的桌面浏览器、Cesium ion 访问令牌                 |
| 自主视觉导航       | Linux、NVIDIA GPU、CUDA 版 PyTorch、DA360 与 YOPO360 模型权重、深度标定文件 |
| 遥控器接入         | 支持 Web Serial 的 Chrome 浏览器、RadioMaster T8L 或兼容遥控器           |

## 快速开始

**1. 获取代码**

```bash
git clone https://github.com/DifferentialRobotics/Diff-WorldFly.git
cd Diff-WorldFly
```

**2. 启动服务**

地图浏览与手动飞行：

```bash
python3 scripts/serve.py 8080
```

完整闭环仿真（需先按[部署指南](docs/SETUP.zh-CN.md)准备环境并下载 [YOPO-360 权重 (`epoch30.pth`)](https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v1.0.0/epoch30.pth) 与上游 [DA360 预训练权重 (`hljiang/DA360`)](https://huggingface.co/hljiang/DA360)）：

```bash
./start-local.sh
```

**3. 配置地图**

打开 [http://127.0.0.1:8080/](http://127.0.0.1:8080/)，输入 [Cesium ion Access Token](https://ion.cesium.com/tokens)，点击 **Start Simulation**。令牌申请见[地图配置](docs/SETUP.zh-CN.md#地图配置)。Linux 双显卡笔记本推荐使用 `./scripts/launch-chrome-gpu.sh` 打开页面，以启用 NVIDIA 独显渲染并自动绕过本地代理。

**4. 开始飞行**

1. 搜索城市，按住 **I** 并点击地面或屋顶设置起飞点。
2. 按 **W / A / S / D** 微调位置（默认离地 30 m），按 **O** 确认并选择视角。
3. 在 **SO3** 模式下按住 **G** 点击目标设置航点，滚轮调整目标高度；也可直接点击左下角小地图。
4. 按 **C** 取消导航。

固定航点采用提前制动与到点悬停。默认跟踪器 **D** 在轨迹接续时检查跟踪偏差，并补偿阻力。可在网址末尾添加 `&trackingMode=E` 试用简化模型预测控制，或用 `&trackingMode=A` 复现直接加速度基准。网址不含查询参数时，将 `&` 换成 `?`。详见[控制器对照与复现方法](docs/TRACKING.zh-CN.md)。

界面默认英文，可在启动页或 **Tab** 设置中切换为简体中文。

<details>
<summary><b>遥控器映射</b></summary>
<br>


| 输入            | 功能                                  |
| --------------- | ------------------------------------- |
| Arm 三挡开关    | 低挡上锁，中、高挡解锁                |
| Mode 三挡开关   | 低挡 FPV，中挡 Drone (Easy)，高挡 SO3 |
| SO3 横滚 / 俯仰 | 在初始世界航向下移动滚动航点          |
| SO3 偏航        | 调整世界航向参考                      |
| SO3 油门        | 保持当前高度                          |
| 滚动航点        | 水平范围 50 m，摇杆回中后保持最近目标 |

</details>

<details>
<summary><b>容器部署与规划策略</b></summary>
<br>

```bash
python3 scripts/verify_dependencies.py
docker build -f docker/Dockerfile.da360-yopo -t diff-worldfly-da360-yopo:latest .

DA360_MODEL_PATH_HOST=/path/to/DA360_large.pth \
YOPO_MODEL_PATH_HOST=/path/to/epoch30.pth \
./scripts/start-all.sh

./scripts/launch-chrome-gpu.sh    # 支持遥控器 Web Serial；也可使用 ./scripts/launch-firefox-gpu.sh
```

默认规划策略为 `d70_h30_epoch30`（感知范围 70 m，轨迹长度 30 m，巡航速度 15 m/s）。切换至基线策略：

```bash
WORLDFLY_YOPO_STRATEGY=baseline ./scripts/start-all.sh
```

</details>

<details>
<summary><b>历史演示飞行指标</b></summary>
<br>


下表记录两次历史演示。200 Hz 表示仿真控制频率，视觉规划更新频率随渲染和推理耗时变化。

| 飞行记录          | 到达目标 | 碰撞 | 轨迹更新频率 | 采集至执行延迟 (p95) |
| ----------------- | :------: | :--: | :----------: | :------------------: |
| `20260814-130247` |    ✓    |  0  |     8 Hz     |        236 ms        |
| `20260814-130423` |    ✓    |  0  |    10 Hz    |        160 ms        |

深度标定采用 `1/D = a·p`。详见[飞行对比图](docs/assets/figures/demo-flight-comparison.png)、[指标数据](docs/data/demo-flight-summary.json)与[深度标定说明](docs/research/da360-sim-calibration/README.zh-CN.md)。

</details>

## 文档


| 文档                                                            | 内容                                      |
| --------------------------------------------------------------- | ----------------------------------------- |
| [部署指南](docs/SETUP.zh-CN.md)                                 | 环境配置、模型权重、启动与停止            |
| [操作指南](docs/USER_GUIDE.zh-CN.md)                            | 飞行模式、按键与遥控器、常见问题          |
| [系统架构](docs/ARCHITECTURE.zh-CN.md)                          | 模块划分、数据流与接口定义                |
| [控制器与深度模型对照](docs/TRACKING.zh-CN.md)                  | 跟踪器选择、采集调度、同图测距和受阻航线评测 |
| [规划策略](docs/yopo-strategy-selection.md)                     | YOPO360 策略参数与选择                       |
| [深度标定](docs/research/da360-sim-calibration/README.zh-CN.md) | DA360 标定方法与数据                      |

欢迎通过 Issue 反馈问题，贡献方式见[贡献指南](.github/CONTRIBUTING.md)，安全问题请参阅[安全策略](.github/SECURITY.md)。

## 致谢

此项目是在 [微分智飞（Differential Robotics）](https://github.com/DifferentialRobotics) 实习时的工作，感谢 [戴子彭（Zipeng Dai）](https://scholar.google.com/citations?user=e2c7Kt0AAAAJ) 的悉心指导。项目基于留形科技（[Manifold Tech Ltd.](https://github.com/ManifoldTechLtd)）的 [MindCloud_World_Fly](https://github.com/ManifoldTechLtd/MindCloud_World_Fly) 及其派生版本（[superboySB/MindCloud_World_Fly](https://github.com/superboySB/MindCloud_World_Fly)）演进开发，全景规划与遥控器航点模块基于 [zwhhhhh9](https://github.com/zwhhhhh9) 的 [YOPO_360](https://github.com/zwhhhhh9/YOPO_360) 改进。感谢 [CesiumJS](https://github.com/CesiumGS/cesium)、[DA360](https://github.com/Insta360-Research-Team/DA360) 与 [YOPO](https://github.com/TJU-Aerial-Robotics/YOPO) 的开源贡献。

## 许可证

本项目基于 [Apache License 2.0](LICENSE) 开源。第三方组件、模型与地图数据的许可信息见 [NOTICE](NOTICE)。
