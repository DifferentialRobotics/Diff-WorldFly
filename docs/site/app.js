(() => {
  const I18N = {
    zh: {
      nav_demos: "演示",
      nav_arch: "架构",
      nav_features: "能力",
      nav_start: "快速开始",
      nav_ack: "致谢",
      hero_eyebrow: "开源仿真平台 · Apache-2.0 · v1.0.0",
      hero_subtitle: "面向真实全球三维城市场景的浏览器端无人机 360° 全景视觉导航与闭环仿真平台",
      hero_desc: "CesiumJS 渲染 Google 三维城市，DA360 估计全景深度，YOPO360 规划局部轨迹。浏览器以 5 毫秒仿真步长执行 SO(3) 控制。",
      cta_github: "GitHub 源码",
      cta_yopo: "YOPO360 权重 (v1.0.0)",
      cta_da360: "DA360 上游权重",
      cta_docs: "部署文档",
      m1: "六面全景视觉感知",
      m2: "YOPO360 全向轨迹基元",
      m3: "默认感知范围与巡航目标",
      m4: "SO(3) 几何控制闭环",
      demos_title: "实景演示",
      demos_sub: "点击任意场景卡片可查看对应高清完整飞行视频（托管于 GitHub Releases）",
      tab_landmarks: "全球地标自主避障（5 场景）",
      tab_modes: "四种飞行模式演示",
      d_paris1_t: "巴黎埃菲尔铁塔 · 避障飞行 01",
      d_paris1_d: "真实城市地标三维建筑群中完成 360° 全景深度感知与绕塔自主避障。",
      d_ny1_t: "纽约世贸中心 · 高楼峡谷 01",
      d_ny1_d: "在密集摩天大楼峡谷中实时重规划避障并精准抵达目标航点。",
      d_nyt8l_t: "纽约世贸中心 · T8L 滚动导航",
      d_nyt8l_d: "使用 RadioMaster T8L 遥控器实时牵引 50 m 前瞻滚动目标穿行楼群。",
      d_paris2_t: "巴黎埃菲尔铁塔 · 避障飞行 02",
      d_paris2_d: "多角度长距离固定航点穿越与目标点前提前减速稳定悬停。",
      d_ny2_t: "纽约世贸中心 · 高楼峡谷 02",
      d_ny2_d: "连续建筑遮挡条件下的高频全景深度感知与局部轨迹重规划。",
      m_fpv_t: "FPV 手动飞行",
      m_fpv_d: "第一人称直接姿态操控，适合自由探索全球城市三维建筑场景。",
      m_easy_t: "Drone (Easy) 辅助飞行",
      m_easy_d: "自稳速度控制与直观键盘/摇杆操控，零门槛快速上手城市巡航。",
      m_t8l_t: "T8L 滚动航点避障",
      m_t8l_d: "Web Serial 直连 RadioMaster T8L 遥控器，摇杆动态驱动 50 m 滚动避障目标。",
      m_g_t: "G 键固定航点避障",
      m_g_d: "在三维场景或左下角深度小地图单击指点目标，全程视觉避障并稳定悬停。",
      arch_title: "系统架构",
      arch_sub: "完整的浏览器端渲染采集 → 全景米制深度 → 360° 全向局部规划 → 200 Hz SO(3) 轨迹跟踪闭环（点击图片可放大查看）",
      arch_cap: "本机推理服务默认监听 127.0.0.1:5688，浏览器与推理链路严格解耦、本地回环通信。",
      arch_link: "查看详细接口文档 →",
      feat_title: "核心能力",
      feat_sub: "从全球真实三维几何到高速全向视觉规划的端到端仿真基础设施",
      f1_t: "全球真实三维城市场景",
      f1_d: "基于 CesiumJS 与 Google Photorealistic 3D Tiles 实时流式加载任意城市建筑群，支持 AGL 相对地面起飞净空检查与瓦片级碰撞检测。",
      f2_t: "360° 全景米制深度估计",
      f2_d: "隐藏六面相机同步渲染并拼接 384×192 ERP 全景观测，由 DA360 结合 scale-only 标定（1/D = a·p, b = 0）实时输出近似米制深度图。",
      f3_t: "YOPO360 全向轨迹规划",
      f3_d: "融合深度、有效掩码、运动状态与目标评估 6×12=72 组全向轨迹基元，默认支持 70 m 感知范围、30 m 局部轨迹与 15 m/s 巡航目标。",
      f4_t: "200 Hz SO(3) 几何控制与评测",
      f4_d: "默认跟踪器 D 补偿阻力，并在偏差过大时从实测状态重新规划。可切换到简化模型预测控制 E，对比轨迹误差、平顺性和停车表现。",
      tracking_link: "查看控制器对照实验 →",
      qs_title: "模型权重与快速开始",
      qs_sub: "支持零门槛地图浏览，以及本机 CUDA 一键启动完整闭环",
      th_model: "模型 / 资产",
      th_path: "默认放置路径",
      th_source: "获取来源与说明",
      src_yopo: "GitHub Release v1.0.0 直接下载（130 MB）",
      src_da360: "上游官方 Hugging Face (hljiang/DA360) 获取，遵循上游许可协议",
      row_calib: "仿真深度标定",
      src_calib: "已内置于代码仓库",
      code_1_t: "1. 克隆仓库并快速浏览地图（无需 GPU）",
      code_2_t: "2. 启动完整闭环仿真（准备好权重与 .venv 后）",
      copy: "复制",
      copied: "已复制",
      ack_title: "致谢",
      ack_html: '本项目完成于 <a href="https://github.com/DifferentialRobotics" target="_blank" rel="noopener">微分智飞（Differential Robotics）</a> 实习期间，衷心感谢 <a href="https://scholar.google.com/citations?user=e2c7Kt0AAAAJ" target="_blank" rel="noopener">Zipeng Dai</a> 的悉心指导。项目基于留形科技（<a href="https://github.com/ManifoldTechLtd" target="_blank" rel="noopener">Manifold Tech Ltd.</a>）的 <a href="https://github.com/ManifoldTechLtd/MindCloud_World_Fly" target="_blank" rel="noopener">MindCloud_World_Fly</a> 及其派生版本（<a href="https://github.com/superboySB/MindCloud_World_Fly" target="_blank" rel="noopener">superboySB/MindCloud_World_Fly</a>）演进开发，全景局部规划与遥控器滚动航点模块参考并改编自 <a href="https://github.com/zwhhhhh9" target="_blank" rel="noopener">zwhhhhh9</a> 的 <a href="https://github.com/zwhhhhh9/YOPO_360" target="_blank" rel="noopener">YOPO_360</a>，同时感谢 <a href="https://github.com/CesiumGS/cesium" target="_blank" rel="noopener">CesiumJS</a>、<a href="https://github.com/Insta360-Research-Team/DA360" target="_blank" rel="noopener">DA360</a> 与 <a href="https://github.com/TJU-Aerial-Robotics/YOPO" target="_blank" rel="noopener">YOPO</a> 开源社区的杰出贡献。',
    },
    en: {
      nav_demos: "Demos",
      nav_arch: "Architecture",
      nav_features: "Capabilities",
      nav_start: "Quick Start",
      nav_ack: "Acknowledgements",
      hero_eyebrow: "Open-Source Simulation Platform · Apache-2.0 · v1.0.0",
      hero_subtitle: "Browser-Based 360° Panoramic Visual Navigation & Closed-Loop UAV Simulation in Photorealistic 3D Cities",
      hero_desc: "Explore Google Photorealistic 3D Tiles in CesiumJS. DA360 estimates panoramic depth, YOPO360 plans local trajectories, and the browser runs SO(3) control in 5 ms simulation steps.",
      cta_github: "GitHub Repository",
      cta_yopo: "YOPO360 Weights (v1.0.0)",
      cta_da360: "DA360 Upstream Weights",
      cta_docs: "Setup Guide",
      m1: "Six-Face Panoramic Perception",
      m2: "YOPO360 Omnidirectional Primitives",
      m3: "Default Sensing & Cruise Target",
      m4: "SO(3) Closed-Loop Control",
      demos_title: "Navigation Demos",
      demos_sub: "Click any card to open the full high-resolution recording hosted on GitHub Releases",
      tab_landmarks: "Global Landmarks (5 Scenarios)",
      tab_modes: "Four Flight Modes",
      d_paris1_t: "Paris Eiffel Tower · Avoidance 01",
      d_paris1_d: "360° panoramic depth estimation and autonomous obstacle avoidance around the Eiffel Tower.",
      d_ny1_t: "New York WTC · Urban Canyon 01",
      d_ny1_d: "Real-time replanning through dense Manhattan skyscrapers to a fixed 3D waypoint.",
      d_nyt8l_t: "New York WTC · T8L Rolling Waypoint",
      d_nyt8l_d: "Interactive 50 m rolling-waypoint navigation driven live by a RadioMaster T8L transmitter.",
      d_paris2_t: "Paris Eiffel Tower · Avoidance 02",
      d_paris2_d: "Long-range fixed-waypoint traversal with terminal braking and stable hover arrival.",
      d_ny2_t: "New York WTC · Urban Canyon 02",
      d_ny2_d: "Continuous high-rate panoramic perception and local trajectory updates under occlusion.",
      m_fpv_t: "FPV Manual Flight",
      m_fpv_d: "Direct first-person attitude control for exploring photorealistic 3D cities freely.",
      m_easy_t: "Drone (Easy) Assisted Mode",
      m_easy_d: "Stabilized velocity control for effortless keyboard or controller city exploration.",
      m_t8l_t: "T8L Rolling Waypoint",
      m_t8l_d: "Web Serial RadioMaster T8L transmitter driving dynamic 50 m lookahead obstacle avoidance.",
      m_g_t: "G Fixed Waypoint",
      m_g_d: "Click any 3D city point or the depth minimap for autonomous end-to-end visual navigation.",
      arch_title: "System Architecture",
      arch_sub: "Browser rendering & capture → panoramic metric depth → 360° omnidirectional planning → 200 Hz SO(3) tracking (click diagram to zoom)",
      arch_cap: "The local inference service listens on 127.0.0.1:5688, decoupling GPU inference from the browser loop over loopback HTTP.",
      arch_link: "Read Architecture Docs →",
      feat_title: "Core Capabilities",
      feat_sub: "End-to-end simulation infrastructure from photorealistic global geometry to omnidirectional visual planning",
      f1_t: "Photorealistic Global 3D Cities",
      f1_d: "Streams real-world urban geometry via CesiumJS and Google Photorealistic 3D Tiles with AGL takeoff clearance and mesh-level collision checks.",
      f2_t: "360° Panoramic Metric Depth",
      f2_d: "Six hidden camera faces stitch into 384×192 ERP frames; DA360 with scale-only calibration (1/D = a·p, b = 0) produces metric depth in real time.",
      f3_t: "YOPO360 Omnidirectional Planning",
      f3_d: "Evaluates 6×12 = 72 omnidirectional motion primitives using depth, valid mask, kinematics, and goal (70 m sensing, 30 m horizon, 15 m/s cruise).",
      f4_t: "200 Hz SO(3) Tracking & Benchmarks",
      f4_d: "Tracker D compensates for drag and restarts from measured state when tracking errors grow. Switch to reduced-order predictive control (E) to compare accuracy, smoothness and stopping behavior.",
      tracking_link: "Compare controllers (Chinese) →",
      qs_title: "Model Checkpoints & Quick Start",
      qs_sub: "Browse 3D cities immediately or run the full native CUDA closed loop with one command",
      th_model: "Model / Asset",
      th_path: "Default Path",
      th_source: "Download Source",
      src_yopo: "Direct download from GitHub Release v1.0.0 (130 MB)",
      src_da360: "Official upstream Hugging Face (hljiang/DA360), subject to upstream terms",
      row_calib: "Simulation Depth Calibration",
      src_calib: "Bundled in repository",
      code_1_t: "1. Clone & browse maps (no GPU required)",
      code_2_t: "2. Launch full closed-loop simulation (after .venv & checkpoints)",
      copy: "Copy",
      copied: "Copied",
      ack_title: "Acknowledgements",
      ack_html: 'This work was conducted during an internship at <a href="https://github.com/DifferentialRobotics" target="_blank" rel="noopener">Differential Robotics</a>. We are especially grateful to <a href="https://scholar.google.com/citations?user=e2c7Kt0AAAAJ" target="_blank" rel="noopener">Zipeng Dai</a> for his mentorship. The project builds upon <a href="https://github.com/ManifoldTechLtd/MindCloud_World_Fly" target="_blank" rel="noopener">MindCloud_World_Fly</a> by <a href="https://github.com/ManifoldTechLtd" target="_blank" rel="noopener">Manifold Tech Ltd.</a> and its derivative <a href="https://github.com/superboySB/MindCloud_World_Fly" target="_blank" rel="noopener">superboySB/MindCloud_World_Fly</a>, and the panoramic planning and remote-controller waypoint modules are adapted from <a href="https://github.com/zwhhhhh9/YOPO_360" target="_blank" rel="noopener">YOPO_360</a> by <a href="https://github.com/zwhhhhh9" target="_blank" rel="noopener">zwhhhhh9</a>. We also thank <a href="https://github.com/CesiumGS/cesium" target="_blank" rel="noopener">CesiumJS</a>, <a href="https://github.com/Insta360-Research-Team/DA360" target="_blank" rel="noopener">DA360</a>, and <a href="https://github.com/TJU-Aerial-Robotics/YOPO" target="_blank" rel="noopener">YOPO</a>.',
    },
  };

  let lang = "zh";
  const langBtn = document.getElementById("lang-toggle");
  const archImg = document.getElementById("arch-img");

  function applyLang(next) {
    lang = next;
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.body.dataset.lang = lang;
    langBtn.textContent = lang === "zh" ? "EN" : "中文";
    const dict = I18N[lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key === "ack_text") {
        el.innerHTML = dict.ack_html;
      } else if (dict[key]) {
        el.textContent = dict[key];
      }
    });
    if (archImg) {
      archImg.src = lang === "zh"
        ? "assets/architecture/diff-worldfly-architecture.png"
        : "assets/architecture/diff-worldfly-architecture-en.png";
    }
  }

  langBtn.addEventListener("click", () => applyLang(lang === "zh" ? "en" : "zh"));

  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b === btn));
      document.getElementById("panel-landmarks").classList.toggle("hidden", target !== "landmarks");
      document.getElementById("panel-modes").classList.toggle("hidden", target !== "modes");
    });
  });

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = I18N[lang].copied;
        setTimeout(() => { btn.textContent = I18N[lang].copy; }, 1600);
      } catch (_) {}
    });
  });

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxClose = document.getElementById("lightbox-close");
  if (archImg && lightbox) {
    archImg.addEventListener("click", () => {
      lightboxImg.src = archImg.src;
      lightbox.classList.remove("hidden");
    });
    const close = () => lightbox.classList.add("hidden");
    lightboxClose.addEventListener("click", close);
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }
})();
