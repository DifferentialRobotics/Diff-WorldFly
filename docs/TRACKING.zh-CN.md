# SO3 巡航跟踪对照实验

浏览器默认使用 D。精度优先时可在飞行网址末尾加 `&trackingMode=E`，复现历史基准用 `&trackingMode=A`。如果网址没有查询参数，使用 `?trackingMode=E`。刷新后生效。日志中的 `trackingMode` 表示控制器，`frames[].control.referenceSplice` 表示该段是否从上一段参考状态接续。

## 控制变量

五组共用 DA360、YOPO 权重、终端状态解码、五次多项式、姿态伺服、物理模型、碰撞检查与末段停车。所有组从实测相机位置解码世界坐标终点。C/D/E 改变网络输入速度和轨迹接续起点，保留浏览器异步采集时的坐标约定。首段没有参考轨迹时统一使用实测状态。

| 组别 | 接续方式 | 巡航控制 |
|---|---|---|
| A | 实测位置与速度 | 直接参考加速度，原基准 |
| B | 实测位置与速度 | 加速度前馈和位置、速度反馈 |
| C | 参考位置与速度 | 与 B 相同 |
| D | 带误差保护的参考接续 | C 加二次阻力补偿与根据参考加加速度计算的推力方向前馈 |
| E | 参考位置与速度 | 简化非线性模型预测控制，SO3 执行首个加速度指令 |

D 在采集和安装轨迹时分别检查误差。位置偏差超过 0.5 米或速度偏差超过 2 米/秒时，该次检查使用实测值。推力方向前馈使用与期望推力垂直的加加速度分量，提前量上限 0.12 秒，修正量上限 3 米/秒²。该实现未包含完整微分平坦控制的角加速度与力矩前馈。

E 采用 10 步、每步 60 毫秒的预测窗口。每个 5 毫秒控制周期以参考加速度初始化，做 8 次梯度更新，用首个控制量驱动 SO3。预测模型包括二次阻力和水平加速度一阶滞后，未建模完整转动动力学、电机或障碍物。约束作用于输入，固定迭代次数不保证最优解。权重和响应时间仍需按机型校准。

## 复现

在仓库根目录运行。动力学测试只需 Node.js 和项目中的 PlayCanvas 依赖。

```bash
out="$HOME/.local/share/diff-worldfly/tracking-run"
mkdir -p "$out"
node scripts/benchmark-tracking.mjs > "$out/tracking.json"
python3 scripts/summarize_tracking.py "$out/tracking.json"
```

每组测试 5、10、15 米/秒三个前向速度，6、15 Hz 两种模拟更新率，路径包括直线、横向和高度正弦变化，以及同一曲线叠加一次横向速度扰动。每例 12 秒，扰动发生在第 4 秒，幅度为 2.5 米/秒。每次向控制器提供公共解析路径在 1.9 秒后的终端状态。误差相对公共路径计算，避免每次重新锚定掩盖漂移。表中汇总值为各例指标的算术平均。加加速度由 200 Hz 实际动力学加速度作差得到，包含起步瞬态。单步计时包含物理更新和控制，排除重规划、渲染和碰撞。模拟更新率无法代表城市中实际的规划吞吐。

城市测试还需要启动本地推理服务，安装 Python Playwright 和 Google Chrome，在本机专用 Chrome 配置中保存可用的 ion 令牌，关闭占用该配置的 Chrome。命令会下载飞行日志到指定目录。测试页仅在本次 Playwright 会话内调用与 G 键相同的目标设置函数，保留场景净空校验。

```bash
.venv/bin/python scripts/benchmark_city_tracking.py --output "$out" --order ABCDE --goal -14.346 -205.758
.venv/bin/python scripts/benchmark_city_tracking.py --output "$out" --order EDCBA --goal 55 -120
python3 scripts/summarize_tracking.py "$out/tracking.json" "$out"/*flight-log*.json
```

