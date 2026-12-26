// Keep English as the fallback for technical diagnostics and third-party controls.
const zh = {
    'DA360/YOPO request failed': 'DA360/YOPO 请求失败',
    'Flight request failed': '无法连接本机推理服务，请检查服务是否运行',
    'Failed to fetch': '网络请求失败，请检查连接',
    'All views captured. Waiting for map detail.': '全景已采集，正在加载地图细节。',
    'RGB loading': '全景加载中',
    'Waiting for depth': '等待深度数据',
    'RGB too dark': '全景过暗',
    'Panorama too dark · Wait for tiles before setting a waypoint': '全景图过暗，请等待瓦片加载后重新设点',
    'Depth model': '深度模型',
    'DAP · Manual preview only': 'DAP · 仅手动飞行预览',
    'DAP · Near white · 20 m dark': 'DAP · 近白远暗 · 量程 20 米',
    'Flight blocked · Holding position · Choose another waypoint': '航路受阻，已转入悬停，请重新选择航点',
    'Visual Navigation & Flight Simulation': '视觉导航与飞行仿真',
    'Cesium ion Access Token': 'Cesium ion 访问令牌',
    'Remember on this device': '在本机记住令牌',
    'Clear saved token': '清除已保存的令牌',
    'Get an access token ↗': '申请访问令牌 ↗',
    'Change Cesium token': '更换 Cesium 令牌',
    'Start Simulation': '开始仿真',
    'Enter a Cesium ion access token.': '请输入 Cesium ion 访问令牌。',
    'Browser storage is unavailable.': '浏览器存储不可用。',
    'Choose a start point': '选择起飞点',
    'Search at top right or pan the map': '在右上角搜索地点，或拖动地图',
    '+ click to place ·': '+ 单击选点 ·', 'Adjust ·': '微调 ·', Confirm: '确认',
    'Start altitude (m)': '起飞高度（米）',
    'Height above ground or rooftop': '距地面或屋顶的高度',
    'Absolute height above ellipsoid': '椭球绝对高度',
    'Advanced': '高级设置',
    'Surface unavailable. Retry or choose another point.': '尚未获取地表高度，请重试或重新选点。',
    'Cannot verify clearance. Retry or choose another point.': '无法确认起飞净空，请重试或重新选点。',
    'Panorama preview': '全景预览',
    'Preparing the flight scene': '正在准备飞行场景',
    'Starting Google 3D Tiles world...': '正在连接 Google 三维地图…',
    'Loading Google Photorealistic 3D Tiles...': '正在加载 Google 实景三维地图…',
    'Waiting for initial Google 3D Tiles...': '正在加载首批地图数据…',
    'Select Flight View': '选择飞行视角',
    'First person': '第一人称', 'Third person': '第三人称',
    'Onboard camera': '从机载相机观察', 'Orbit around the drone': '拖动鼠标环绕观察无人机',
    'Switch view during flight ·': '飞行中切换视角 ·',
    Settings: '设置', 'Map orientation': '小地图方向', 'Heading up': '机头朝上', 'North up': '北向上',
    Display: '显示', 'Clean Mode (hide all overlays)': '简洁模式（隐藏叠加信息）',
    'FPV OSD Overlay': '第一人称飞行仪表', 'Nose 360 Panorama Sensor': '机头全景传感器',
    'Flight Path History': '历史航迹', Clear: '清除', 'RC Channel Assignment': '遥控器通道映射',
    'Disable Gamepad API (use Chrome WebHID)': '停用 Gamepad API（使用 Chrome WebHID）',
    'Gamepad API disabled - use Chrome WebHID': '已停用 Gamepad API，请使用 Chrome WebHID',
    'Connect HID': '连接 HID', Disconnect: '断开连接',
    '✓ Calibrated': '✓ 已校准', '⚠ Not calibrated (using defaults)': '⚠ 未校准（使用默认值）',
    'Calibrate…': '校准…', 'Clear Cal': '清除校准',
    'Stick Rates & Expo': '摇杆速率与指数曲线', 'Button Assignment': '按键映射',
    'Gamepad Status': '手柄状态', 'No gamepad detected': '未检测到手柄', 'Channel Monitor': '通道监视',
    'Coordinate System': '坐标系', 'Up Axis': '竖直轴', 'Y-Up (Simulation World)': 'Y 轴向上（仿真世界）',
    'Flight Mode': '飞行模式', Mode: '模式', 'Drone (Easy)': '简易（速度控制）',
    'FPV (Manual)': 'FPV（手动）', 'Level (Self-Level)': '自稳（姿态回正）', 'SO3 (YOPO Auto)': 'SO3（YOPO 自动飞行）',
    'Easy brakes on release. FPV uses manual thrust. Level stabilizes tilt with manual thrust—there is no altitude hold. In SO3, use G + click for a waypoint or C to cancel. A connected RC transmitter continuously moves a 50 m rolling goal. Relative depth supports test clicks only.':
        '简易模式松杆刹停，FPV 手动控制推力，自稳模式手动调节推力，不自动定高。SO3 模式按住 G 单击设航点，按 C 取消。接入遥控器后50 米滚动目标随摇杆移动。相对深度仅支持点击测试。',
    'Easy Max Speed (m/s; 83.3 = 300 km/h)': '简易模式限速（m/s）',
    'Easy W/S Vertical (m/s)': '简易模式升降速度（m/s）', 'Horizontal FOV (°)': '水平视场角（°）',
    'FPV Cam Angle (°)': 'FPV 相机仰角（°）', 'Controller Gains': '控制器增益',
    'SO3 / Panorama': 'SO3 与全景', 'Level Panorama': '全景水平稳定', 'horizon-stabilized 360° view': '保持全景地平线水平',
    'Yaw Lock (SO3)': '锁定航向（SO3）', 'fix initial yaw for planning': '按初始航向规划',
    'SO3 Hold Controller': 'SO3 悬停控制器',
    'Kx/Kv apply only while waiting for a trajectory or holding safely. Active YOPO trajectories use direct acceleration commands.':
        'Kx 和 Kv 仅用于等待轨迹或安全悬停。执行 YOPO 轨迹时直接使用加速度指令。',
    'Position Kx': '位置 Kx', 'Velocity Kv': '速度 Kv', Physics: '物理参数',
    'Mass (g)': '质量（g）', 'Max Thrust (gf)': '最大推力（gf）',
    'Max Thrust mainly affects FPV motor authority. In Drone (Easy), use Easy Max Speed and Easy W/S Vertical for stronger stick response.':
        '最大推力主要影响 FPV 模式。简易模式下可调整限速与升降速度。',
    'Drag Cd': '阻力系数 Cd', 'Frontal Area (m²)': '迎风面积（m²）', 'Drone Size (m)': '机体尺寸（m）',
    'Collision Radius (m)': '碰撞半径（m）', 'Drone Model Scale': '机体显示比例', 'Goal Font Size': '目标字号',
    'Export Config': '导出配置', 'Import Config': '导入配置',
    Assign: '分配', None: '无', Inv: '反向', DZ: '死区', Rate: '速率', Expo: '指数',
    Toggle: '切换', Level: '自稳', Easy: '简易', Arm: '解锁', 'Mode Switch': '模式切换',
    'Press / Move…': '请按键或拨杆…', 'Flick…': '请拨动…',
    Pitch: '俯仰', Roll: '横滚', Yaw: '偏航', Throttle: '油门',
    'Pitch / roll': '俯仰 / 横滚', Tilt: '倾斜', Move: '前后左右', Thrust: '推力',
    'Climb / descend': '上升 / 下降', 'Camera tilt ·': '相机俯仰 ·', Boost: '加速',
    '+ click to set waypoint': '+ 单击设航点', 'Cancel waypoint': '取消航点',
    'Arm / disarm ·': '解锁 / 上锁 ·', Reset: '重置', 'View ·': '切换视角 ·', 'Start point': '重新选点',
    'Drag to orbit · Scroll to zoom': '拖动环绕 · 滚轮缩放', 'Select SO3 for waypoints': '切换到 SO3 以设置航点',
    'ALT (m)': '高度（m）', 'V/S (m/s)': '垂直速度（m/s）', 'GND SPD (m/s)': '地速（m/s）',
    'TGT / LIM (m/s)': '目标 / 限速（m/s）', 'AIR SPD / THR': '空速 / 油门', 'ACT / POLY5 REF (m/s)': '实际 / 参考（m/s）',
    COLLISION: '碰撞', CONTROLLER: '输入设备', Keyboard: '键盘', Gamepad: '手柄', 'HID Connected': 'HID 已连接',
    ARMED: '已解锁', DISARMED: '已上锁', 'RGB PANORAMA': 'RGB 全景', 'DA360 DEPTH': 'DA360 深度',
    'RELATIVE DISTANCE': '相对距离', 'x nearest': '倍最近距离', relative: '相对距离',
    'Waiting for depth': '等待深度数据', 'WAITING FOR DEPTH': '等待深度数据', 'Depth expired': '深度已过期',
    'METRIC DEPTH': '米制深度', 'RELATIVE · CLICK TEST ONLY': '相对深度 · 仅测试', TEST: '测试', 'Test 20 m': '测试 20 米',
    'Frame expired before inference': '规划帧在推理前已过期', 'Planning frame expired': '规划帧已过期',
    'Return to placement mode?': '返回起飞点选择界面？', 'C to cancel': '按 C 取消',
    'Easy forward uses ↑/↓ or pitch stick. Hold Shift for Boost.': '↑/↓ 前进或后退，按住 Shift 加速。',
    'Raise Tab > Easy Max Speed for faster Easy flight.': '按 Tab 调高简易模式限速。',
    'Boost active': '加速中', 'Boost active; speed is capped at 300 km/h.': '加速中，限速 300 km/h。',
    'FPV needs nose-down pitch to turn thrust into forward speed.': '向下压机头以向前加速。',
    'Level: roll/pitch self-level; W/S is manual thrust—pilot holds altitude.': '姿态自动回正，使用 W/S 调节推力保持高度。',
    'Invalid flight mode: controller is in failsafe.': '飞行模式无效，控制器已进入保护状态。',
    'Saved token · enter a replacement to change': '已保存令牌，输入新令牌可替换',
    'Paste your token here': '请粘贴访问令牌',
    'Token rejected. Check your Cesium ion token.': '令牌无效，请检查 Cesium ion 访问令牌。',
    'Access denied. Check allowed URLs and Google 3D Tiles access.': '访问被拒绝，请检查允许的网址和 Google 三维地图访问权限。',
    'Request limit reached. Check your ion quota or try later.': '请求已达上限，请检查 ion 配额或稍后重试。',
    'WebGL initialization failed. Check GPU acceleration.': 'WebGL 初始化失败，请检查 GPU 加速。',
    'Unable to load the scene. Check network access, Cesium ion and browser support.': '场景加载失败，请检查网络、Cesium ion 和浏览器支持。',
    'Some map tiles are still loading. Wait for nearby buildings to appear before flying.': '部分地图仍在加载，请等附近建筑显示完整后再飞行。',
    'Panorama capture incomplete.': '全景采集尚未完成。',
    'SO3 · Click to set a waypoint. Relative depth uses a 20 m test radius only.': 'SO3 模式下单击设置航点。相对深度仅用于半径 20 米的点击测试。',
    'Startup failed': '启动失败',
    'Waiting for the first panorama capture.': '正在等待首帧全景图。',
    'The current six-face panorama is still being assembled.': '正在合成六个方向的全景图。',
    'A complete six-face RGB panorama is available to DA360.': '全景图已采集完成，可用于 DA360 深度估计。',
    'Settings (Tab)': '设置（Tab）', capturing: '采集中',
    offline: '离线', idle: '空闲', planning: '规划中', preview: '预览', stale: '已过期',
    paused: '暂停', blocked: '受阻', rejected: '已拒绝', error: '错误', ready: '就绪', loading: '加载中',
};

