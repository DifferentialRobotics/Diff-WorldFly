<div align="center">

<a href="https://github.com/DifferentialRobotics">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="asset/display/diff-white.png">
    <img src="asset/display/diff-color.png" width="220" alt="Differential Robotics">
  </picture>
</a>

# Diff-WorldFly

### Panoramic Visual Navigation and Closed-Loop Flight Simulation for UAVs in Photorealistic 3D Cities

[![CI](https://github.com/DifferentialRobotics/Diff-WorldFly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DifferentialRobotics/Diff-WorldFly/actions/workflows/ci.yml)
[![Project Page](https://img.shields.io/badge/Project-Homepage-0f766e?style=flat)](https://differentialrobotics.github.io/Diff-WorldFly/)
[![Release](https://img.shields.io/badge/release-v1.0.0-2563eb?style=flat)](https://github.com/DifferentialRobotics/Diff-WorldFly/releases/tag/v1.0.0)
[![License](https://img.shields.io/badge/license-Apache--2.0-1f6feb?style=flat)](LICENSE)
[![CesiumJS](https://img.shields.io/badge/CesiumJS-Google%203D%20Tiles-0b8f87?style=flat)](https://github.com/CesiumGS/cesium)
[![Pipeline](https://img.shields.io/badge/Pipeline-DA360%20%2B%20YOPO360-ea580c?style=flat)](#system-architecture)

[简体中文](README.md) · **English**

<br>

<img src="docs/assets/demo/diff-worldfly-demo-overview.gif" width="960" alt="Diff-WorldFly flight modes and landmark navigation">

</div>

## Overview

**Diff-WorldFly** is a browser-based closed-loop UAV visual navigation and flight simulation platform for urban environments. Built on CesiumJS and Google Photorealistic 3D Tiles, it runs a complete perception–planning–control loop in real-world 3D cities: a six-face camera produces 360° panoramas, DA360 estimates depth, YOPO360 plans local trajectories, and an SO3 controller tracks them at 200 Hz.

<div align="center">
<table>
<tr>
<td align="center" width="25%"><strong>Real-World Cities</strong><br><sub>CesiumJS · Google 3D Tiles</sub></td>
<td align="center" width="25%"><strong>360° Perception</strong><br><sub>Six-face camera · DA360 depth</sub></td>
<td align="center" width="25%"><strong>Closed-Loop Avoidance</strong><br><sub>YOPO360 planning · SO3 tracking</sub></td>
<td align="center" width="25%"><strong>Flexible Input</strong><br><sub>Keyboard · Gamepad · RadioMaster T8L</sub></td>
</tr>
</table>
</div>

## Demos

Click a thumbnail to download the 1080p video.

### Landmark Navigation

<table>
<tr>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.1-demo.20260818/landmark-new-york-wtc-g-waypoint-01-20260818.mp4"><img src="docs/assets/demo/poster-landmark-new-york-wtc-g-waypoint-01-20260818.jpg" width="100%" alt="New York World Trade Center, fixed waypoint 1"></a><br>
  <b>New York · World Trade Center I</b><br><sub>Fixed waypoint</sub>
</td>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.1-demo.20260818/landmark-new-york-wtc-g-waypoint-02-20260818.mp4"><img src="docs/assets/demo/poster-landmark-new-york-wtc-g-waypoint-02-20260818.jpg" width="100%" alt="New York World Trade Center, fixed waypoint 2"></a><br>
  <b>New York · World Trade Center II</b><br><sub>Fixed waypoint</sub>
</td>
</tr>
<tr>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.1-demo.20260818/landmark-new-york-wtc-t8l-rolling-waypoint-20260818.mp4"><img src="docs/assets/demo/poster-landmark-new-york-wtc-t8l-rolling-waypoint-20260818.jpg" width="100%" alt="New York World Trade Center, rolling waypoint"></a><br>
  <b>New York · World Trade Center III</b><br><sub>Remote-controller rolling waypoint</sub>
</td>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.1-demo.20260818/landmark-paris-eiffel-tower-g-waypoint-01-20260818.mp4"><img src="docs/assets/demo/poster-landmark-paris-eiffel-tower-g-waypoint-01-20260818.jpg" width="100%" alt="Paris Eiffel Tower, fixed waypoint 1"></a><br>
  <b>Paris · Eiffel Tower I</b><br><sub>Fixed waypoint</sub>
</td>
</tr>
<tr>
<td colspan="2" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.1-demo.20260818/landmark-paris-eiffel-tower-g-waypoint-02-20260818.mp4"><img src="docs/assets/demo/poster-landmark-paris-eiffel-tower-g-waypoint-02-20260818.jpg" width="49%" alt="Paris Eiffel Tower, fixed waypoint 2"></a><br>
  <b>Paris · Eiffel Tower II</b><br><sub>Fixed waypoint</sub>
</td>
</tr>
</table>

### Flight Modes

<table>
<tr>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.0-demo.20260814/demo-fpv-20260814.mp4"><img src="docs/assets/demo/poster-fpv.jpg" width="100%" alt="FPV manual flight"></a><br>
  <b>FPV</b><br><sub>Manual attitude and throttle control</sub>
</td>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.0-demo.20260814/demo-easy-mode-20260814.mp4"><img src="docs/assets/demo/poster-easy.jpg" width="100%" alt="Drone (Easy) stabilized flight"></a><br>
  <b>Drone (Easy)</b><br><sub>Stabilized translational flight</sub>
</td>
</tr>
<tr>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.0-demo.20260814/demo-t8l-rolling-waypoint-20260814.mp4"><img src="docs/assets/demo/poster-t8l.jpg" width="100%" alt="T8L rolling waypoint"></a><br>
  <b>T8L Rolling Waypoint</b><br><sub>Remote-guided 50 m look-ahead goal with autonomous avoidance</sub>
</td>
<td width="50%" align="center">
  <a href="https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v0.1.0-demo.20260814/demo-g-fixed-waypoint-20260814.mp4"><img src="docs/assets/demo/poster-g-goal.jpg" width="100%" alt="G fixed waypoint"></a><br>
  <b>G Fixed Waypoint</b><br><sub>Click the scene or minimap to set a goal</sub>
</td>
</tr>
</table>

## System Architecture

<p align="center">
  <img src="docs/assets/architecture/diff-worldfly-architecture-en.png" width="100%" alt="Diff-WorldFly closed-loop simulation architecture">
</p>

<p align="center"><em>Closed-loop architecture: task input, panoramic perception, local planning, and flight control with state feedback.</em></p>

| Module | Runs on | Function |
| --- | --- | --- |
| Scene & Task | Browser | Renders 3D cities; accepts fixed or rolling waypoints |
| Perception | Browser + local GPU | Stitches a 384×192 panorama; DA360 estimates disparity, converted to depth via calibration |
| Planning | Local GPU | YOPO360 scores 72 motion primitives and returns the selected terminal state |
| Control & Dynamics | Browser | SO3 trajectory tracking; 200 Hz dynamics integration and collision detection |

The inference service listens on `127.0.0.1:5688` by default. See the [architecture document](docs/ARCHITECTURE.zh-CN.md) (Chinese) for interfaces and data flow; vector sources are available as [SVG](docs/assets/architecture/diff-worldfly-architecture-en.svg) and a [detailed diagram](docs/assets/architecture/diff-worldfly-system-architecture.svg).

## Requirements

| Feature | Dependencies |
| --- | --- |
| Map browsing & manual flight | Python 3, WebGL 2 desktop browser, Cesium ion access token |
| Autonomous navigation | Linux, NVIDIA GPU, CUDA-enabled PyTorch, DA360 and YOPO360 checkpoints, depth calibration file |
| Remote controller | Chrome with Web Serial support, RadioMaster T8L or compatible transmitter |

## Quick Start

**1. Clone**

```bash
git clone https://github.com/DifferentialRobotics/Diff-WorldFly.git
cd Diff-WorldFly
```

**2. Launch**

Map browsing and manual flight:

```bash
python3 scripts/serve.py 8080
```

Full closed-loop simulation (prepare the environment per the [setup guide](docs/SETUP.zh-CN.md) and download the [YOPO360 checkpoint (`epoch30.pth`)](https://github.com/DifferentialRobotics/Diff-WorldFly/releases/download/v1.0.0/epoch30.pth) along with upstream [DA360 pretrained weights (`hljiang/DA360`)](https://huggingface.co/hljiang/DA360)):

```bash
./start-local.sh
```

**3. Configure the map**

Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/), enter your [Cesium ion Access Token](https://ion.cesium.com/tokens), and click **Start Simulation**. On Linux hybrid-GPU laptops, launching via `./scripts/launch-chrome-gpu.sh` is recommended for NVIDIA PRIME rendering and automatic loopback proxy bypass.

**4. Fly**

1. Search for a city, hold **I**, and click the ground or a rooftop to set the takeoff point.
2. Adjust with **W / A / S / D** (default 30 m above ground), then press **O** to confirm and choose a view.
3. In **SO3** mode, hold **G** and click a target to set a waypoint; scroll to adjust altitude, or click the minimap directly.
4. Press **C** to cancel navigation.

The drone slows down before a fixed waypoint and holds its stopping position within tolerance to avoid reversing for small corrections.

<details>
<summary><b>Remote Controller Mapping</b></summary>
<br>

| Input | Function |
| --- | --- |
| Arm switch (3-pos) | Low: disarmed; mid/high: armed |
| Mode switch (3-pos) | Low: FPV; mid: Drone (Easy); high: SO3 |
| SO3 roll / pitch | Moves the rolling waypoint in the initial world heading |
| SO3 yaw | Adjusts the world heading reference |
| SO3 throttle | Holds current altitude |
| Rolling waypoint | 50 m horizontal range; holds the last target when sticks are centered |

</details>

<details>
<summary><b>Container Deployment &amp; Planning Strategy</b></summary>
<br>

```bash
python3 scripts/verify_dependencies.py
docker build -f docker/Dockerfile.da360-yopo -t diff-worldfly-da360-yopo:latest .

DA360_MODEL_PATH_HOST=/path/to/DA360_large.pth \
YOPO_MODEL_PATH_HOST=/path/to/epoch30.pth \
./scripts/start-all.sh

./scripts/launch-chrome-gpu.sh    # Web Serial for remote controllers; ./scripts/launch-firefox-gpu.sh also supported
```

The default strategy is `d70_h30_epoch30` (70 m perception range, 30 m trajectory length, 15 m/s cruise). To use the baseline:

```bash
WORLDFLY_YOPO_STRATEGY=baseline ./scripts/start-all.sh
```

</details>

<details>
<summary><b>Closed-Loop Flight Metrics</b></summary>
<br>

| Flight log | Goal reached | Collisions | Trajectory rate | Capture-to-apply latency (p95) |
| --- | :---: | :---: | :---: | :---: |
| `20260814-130247` | ✓ | 0 | 8 Hz | 236 ms |
| `20260814-130423` | ✓ | 0 | 10 Hz | 160 ms |

Depth calibration follows `1/D = a·p`. See the [flight comparison](docs/assets/figures/demo-flight-comparison.png), [metrics data](docs/data/demo-flight-summary.json), and [calibration notes](docs/research/da360-sim-calibration/README.zh-CN.md).

</details>

## Documentation

Detailed guides are currently available in Chinese:

| Document | Content |
| --- | --- |
| [Setup Guide](docs/SETUP.zh-CN.md) | Environment, checkpoints, launch and shutdown |
| [User Guide](docs/USER_GUIDE.zh-CN.md) | Flight modes, controls, troubleshooting |
| [Architecture](docs/ARCHITECTURE.zh-CN.md) | Modules, data flow, interfaces |
| [Tracking & Depth Comparison](docs/TRACKING.zh-CN.md) | DA360 vs. DAP preview, range checks, and obstructed-route benchmarks |
| [Planning Strategy](docs/yopo-strategy-selection.md) | YOPO360 strategy parameters |
| [Depth Calibration](docs/research/da360-sim-calibration/README.zh-CN.md) | DA360 calibration method and data |

Questions and bug reports are welcome via Issues. See [Contributing](.github/CONTRIBUTING.md) and [Security](.github/SECURITY.md).

## Acknowledgements

This work was conducted during an internship at [Differential Robotics](https://github.com/DifferentialRobotics). We are especially grateful to [Zipeng Dai](https://scholar.google.com/citations?user=e2c7Kt0AAAAJ) for his mentorship. The project builds upon [MindCloud_World_Fly](https://github.com/ManifoldTechLtd/MindCloud_World_Fly) by [Manifold Tech Ltd.](https://github.com/ManifoldTechLtd) and its derivative [superboySB/MindCloud_World_Fly](https://github.com/superboySB/MindCloud_World_Fly), and the panoramic planning and remote-controller waypoint modules are adapted from [YOPO_360](https://github.com/zwhhhhh9/YOPO_360) by [zwhhhhh9](https://github.com/zwhhhhh9). We also thank the developers of [CesiumJS](https://github.com/CesiumGS/cesium), [DA360](https://github.com/Insta360-Research-Team/DA360), and [YOPO](https://github.com/TJU-Aerial-Robotics/YOPO).

## License

Released under the [Apache License 2.0](LICENSE). Licensing for third-party components, models, and map data is listed in [NOTICE](NOTICE).