每次启动按当前默认地图中心选点，加载状态可能改变起飞位置和地表高度。对照时核对日志中的目标与首帧位置。同批各组从相同起点开始，每次飞行前重置飞机。每条路线只飞一次时，无法分离控制器、热缓存、加载顺序及在线规划变化的影响。横向偏离起终点直线也可能来自主动避障，不等价于跟踪误差。最大反向速度按初始目标方向的速度投影计算，仅统计显示帧。

## 巡航平滑与扰动测试

D、E 对连续巡航指令的加速度向量变化量设置上限。每步允许的变化量为速率上限乘以控制步长。D 采用 75 m/s³，E 采用 120 m/s³。在 5 ms 控制周期下分别允许 0.375 和 0.6 m/s² 的增量。新航点、悬停和重置会清除历史，末段制动与故障保护独立执行。该约束限制指令变化，机体实际加加速度仍取决于姿态响应和扰动。

测试可用以下命令复现。100000 在本组工况下等效于关闭速率限制。参数覆盖仅供 Node.js 测试使用。

```bash
for rate in 25 45 75 120 100000; do
    CRUISE_RATE=$rate node scripts/benchmark-tracking.mjs > "$out/$rate.json"
    python3 scripts/summarize_tracking.py "$out/$rate.json"
done
```

下表为 6 Hz 模拟重规划、横向速度扰动工况下三个速度的算术平均。D 选择本轮综合加加速度较低的档位，E 选择能明显缓解突变且保持较小位置误差的档位。参数选择和统计使用了相同样本，尚需独立场景验证。

| 控制器 | 实际加加速度 RMS（m/s³） | 位置 RMSE（m） |
|---|---:|---:|
| D 原始 | 16.527 | 0.322 |
| D 限制后 | 4.878 | 0.327 |
| E 原始 | 20.768 | 0.211 |
| E 限制后 | 7.806 | 0.229 |

### 不规则更新压力测试

运行 `node scripts/benchmark-tracking.mjs --stress > "$out/stress.json"`，再用 `python3 scripts/summarize_tracking.py "$out/stress.json"` 汇总。测试包含 4、9、13 m/s 三种速度和 5、8、10 Hz 三种标称更新率。每次更新加入确定性的间隔波动（幅度 28%），第 4 秒附近漏一次更新。扰动组另施加 −3 m/s 的横向速度变化。该测试使用解析路径，城市航线需单独验证。

每组 27 个工况等权平均，结果如下。

|组别|位置 RMSE（米）|速度 RMSE（米/秒）|加加速度 RMS（米/秒³）|拒绝次数|
|---|---:|---:|---:|---:|
|A|0.683|0.969|5.897|0|
|B|0.535|0.768|7.835|0|
|C|0.311|0.526|7.434|0|
|D|0.285|0.426|5.072|0|
|E|0.186|0.316|6.114|0|

D 的加加速度均方根最低，适合优先考虑平顺性的巡航。E 的位置和速度误差最低，适合精度对照。这组实验只衡量路径跟踪，无法据此判断城市避障成功率。

## 采集时序对照

默认等待当前推理结束再采集。实验参数 `planningOverlap=1` 仅适用于 `demo30` 的飞行规划。请求发出至少 55 ms 后可提前采集一份 RGB，同一时刻最多保留一个在途请求和一份待发送图像。55 ms 是本机测试值，未针对其他设备调优。`planningOverlap=2` 按最近的往返耗时和采集时间估算下一次提前采集的时机，初值 100 ms，范围 55 至 200 ms。`planningOverlap=3` 在轨迹安装后检查仿真时间是否已推进，若已推进则使用当前位姿和新参考状态采集，不等待下一次主画面刷新。请求仍为串行。

实验参数 `planningOverlap=4` 在模式 3 的基础上，使用上一次全景采集耗时估计下一次成本。如果距离上次主画面渲染的时间加上该成本达到 30 FPS 的单帧预算（33.3 ms），则交给常规更新循环采集。缺少耗时数据时也走常规更新。