export function t(text) {
    if (globalThis.document?.documentElement?.lang !== 'zh-CN') return text;
    if (Object.hasOwn(zh, text)) return zh[text];
    return text.replace(/^Insufficient clearance\. Minimum height \(m\) /, '净空不足，建议最低高度（米） ')
        .replace(/^HID Connected: /, 'HID 已连接：')
        .replace(/^Gamepad: /, '手柄：').replace(/^Btn (\d+)$/, '按钮 $1')
        .replace(/^Axis (\d+)$/, '轴 $1').replace(/^lon (.+) \| lat (.+) \| alt (.+)$/, '经度 $1 | 纬度 $2 | 高度 $3')
        .replace(/^RGB loading · Tiles ready (\d+)$/, '全景加载中 · $1 块瓦片就绪')
        .replace(/^RGB (READY|REFINING|CAPTURING|LOADING) /, (_, state) =>
            'RGB ' + ({ READY: '就绪', REFINING: '瓦片加载中', CAPTURING: '采集中', LOADING: '加载中' })[state] + ' ')
        .replace(/^(Pos|Vel|Alt) K/, (_, key) => ({ Pos: '位置', Vel: '速度', Alt: '高度' })[key] + ' K')
        .replace(/^SO3 YOPO Auto: Cruise-(\d+).*/, 'YOPO 规划参考速度 $1 m/s，实际速度随轨迹变化。')
        .replace(/^(planning|preview|ready|idle|offline|loading|near|far)\b|(?<=· )(stale|blocked|paused|rejected)$/g, key =>
            zh[key] || (key === 'near' ? '近' : '远'));
}

