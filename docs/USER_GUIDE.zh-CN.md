# Diff-WorldFly 中文使用指南

本指南面向第一次运行项目、使用 RadioMaster T8L 或测试 YOPO/SO3 闭环的用户。项目仅用于仿真研究与演示。

## 1. 运行前准备

本机部署请参阅[部署指南](SETUP.zh-CN.md)。以下环境要求和启动步骤适用于 Docker。

### 硬件与软件

- NVIDIA GPU、可用驱动和 NVIDIA Container Toolkit。
- Docker Engine、Python 3、Node.js、curl。
- Firefox；需要 Web Serial 遥控器时使用 Google Chrome/Chromium。
- DA360 large checkpoint 和 YOPO checkpoint。
- Cesium Ion 访问凭据，以及可访问 Google Photorealistic 3D Tiles 的网络。

### 中国网络环境与代理

Google 3D Tiles 在部分网络环境下可能连接缓慢或失败。若必须使用 Clash，优先选择延迟低、丢包少、可稳定访问 Google Maps Platform 的节点，并保持以下原则：

- 浏览器访问 Google/Cesium 的流量可以走代理。
- <code>127.0.0.1</code> 与 <code>localhost</code> 必须绕过代理。
- 不要把代理凭据、Cesium token 或节点信息提交到 Git。
- 节点切换后重新进入场景，让主视图和隐藏全景视图重新建立缓存。

### Cesium Ion token