测试前开启全景预览。脚本检查飞行状态并等待六面瓦片全部就绪，默认等待上限 120 秒。可用 `--warmup-timeout` 单独调整预热等待秒数。检查规划频率、帧龄和渲染耗时后再判断是否值得开启。250 ms 的规划帧龄上限保持不变。

```bash
for order in 034430 403304; do
    .venv/bin/python scripts/benchmark_city_tracking.py --output "$out/$order" \
        --order DDDDDD --overlap "$order" --goal 55 -120 \
        --origin 114.16932 22.31832 --absolute --height 101 --warmup-timeout 360
done
python3 scripts/summarize_tracking.py "$out/tracking.json" "$out"/*/*overlap*flight-log*.json
```

在 RTX 4060 Laptop GPU 上使用无头 Chrome、第三人称视角和跟踪器 D，按上述顺序完成两轮约 132 米的同航线测试。每组四次均到达目标，未记录碰撞。下表分别对每次飞行的规划频率、画面帧率中位数和帧龄 P95 求算术平均，最后一列为四次合计。

| 采集模式 | 规划频率（Hz） | 画面帧率（FPS） | 帧龄 P95（ms） | 超龄丢帧 |
|---|---:|---:|---:|---:|
| 0 串行 | 5.42 | 17.30 | 166.2 | 1 |
| 3 响应后立即采集 | 6.87 | 14.40 | 180.2 | 0 |
| 4 按画面剩余时间采集 | 5.50 | 17.63 | 168.5 | 1 |

模式 3 提高了更新频率，同时降低了主画面帧率。模式 4 与串行的差异较小。测试仅覆盖一条已完成预热的路线，无法推断其他城市、网络或设备上的表现。默认保留模式 0。

`panorama-warmup.json` 记录起飞前的瓦片与采集状态。`network-errors.json` 汇总浏览器请求取消和错误状态，包含主动取消的请求，不能直接当作瓦片加载失败次数。

`stale` 统计因帧龄超限而丢弃的规划帧。小地图依据实际绘制次数独立计入 `perf.radarDraws`。其中 `fresh` 表示当前可用，`fading` 表示旧深度淡出且禁止选点，`expired` 表示画面显示深度过期，`waiting` 表示尚无深度帧。隐藏小地图时不计数。旧日志缺少这组数据，汇总时留空。

## 碰撞查询与主视图调度

默认 `demo30` 在碰撞查询期间临时隐藏已排除的显示对象，查询结束后立即恢复。仅当 Cesium 默认数据源中的实体全部属于机身、轨迹、起点或目标标记时启用。数据源结构不可用或含有其他实体时，沿用原有排除列表。建筑、地形、扫掠探针数量和检测频率均保持不变。可用 `skipCollisionOverlays=0` 关闭。

默认由 Cesium 独立调度主视图。实验参数 `scheduleFlightView=1` 将主视图放到控制更新和全景采集调度之后，按目标帧率检查绘制时间。错过的画面不补画。返回选点界面时恢复 Cesium 的默认循环。两种方式都使用浏览器主线程，固定步长仿真与异步推理请求的时序约束不变。日志中 `perf.flightSchedule` 记录任务开始时的配置。

以下实验需要独占本地测试浏览器配置。每个调度数字对应一轮飞行，0 表示基线，1 表示仅过滤显示对象，2 表示仅调整主视图顺序，3 表示两者同时启用。

```bash
.venv/bin/python scripts/benchmark_city_tracking.py --output "$out/schedule" \
  --order AAAAAAAA --schedule 01322310 --height 45 --goal 55 -120
```

## 固定起点与复杂航线

`--origin` 接受经度、纬度。`--height` 为相对起飞处地面或屋顶的高度。`--initial-speed` 在目标通过净空检查后设置一次水平初速度，方向指向目标，不修改 YOPO 权重与巡航配置。