export function progressText(message) {
    const cn = document.documentElement.lang === 'zh-CN';
    const scan = message.match(/^Preloading (.+?) collision tiles (.+?) \((\d+\/\d+)/);
    if (scan) {
        const stage = scan[2] === 'scan' ? (cn ? '扫描' : 'Scanning') : (cn ? '补载' : 'Refining');
        return cn ? `${stage}起飞点周围 ${scan[1]} 的碰撞数据 · ${scan[3]}` : `${stage} collision data within ${scan[1]} · ${scan[3]}`;
    }
    const camera = message.match(/^(?:Preloading|Waiting for) (first|third)-person flight view(?: tiles \((\d+\/\d+)\))?/);
    if (camera) {
        const view = t(camera[1] === 'first' ? 'First person' : 'Third person');
        const retry = camera[2] ? (cn ? ' · 第 ' : ' · Attempt ') + camera[2] + (cn ? ' 次' : '') : '';
        return view + (cn ? ' · 加载地图' : ' · Loading map') + retry;
    }
    if (message.startsWith('Warming 360') || message.startsWith('Capturing 360')) {
        const face = message.match(/face (\d+\/\d+)/)?.[1];
        const pass = message.match(/pass (\d+\/\d+)/)?.[1] || '2/2';
        return (cn ? '全景相机预热 ' : 'Panorama warm-up ') + pass + (face ? (cn ? ' · 视面 ' : ' · Face ') + face : '');
    }
    if (cn) {
        return t(message).replace(/^Preloading (.+) flight area before control.*$/, '正在准备起飞点周围 $1 的飞行区域…')
            .replace(/^Verifying (.+) collision tile coverage.*$/, '正在检查 $1 内的碰撞数据覆盖率…')
            .replace(/^Collision preload coverage (.+)\.$/, '碰撞数据覆盖率 $1')
            .replace(/^Collision preload reached its (\d+) s time budget.*$/, '碰撞数据预加载已达 $1 秒上限');
    }
    return message;
}

export function setupLanguage() {
    const selects = ['ui-language', 'start-language'].map(id => document.getElementById(id));
    const orientation = document.getElementById('map-orientation');
    const originals = new WeakMap();
    const radar = document.getElementById('radar-panel');
    const radarHint = radar.title;
    function translate(node) {
        if (node.nodeType === Node.TEXT_NODE) {
            const source = originals.get(node) ?? node.data;
            const key = source.trim();
            const next = source.replace(key, () => t(key));
            if (next !== node.data) {
                originals.set(node, source);
                node.data = next;
            }
        } else {
            node.childNodes.forEach(translate);
        }
    }
    // Restrict updates to simulator UI. Never touch Cesium credits, inputs or script nodes.
    const roots = document.querySelectorAll('#cesium-token-form, #settings-panel, #loading-overlay, #placement-overlay, #view-choice-overlay, #key-guide, .hud-label, #hud-collision-warn, #panorama-sensor-panel');
    const observer = new MutationObserver(records => {
        for (const record of records) record.addedNodes.forEach(translate);
    });
    function apply(lang) {
        document.documentElement.lang = lang;
        for (const select of selects) select.value = lang;
        const input = document.getElementById('cesium-token-input');
        input.placeholder = t(input.required ? 'Paste your token here' : 'Saved token · enter a replacement to change');
        radar.title = t(radarHint);
        document.getElementById('gear-btn').title = t('Settings (Tab)');
        observer.disconnect();
        roots.forEach(root => {
            translate(root);
            if (lang === 'zh-CN') observer.observe(root, { childList: true, subtree: true });
        });
    }
    function save(key, value) {
        try { localStorage.setItem(key, value); } catch { /* Session only. */ }
    }
    let lang = 'en';
    try {
        if (localStorage.getItem('diff-language') === 'zh-CN') lang = 'zh-CN';
        if (localStorage.getItem('diff-map') === 'north') orientation.value = 'north';
    } catch { /* Use defaults. */ }
    apply(lang);
    for (const select of selects) select.addEventListener('change', () => {
        apply(select.value);
        save('diff-language', select.value);
    });
    orientation.addEventListener('change', () => save('diff-map', orientation.value));
}


// Keep stable reason codes for diagnostics. Resolve text at display time so
// switching the language while a warning is visible updates it immediately.
const waypointWarnings = {
    'invalid-position': ['Invalid waypoint. Pick a different location.', '航点坐标无效，请重新选点。'],
    'surface-unresolved': ['Map detail is still loading. Try again shortly.', '该处地图尚未加载完成，请稍后重新选点。'],
    'goal-inside-surface': ['Waypoint too low. Hold G and scroll up to raise it, or pick open space.', '航点高度不足。按住 G 向上滚动滚轮调高航点，或改选空旷位置。'],
    'clearance-query-failed': ['Unable to check clearance. Wait for the map to load and try again.', '暂时无法确认航点周围的净空，请等待地图加载后重试。'],
    'goal-clearance-obstructed': ['Waypoint too close to an obstacle. Pick a spot farther away.', '航点离建筑或地形太近，请在离障碍物更远的位置选点。'],
    'no-surface': ['No surface found. Click visible terrain or a building.', '未选中地表，请点击可见的地面或建筑。'],
    'stale-scan': ['Wait for fresh depth data before selecting a radar waypoint.', '小地图深度数据尚未更新，请稍后重新选点。'],
    'outside-radar': ['Click inside the radar circle.', '请在小地图圆圈内选点。'],
    'preview-only': ['DAP is preview only. Select DA360 at startup for waypoint flight.', 'DAP 仅支持预览。请在启动页选择 DA360 后再使用航点飞行。'],
    'panorama-loading': ['Panorama detail is still loading. Wait for buildings or terrain to appear before choosing a waypoint.', '全景细节加载中，请等建筑或地形显示后再设航点。'],
    'panorama-too-dark': ['Panorama too dark. Wait for map detail and try again.', '全景过暗，请等待地图细节加载后重新选点。'],
};

export function waypointWarning(reason) {
    const messages = Object.hasOwn(waypointWarnings, reason) ? waypointWarnings[reason]
        : ['Waypoint unavailable. Pick another location.', '无法设置航点，请重新选点。'];
    return messages[globalThis.document?.documentElement?.lang === 'zh-CN' ? 1 : 0];
}