请按[地图配置](SETUP.zh-CN.md#地图配置)在启动页填写令牌。

## 2. 模型与策略

模型不随仓库分发。推荐显式设置宿主机路径：

~~~bash
DA360_DEPTH_CALIB_PATH_HOST="$PWD/config/calibration/da360-v1/depth_calibration.json" \
DA360_MODEL_PATH_HOST=/path/to/DA360_large.pth \
YOPO_MODEL_PATH_HOST=/path/to/epoch30.pth \
./scripts/start-all.sh
~~~

默认 YOPO 策略是 <code>d70_h30_epoch30</code>，使用 epoch30、70 m 感知和 30 m 最大轨迹距离。切换到原有 epoch10 基线策略：

~~~bash
WORLDFLY_YOPO_STRATEGY=baseline ./scripts/start-all.sh
~~~

切换策略后应查看服务启动输出与 <code>/yopo/health</code>，确认实际 checkpoint 和策略身份。

## 3. 启动与连通性

### 启动后端和本地 Web

~~~bash
./scripts/start-all.sh
~~~

正常拓扑：

~~~text
浏览器 -> http://127.0.0.1:8080 -> 本地静态服务
浏览器 -> http://127.0.0.1:5688 -> DA360 + YOPO combined API
~~~

服务就绪状态与运行配置检查（不是账号认证或设备身份检查）：

~~~bash
curl --noproxy '*' http://127.0.0.1:5688/health
curl --noproxy '*' http://127.0.0.1:5688/yopo/health
~~~

### 启动 Firefox

~~~bash
./scripts/launch-firefox-gpu.sh
~~~

Firefox 适合主画面、G 航点和完整 Demo 测试。启动器固定使用独立、持久、非隐私的项目 profile；可用 <code>FIREFOX_PROFILE_DIR</code> 覆盖默认目录。

### 启动 Chrome

~~~bash
./scripts/launch-chrome-gpu.sh
~~~

Chrome 使用持久的普通配置，不开启隐私模式。连接 RadioMaster T8L 时必须使用支持 Web Serial 的 Chrome/Chromium。

Chrome 默认以 <code>CHROME_GPU_MODE=auto</code> 启动：优先尝试 NVIDIA PRIME，若 GPU/WebGL 初始化失败则明确告警并自动回退到桌面 GPU。也可显式选择：

~~~bash
CHROME_GPU_MODE=nvidia ./scripts/launch-chrome-gpu.sh  # 强制 NVIDIA，失败即停止
CHROME_GPU_MODE=desktop ./scripts/launch-chrome-gpu.sh # 直接使用桌面 GPU
~~~

### 停止服务

~~~bash
./scripts/stop-all.sh
~~~

## 4. 起飞点与主界面

在启动页或 **Tab → Language / 语言** 中选择 English 或简体中文。浏览器会在本机记住界面语言和小地图方向。

1. 进入 Google 3D Tiles 模式。
2. 在 placement 阶段按住 <code>I</code> 点击地面或已解析建筑表面。
3. 使用 <code>W/A/S/D</code> 微调水平位置，拖动高度滑块或直接输入高度。
4. 按 <code>O</code> 确认起飞点。等待碰撞数据、飞行视角和全景相机准备完成，按 **1** 选择第一人称或 **2** 选择第三人称。飞行中按 **V** 切换。
5. 若预加载提示未就绪，可以继续等待瓦片加载；不要在建筑仍明显缺块时开始高速避障演示。

默认起飞点位于当地地面或屋顶上方 30 米。在高度面板中展开 **高级设置**，勾选 **椭球绝对高度** 后可按椭球面设置高度。系统在区域加载后及解锁前检查净空。若提示高度不足，请提高数值或重新选点。若地表尚未加载，请稍后重试。飞行日志中的 `spawnAltitude` 记录实际起飞点的椭球高度。

打开 **Tab** 菜单会清除已按下的飞行键，自主导航继续运行。简洁模式只隐藏叠加信息。关闭全景预览后，活动航点仍会触发感知计算。

加载页的扫描计数表示当前视点序号，视角加载的尝试次数表示重试进度。普通模式下，每个视角共用一份等待预算。严格模式下，每次尝试保留完整等待时间。

主视图与隐藏六面全景视图各自维护 Cesium 瓦片状态。<code>rgbCaptured=6/6</code> 表示六个方向已完成像素采集，不等价于所有建筑瓦片都已加载完整。

## 5. 三种飞行模式

### FPV

FPV 是直接手动飞行模式，适合观察场景和确认控制方向。Mode 三挡低挡进入 FPV。

### Drone (Easy)

Easy 模式把输入转换为更易控制的无人机运动。Mode 三挡中挡进入 Drone (Easy)。

### SO3

巡航默认使用 D 组跟踪器，参考轨迹与实际状态偏差过大时会改用实测状态接续。需要比较跟踪精度时，在已有网址的查询参数末尾加 `&trackingMode=E`。复现直接加速度基准时使用 `&trackingMode=A`。刷新页面生效，飞行日志的 `trackingMode` 可核对实际选项。详见[巡航跟踪对照实验](TRACKING.zh-CN.md)。

SO3 模式用于 YOPO 轨迹跟踪、G 固定航点和 T8L 滚动航点。Mode 三挡高挡进入 SO3。

SO3 进入时固定第一帧世界 yaw 参考。Roll/Pitch 按该固定世界航向解释，不随机体倾斜造成的视觉航向耦合旋转。当前油门通道不接入 YOPO 高度输入，航点保持设置时的高度。

## 6. RadioMaster T8L

### 系统连接检查

~~~bash
./scripts/setup-input.sh --status
~~~

若提示权限不足：

~~~bash
./scripts/setup-input.sh --install
~~~

完成后重新插拔设备；用户组变化可能需要重新登录。

### 浏览器连接

1. 使用 <code>./scripts/launch-chrome-gpu.sh</code> 打开页面。
2. 打开 Tab/Settings。
3. 点击 <b>Connect T8L</b>。
4. 在浏览器设备选择器中选择 RadioMaster。
5. 控制台出现 <code>Gamepad connected</code> 或串口连接状态后再进行 Arm。

### 默认通道与三挡开关

| 功能 | 默认逻辑 |
|---|---|
| CH1 | Roll |
| CH2 | Pitch |
| CH3 | Throttle |
| CH4 | Yaw |
| Arm 低挡 | 锁定 |
| Arm 中挡 | 解锁 |
| Arm 高挡 | 解锁 |
| Mode 低挡 | FPV |
| Mode 中挡 | Drone (Easy) |
| Mode 高挡 | SO3 |

仓库中的共享默认配置会被 Firefox 和 Chrome 共同读取，但用户在浏览器中临时修改的 LocalStorage 配置彼此独立。需要完全同步自定义映射时，应在一个浏览器导出配置，再在另一个浏览器导入。

### SO3 滚动航点

在 Arm 且 Mode 为 SO3 时，Roll/Pitch 首次越过接管死区后启用滚动航点。水平目标距离为 50 m，摇杆方向按固定世界 yaw 解释；摇杆回中后保持最近一次目标。

设备断开、串口超过约 250 ms 没有合法帧、退出 SO3 或 Arm 失效时，系统会取消活动航点和旧轨迹并进入悬停保护。

## 7. G 固定航点与左下角小地图

1. 切换到 SO3 并完成 Arm。
2. 按住 <code>G</code>。
3. 点击已解析的地面、道路、建筑屋顶或立面；点击位置只用于取得水平坐标，不会因为表面属于建筑物而直接被拒绝。
4. 目标默认沿用无人机当前高度；需要改变高度时，可在按住 <code>G</code> 时滚动鼠标滚轮，再点击目标表面。
5. 松开 <code>G</code> 后观察目标标记和 planning 状态。
6. 按 <code>C</code> 可取消当前导航。

系统会把点击取得的水平坐标与当前或滚轮指定高度组合为最终三维目标。运行时先在该水平位置查询已加载表面高度，要求目标高于“表面高度 + 无人机碰撞半径 + 0.2 m”，再从目标中心沿水平八方向和竖直上下方向，对当前可查询渲染几何执行同一距离范围的近似探测。该探测只会发现射线实际截获的当前渲染几何，存在方向盲区，也不能证明邻近瓦片已经全部加载，因此不构成完整球体净空、真实飞行安全或安全认证证明。落在已解析表面以内、探测到邻近几何，或表面/射线查询无法完成时会被拒绝，不会创建目标标记或提交规划。

小地图默认机头朝上，红色 N 表示正北。第三人称环绕观察时，地图方向保持跟随机头。通过 **Tab → 小地图方向 → 北向上** 可固定正北。

左下角深度小地图也可用鼠标左键单击设置航点，无需按住 <code>G</code>。小地图使用同一目标高度、表面高度检查和十方向近似探测：若当前已通过 <code>G</code> + 滚轮指定高度，则使用该高度，否则沿用无人机当前高度。单击仍须落在圆形范围内并依赖新鲜深度；相对深度模式下的圆形单击仍仅用于交互测试，不能授权 YOPO 轨迹。

### 固定航点如何停车

G 键和小地图使用同一种到点策略。飞机以目标中心为制动终点。距目标不超过 0.30 米且三维速度不超过 0.15 米/秒时，控制器锁定当前实测位置。连续满足条件 0.5 秒并通过碰撞检查后，任务才记为到达。高速穿过目标不会触发成功。锁定后若在确认期间漂出容差，控制器将请求重新规划。T8L 滚动目标不使用此判据。

查看日志中的 `arrivalRadiusM`、结束距离 `endDistanceM`、结束速度 `endSpeedMps` 和帧内的 `control.terminalSettledTimeS`，可以区分短暂经过目标和稳定停车。

### 如何判断规划是否连续

在默认的 `demo30` 飞行配置下，浏览器等上一次规划请求结束后，再用当前位姿一次采集六个方向的图像。规划响应带有小地图所需的水平距离数据，彩色深度预览单独更新。超过 250 ms 的深度不能用于小地图选点。带有采集位置的米制轮廓会在 250 至 650 ms 之间逐渐淡出，期间仅供观察。进入终点轨迹后，DA360 继续提供预览，YOPO 停止更新轨迹。

`perf.uniquePlanningHz` 按整段任务时长计算，包含减速和悬停。`perf.rollingPlanningHz` 用相邻有效规划的间隔数除以首末次应用之间的秒数，少于两次时为 `null`。可结合 `planningIntervalP95Ms` 查看长间隔。若 `frames[].control.fallbackReason` 连续显示 `trajectory-expired`，说明当前轨迹执行结束时仍未收到有效替代轨迹。此时 SO3 先制动，再在减速后的位置悬停，等待有效轨迹。

### 航点已设置但仍悬停

若出现“规划帧在推理前已过期”，查看飞行日志的 `perception`。当 `dropReason` 为 `planning-frame-too-old` 且 `fetchStarted` 为 `false` 时，该帧未发送到推理服务。默认帧龄上限为 250 ms，发出请求前还需预留 55 ms。对比 `captureMs`、`sceneRenderMs` 和 `schedulerYieldMs` 可判断采集、渲染与调度开销。按 **C** 取消航点后再排查。若已发送请求，再检查服务耗时和返回状态。

## 8. 飞行历史路径和目标标记

Tab/Settings 中提供历史路径开关和 <b>Clear</b> 操作。开启后，主场景绘制无人机已经飞过的线条；关闭只影响显示，不影响轨迹采样。点击 <b>Clear</b> 会立即丢弃此前的历史轨迹，以无人机当前位置作为新的记录起点；隐藏状态下清除同样生效，重复点击也安全。清除不会改变路径显隐、Clean Mode、导航目标、控制器或 FlightLogger。G 航点标记参与正常场景深度遮挡，建筑遮挡时不会穿透显示。

## 9. RGB、DA360 与规划状态

DA360 输出的是已经消除平移不确定性的 scale-invariant 相对视差，不会直接给出绝对米制深度。项目在运行时使用 `1/D=a·p` 的 scale-only 标定，并固定 `b=0`。当前尺度只经过 sim-to-sim 人工检查，自动跨地点精度门禁尚未通过；详细数据见 [DA360 米制尺度诊断](da360-metric-scale-diagnosis.md)。

| 字段或状态 | 含义 |
|---|---|
| <code>offline</code> | API 未连接、请求失败或传感器重置 |
| <code>preview</code> | 显示深度预览，当前未请求新轨迹 |
| <code>planning</code> | 有活动目标，真实 RGB→DA360→YOPO 链路运行 |
| <code>stale</code> | 响应属于旧 frame、goal 或 generation，已丢弃 |
| <code>rgbCaptured=6/6</code> | 六面像素已经采集完成 |
| <code>depthLag=1f</code> | 可见深度预览相对当前 RGB 落后一帧 |
| <code>trajectory-ready</code> | 新轨迹通过检查并可交给控制器 |
| <code>planning-frame-too-old</code> | 观测超过应用时效，未安装为新轨迹 |

可见 DA360 预览是诊断显示。预览刷新频率不能直接代表 YOPO 的真实规划频率；规划时应查看 <code>mode=planning</code>、<code>trajectoryInstallHz</code>、<code>uniquePlanningHz</code> 和 capture-to-apply 延迟。

## 10. 日志与评估

每次导航结束、取消或切换目标时会下载一份飞行日志。公开分享前必须删除浏览器身份、设备信息、绝对路径和原始轨迹响应。

正式闭环评估示例：

~~~bash
python3 scripts/evaluate_closed_loop.py flight-log.json \
  --warmup-frames 30 \
  --min-duration-s 60 \
  --min-planning-frames 900 \
  --min-physics-coverage 0.95 \
  --output closed-loop-report.json
~~~

演示图生成：

~~~bash
python3 scripts/plot_demo_flights.py log-a.json log-b.json \
  --output-dir demo-figures \
  --summary demo-flight-summary.json
~~~

成功到达与“正式 15 Hz 门禁通过”是两个不同结论。短时零碰撞日志可以作为 Demo 证据，但不能替代 60 秒持续规划验收。

## 11. 常见问题

### Cesium WebGL 初始化失败

- 确认使用项目启动脚本，而不是普通浏览器快捷方式。
- 检查 <code>about:support</code> 或 <code>chrome://gpu</code> 中 WebGL/GPU 状态。
- Firefox 与 Chrome 的 GPU 参数不能机械照搬；ANGLE/EGL 失败时 Chrome 可能禁用 GPU 进程。
- 关闭占用 GPU 的大型程序后重试。

### Google Tiles 缺块或建筑穿模

- 检查代理节点延迟、丢包和 Google Tiles 请求错误。
- 等待主视图和全景视图建立缓存后再起飞。
- 不要把 <code>rgbCaptured=6/6</code> 误解为瓦片全部加载完成。
- 对未解析区域采用保守障碍处理，不能把缺块直接当成自由空间。

### Panorama preload 超时

- <code>panoPreloadRequired=0</code> 允许进入后继续实时加载。
- 若用于正式 Demo，应等待地图覆盖提示达到可接受状态。
- 不要在飞行中弹出阻塞式预加载窗口；飞行期间只允许后台、非阻塞加载。

### 遥控器有连接但没有控制

- 确认 Chrome 已获得串口权限。
- 确认 Arm 在中挡或高挡，Mode 在高挡 SO3。
- 查看通道监视器是否随摇杆变化。
- 检查 Roll/Pitch/Yaw/Throttle 映射与反向设置。

### 设置 G 航点后无人机不动

- 检查是否真正进入 SO3 且已 Arm。
- 查看是否出现 <code>trajectory-ready</code>。
- 连续 <code>planning-frame-too-old</code> 表示采集或网络延迟超过轨迹应用预算。
- 若目标落在建筑或未解析区域，系统会拒绝该目标。

## 12. 安全与隐私

- 仅绑定本机回环地址，不要把开发服务直接暴露到公网。
- 不提交 Cesium token、代理凭据、模型 checkpoint、原始日志或遥控器设备信息。
- 本项目没有真实飞行认证，不能直接部署到真实无人机。