```bash
goals=(--stress --goal 0 -115 --alternate 55 -120 --alternate -70 -90
       --alternate 65 -65 --alternate 0 105 --alternate 100 10 --alternate -90 0)
.venv/bin/python scripts/benchmark_city_tracking.py --output "$out/fast" \
  --origin 114.16932 22.3186 --height 52 --initial-speed 8 --order EDDE "${goals[@]}"
.venv/bin/python scripts/benchmark_city_tracking.py --output "$out/narrow" \
  --origin 114.16932 22.31832 --height 36 --order DEED "${goals[@]}"
```

`--stress` 在每条可用候选航线的十个等距内点，采样中心及左右各 10 米的地表高度。首先按两侧高于飞行平面且中心较低的截面数排序，其次按中心高于飞行平面的截面数排序。该采样只用于选择测试路线，无法保证存在连续通道。整批共用同一终点，起点复位误差达到 0.1 米或终点净空检查失败时中止。每份下载日志旁的 `.meta` 保存选点依据和测试参数。在线瓦片加载会影响高度采样，跨批次对比时应核查实际起点和选中目标。

汇总字段 `ownReferenceRmsM` 由显示帧中机体位置与控制器自身参考位置计算。各组参考轨迹不同，该指标只能用于诊断单组的跟踪状态。评估共同路径上的跟踪能力应使用上文的动力学实验。

评估导航结果时，`arrived` 记录终点判定，`cleanArrival` 还要求本次飞行没有碰撞。碰撞事件在进入接触时记录，连续接触可能只有一条记录。汇总表中的 `firstImpactM` 是首次碰撞响应后机体位置到起点的直线距离，`firstImpactMps` 是碰撞响应前速度，`repeatsWithin5m` 统计首次碰撞之后在该点 5 米内再次触发的碰撞事件。它不能区分同一面墙和相邻障碍。测试脚本在约 42 次一秒轮询后取消仍在执行的任务，浏览器负载会影响实际时长。

若要在重新加载后固定椭球高度，可用以下命令。场景未加载或起点净空不足时仍需通过原有起点检查。

```bash
.venv/bin/python scripts/benchmark_city_tracking.py --output "$out/fixed" \
  --origin 114.16932 22.31832 --absolute --height 43 --goal 0 105 --stress --order DEA
```

侧向靠近建筑时，地表高度可能突然跳至屋顶。若高度穿入量大于本次回退距离与机体半径之和，且附近存在重新通过高度检查的上一个位置，碰撞处理可沿来路推出并记录为 `height-edge`。纯垂直下降、轻微触地和找不到有效回退点的情况仍使用高度修正。该处理作用于接触后的仿真响应，无法替代规划器在接触前避障。

## 视觉测距与受阻航线

`./start-local.sh` 默认只启动 DA360 和 YOPO。使用 `./start-local.sh --with-dap` 时，启动页可选择 DA360 或 DAP。DAP 只提供手动飞行的深度预览，近处亮、远处暗，20 米以上使用同一灰度，无效像素为黑色。DAP 不使用 DA360 标定，不向 YOPO 提交深度。两套模型分别驻留在独立进程，比较耗时请先关闭浏览器与服务。

研究环境使用 [DAP 源码](https://github.com/Insta360-Research-Team/DAP) 的 `595492dba4eabf741aaa549f87c767facb82275b`，以及 [模型权重](https://huggingface.co/Insta360-Research/DAP-weights) 的 `841dee1c335dd1b835903cfd2051cdcf3262eeda`。在本机将源码放在 `$DAP_HOME/DAP`、权重放在 `$DAP_HOME/model.pth`。`DAP_HOME` 默认指向 `~/.local/share/diff-worldfly/dap`。本地 Python 环境另需 `torchmetrics==1.8.2`、`lightning-utilities` 和 `termcolor`。源码采用 [CC BY-NC 4.0](https://github.com/Insta360-Research-Team/DAP/blob/main/LICENSE)，公司使用前应单独核实适用许可。仓库不分发该模型和权重。

在静止起点执行 `scripts/benchmark_city_tracking.py` 时追加 `--audit-depth`。如只采样不飞行，使用 `--audit-only`。输出目录包含一帧无损 PNG 和水平方向的场景测距。选择 `--guard vision` 可测试仅由 DA360 数值深度控制的水平限速。也可在浏览器 URL 追加 `&navigationGuard=vision`。默认仅在 6 秒内相距不超过 5 米的第二次物理接触后结束航点任务，`off` 关闭该保护。限速模式还会在远离终点、受限低速且四秒内几乎无位移时退出。退出记录的是切入制动时的状态，不能当作停车精度。

```bash
.venv/bin/python scripts/compare_depth.py "$out" --model both --runs 25
```

将 `$out` 指向包含 `depth-audit.png` 与 `depth-audit.json` 的本机目录。也可单独选择 `da360` 或 `dap`。比较脚本对同一 134×67 PNG 分别执行 476×238 和 1024×512 推理，保留原始深度数组和逐次计时。计时包含模型各自的预处理及结果回传，排除模型加载、浏览器采集和 YOPO。按上游数据集约定将 DAP 输出乘以 100，并排除掩码像素。仅统计 20 米内已完成且命中的参考射线，使用对应方位的水平中心行像素。该结果与雷达使用的俯仰带分位数不同。无命中或无有效近距样本时，相关指标为 null。检查输入亮度、遮挡和有效比例后再解释误差。场景几何只用于场景设置、碰撞模拟与独立评测。

当本机 RGBA 上传图中不足 5% 的像素有任一 RGB 通道达到 16/255 时，界面提示全景过暗，过滤对应的规划请求。瓦片尚未就绪时，额外检查图高 45% 至 83% 范围内的水平相邻像素。任一通道差值达到 6/255 的像素对占比不足 8% 时，暂缓推理并提示正在加载。水面等低纹理场景可能被误判。瓦片尚未细化、部分遮挡或大片单色区域仍可能通过检查。JPEG 回退路径不执行此检查。预览和飞行前请确认能在全景中辨认周围建筑。

`--audit-only` 只做起点评测。下例使用绝对高度，输出目录请使用新路径。

```bash
out="$HOME/.local/share/diff-worldfly/audit-$(date +%Y%m%d-%H%M%S)"
.venv/bin/python scripts/benchmark_city_tracking.py --output "$out" \
  --origin 114.16932 22.31838 --absolute --height 43 --audit-only
```

### 可见窗口采样

在桌面终端启动本机服务，确保同一个模拟器 Chrome 配置没有被其他窗口占用。以下命令在选点后打开第三人称视角，先记录三分钟画面再做静态测距。采样时保持无人机静止，以便对照同一位置。窗口加载最长等待 600 秒。

```bash
out="$HOME/.local/share/diff-worldfly/visible-$(date +%Y%m%d-%H%M%S)"
__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia \
  .venv/bin/python scripts/benchmark_city_tracking.py --visible --observe 180 \
  --origin 114.16932 22.31832 --absolute --height 43 --audit-only --output "$out"
```

`observation/tiles.jsonl` 按采样序号关联全景 PNG 和每五次采样保存的页面截图。采样间隔约一秒，实际间隔见 `elapsed`。载入的瓦片数表示缓存中可用的内容数量。单次 `loaded` 只表示当前相机视图的状态，不能代表全部六个方向，也不能保证精度。

飞行界面中“瓦片加载中”的数字表示复制画面时已经加载完成的方向数。飞行时持续记录各方向状态，不在每帧等待网络。

### 碰撞前的视觉证据

固定航点日志的 `frames[].guard.visual` 记录控制更新前的全景帧号、采集帧龄（毫秒）、沿水平运动方向估计的净空（米）和对应的估计限速（米/秒）。低速时使用目标方向。可按 `frameId` 与 `perception` 对齐，再按 `recordedAtMs` 查看接触前的变化。缺帧、帧龄超过 250 毫秒、没有有效回波或缺少米制标定时，净空及估计限速为 null。水平扫描不能覆盖所有屋顶、高差和细小障碍物。

默认模式只记录这些估计，`guard.speedLimitMps` 仍为 null。实验模式 `navigationGuard=vision` 在有效观测中断时，从最后一帧采集后的 250 毫秒起线性降低限速，到 500 毫秒限速为零。该数值约束速度指令，实际减速受动力学限制。分析过期事件时按 `mode` 区分 `depth-preview` 显示延迟与 `planning` 规划丢帧。

城市评测脚本会等待六面瓦片均就绪、无瓦片错误且未判定为过暗的全景输入，最长等待 120 秒。请保持可见测试窗口在前台，避免后台节流。静态评测保存与深度帧号匹配的推理输入，检查 `depth-audit.json` 中的 `frame.rgbFrameId`、`frame.frameId` 和 `frame.rgbReadyFaces`。全景亮度正常不能证明所有建筑已加载。若参考射线没有命中，不能据此评价测距精度。


### 全景加载与视觉制动复测

在可见窗口下固定起点、航点和视角，先用默认参数运行，再加 `--no-retain-requests` 复测。每次使用独立输出目录。`panorama-warmup.json` 保存等待阶段的逐秒采样和结束状态，等待超时也会保存。用 `--panorama-sse 256` 固定全景瓦片的屏幕空间误差，较小的值通常需要更精细的瓦片。

Cesium 1.117 的全景视图连续渲染六个方向。为避免切换方向时提前取消其它面的请求，全景瓦片集保留最近五帧访问过的在途请求。此兼容处理依赖该版本的内部字段，升级后需重新验证。浏览器可用 `panoRetainRequests=0` 关闭。

实验视觉限速按机体碰撞半径另加 3.3 米估计制动余量。收紧限速立即生效，净空增加时，基础限速每秒最多增加 4 米/秒，单次更新最多按 100 毫秒计算。帧龄产生的临时降速单独计算，新帧到达后解除。观测中断达到 500 毫秒后，基础限速从零恢复。该余量来自个别楼面测试，仍需多路线验证。统计时分别报告到达、受阻停车和接触次数。受阻停车可能抑制侧向绕行，不能计作成功到达。

全景预览分批采集超时后，下一次用新位姿一次采完六面，随后恢复原调度。可检查 `panorama-warmup.json` 中的 `timeouts`、`retries` 和 `frame`。超时重试不能恢复停止渲染的浏览器。

实验选项 `navigationGuard=slide` 在前向限速为零、水平速度低于 0.8 m/s、目标距离大于 5 米时，允许沿 YOPO 已请求的侧向方向以最多 0.6 m/s 移动。该方向需要有新鲜的视觉测距，净空须大于机体半径加 4.3 米。缺少有效侧向数据时保持原有限速。运行 `--order DD --guards vision slide` 进行配对测试。两种实验模式在末段接管前均检查目标方向的视觉净空。

实验选项 `navigationGuard=detour` 基于水平米制深度扫描给 YOPO 提供短程局部目标。终点距离至少 12 米、目标方向净空不超过 9 米时，检查左右 45° 至 90° 的候选方向。中心和两侧偏转 10° 的方向都需要至少 10 米有效净空。局部目标位于候选方向前方 7 米，巡航限速不超过 3 米/秒。选定一侧后不在两侧间反复切换。连续 5 秒未将局部目标距离缩短至少 0.5 米时结束受阻任务。到达判断仍使用原目标。缺测、死胡同和近处深度偏差可能导致停车或碰撞。可用 `--order DD --guards vision detour` 比较，局部目标记录在 `frames[].guard.visual.localGoal`。
