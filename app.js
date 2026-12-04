/* ==========================================================================
   NCNantigravity 2.0 — Interactive UI, 3D Tilt, Architecture & Shell Engine
   ========================================================================== */

(() => {
  const DOWNLOAD_PWD = "12q9";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ------------------------------------------------------------------------
     1. Toast & Clipboard Utility
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      if (successMsg) showToast(successMsg);
      return true;
    } catch {
      return false;
    }
  }

  /* ------------------------------------------------------------------------
     2. Theme Toggle (Default Flagship Deep Space Dark <-> Google Porcelain Light)
     ------------------------------------------------------------------------ */
  const html = document.documentElement;
  const themeMeta = document.getElementById("theme-color-meta");
  const themeToggle = document.getElementById("themeToggle");

  function applyTheme(mode) {
    html.setAttribute("data-theme", mode);
    if (themeMeta) themeMeta.setAttribute("content", mode === "dark" ? "#070A12" : "#F6F9FE");
    try { localStorage.setItem("ncn-theme-v2", mode); } catch {}
  }

  const savedTheme = (() => { try { return localStorage.getItem("ncn-theme-v2"); } catch { return null; } })();
  if (savedTheme === "light" || savedTheme === "dark") applyTheme(savedTheme);

  themeToggle?.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    showToast(next === "dark" ? "已切换至 Gemini 深空暗夜主题" : "已切换至 Google 瓷白主题");
  });

  /* ------------------------------------------------------------------------
     3. Custom Gravitational Cursor Halo (Desktop)
     ------------------------------------------------------------------------ */
  const halo = document.getElementById("cursorHalo");
  if (halo && finePointer && !reducedMotion) {
    let hx = -100, hy = -100, tx = -100, ty = -100;
    window.addEventListener("pointermove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
      halo.classList.add("active");
    }, { passive: true });
    window.addEventListener("pointerleave", () => halo.classList.remove("active"));

    document.querySelectorAll("a, button, .arch-node, .bento-card, .skill-card, .orb-canvas").forEach((el) => {
      el.addEventListener("mouseenter", () => halo.classList.add("hovering"));
      el.addEventListener("mouseleave", () => halo.classList.remove("hovering"));
    });

    function animateHalo() {
      hx += (tx - hx) * 0.16;
      hy += (ty - hy) * 0.16;
      const half = halo.offsetWidth / 2;
      halo.style.transform = `translate3d(${(hx - half).toFixed(1)}px, ${(hy - half).toFixed(1)}px, 0)`;
      requestAnimationFrame(animateHalo);
    }
    requestAnimationFrame(animateHalo);
  }

  /* ------------------------------------------------------------------------
     4. Scroll Progress + Reveal + Count-Up Telemetry Numbers
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("scrollProgress");
  const siteHeader = document.getElementById("siteHeader");

  function onScroll() {
    const top = window.scrollY || document.documentElement.scrollTop;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) progressBar.style.width = `${h > 0 ? Math.min(100, (top / h) * 100).toFixed(2) : 0}%`;
    siteHeader?.classList.toggle("scrolled", top > 20);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const revObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = Number(entry.target.getAttribute("data-delay") || 0);
          setTimeout(() => entry.target.classList.add("is-visible"), delay);
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -36px 0px" });
    revealEls.forEach((el) => revObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* Count-up animation for telemetry numbers */
  const counters = document.querySelectorAll(".count-up");
  if ("IntersectionObserver" in window && counters.length) {
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.getAttribute("data-target") || 0);
        const suffix = el.getAttribute("data-suffix") || "";
        const duration = 1100;
        const start = performance.now();
        function step(now) {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = `${Math.round(target * eased)}${p >= 1 ? suffix : ""}`;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        countObs.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach((c) => countObs.observe(c));
  }

  /* ------------------------------------------------------------------------
     5. Hero Parallax + Magnetic Buttons + 3D Tilt Spotlight Cards
     ------------------------------------------------------------------------ */
  const heroStage = document.getElementById("heroStage");
  if (heroStage && finePointer && !reducedMotion) {
    const layers = heroStage.querySelectorAll("[data-depth]");
    heroStage.addEventListener("pointermove", (e) => {
      const r = heroStage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      layers.forEach((el) => {
        const d = Number(el.getAttribute("data-depth") || 12);
        el.style.transform = `translate3d(${(nx * d).toFixed(1)}px, ${(ny * d).toFixed(1)}px, 0)`;
      });
    });
    heroStage.addEventListener("pointerleave", () => {
      layers.forEach((el) => { el.style.transform = "translate3d(0,0,0)"; });
    });
  }

  if (finePointer && !reducedMotion) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.16;
        const y = (e.clientY - r.top - r.height / 2) * 0.2;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });

    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-ny * 6.5).toFixed(2)}deg) rotateY(${(nx * 6.5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  document.querySelectorAll(".spotlight").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ------------------------------------------------------------------------
     6. 6-Screen Interactive Phone UI Studio + Form-Factor Switcher
     ------------------------------------------------------------------------ */
  const studioTabs = document.querySelectorAll(".studio-tab");
  const screenPanels = document.querySelectorAll(".app-screen");
  const navBtns = document.querySelectorAll(".pb-item, .rail-item");

  function switchScreen(screenId) {
    studioTabs.forEach((tab) => {
      const m = tab.getAttribute("data-screen") === screenId;
      tab.classList.toggle("active", m);
      tab.setAttribute("aria-selected", String(m));
    });
    screenPanels.forEach((p) => p.classList.toggle("active", p.getAttribute("data-screen-panel") === screenId));
    const navKey = screenId === "adaptive" ? "home" : screenId;
    navBtns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-goto") === navKey));
  }

  studioTabs.forEach((t) => t.addEventListener("click", () => switchScreen(t.getAttribute("data-screen"))));
  document.querySelectorAll("[data-goto]").forEach((el) => {
    el.addEventListener("click", () => switchScreen(el.getAttribute("data-goto")));
  });

  /* Form Factor Switcher */
  const ffControl = document.getElementById("formFactorControl");
  const ffThumb = document.getElementById("ffThumb");
  const ffButtons = ffControl ? Array.from(ffControl.querySelectorAll(".seg-btn")) : [];
  const phoneShell = document.getElementById("phoneShell");
  const demoLoginChip = document.getElementById("demoLoginChip")?.querySelector(".chip-text");
  const adaptiveReadout = document.getElementById("adaptiveReadout");
  const ptyDimLabel = document.getElementById("ptyDimLabel");

  const ffMeta = {
    narrow: {
      chip: "已登录",
      pty: "SSH PTY · 64×26",
      readout: [["逻辑宽度", "320 dp · 折叠外屏"], ["导航形态", "紧凑底部栏"], ["网格列数", "1 列 Bento"], ["标题防护", "自动缩字零折行"]]
    },
    phone: {
      chip: "Gemini 已登录",
      pty: "SSH PTY · 88×28",
      readout: [["逻辑宽度", "390 dp · 标准直板"], ["导航形态", "底部 NavigationBar"], ["网格列数", "2 列 Bento"], ["标题防护", "AutoFit 单行锁定"]]
    },
    fold: {
      chip: "Gemini 已登录",
      pty: "SSH PTY · 132×34",
      readout: [["逻辑宽度", "680 dp · 展开平板"], ["导航形态", "侧边 NavigationRail"], ["网格列数", "4 列宽屏网格"], ["标题防护", "大屏完整展开"]]
    }
  };

  function moveThumb(btn) {
    if (!ffThumb || !btn) return;
    ffThumb.style.width = `${btn.offsetWidth}px`;
    ffThumb.style.transform = `translateX(${btn.offsetLeft - 4}px)`;
  }

  function setFormFactor(ff) {
    if (!phoneShell) return;
    phoneShell.classList.remove("ff-narrow", "ff-phone", "ff-fold");
    phoneShell.classList.add(`ff-${ff}`);
    ffButtons.forEach((b) => {
      const act = b.getAttribute("data-ff") === ff;
      b.classList.toggle("active", act);
      if (act) moveThumb(b);
    });
    const info = ffMeta[ff];
    if (info) {
      if (demoLoginChip) demoLoginChip.textContent = info.chip;
      if (ptyDimLabel) ptyDimLabel.textContent = info.pty;
      if (adaptiveReadout) {
        adaptiveReadout.innerHTML = info.readout.map(([k, v]) => `<div><span>${k}</span><strong>${v}</strong></div>`).join("");
      }
    }
  }

  ffButtons.forEach((b) => b.addEventListener("click", () => setFormFactor(b.getAttribute("data-ff"))));
  window.addEventListener("resize", () => moveThumb(ffButtons.find((b) => b.classList.contains("active"))));
  setTimeout(() => setFormFactor("phone"), 60);

  /* Screen 2: CoT Replay & Accordion */
  const cotCard = document.getElementById("cotCard");
  document.getElementById("cotToggle")?.addEventListener("click", () => cotCard?.classList.toggle("collapsed"));
  const cotThought = document.getElementById("cotThought");
  const cotStatusText = document.getElementById("cotStatusText");
  const fullThought =
    '1. 在 320dp 折叠外屏或 1.3x 系统字体下，Antigravity 标题因允许 softWrap 导致末尾字母 y 折行。改为 AutoFitSingleLineText 并在紧凑宽度自动缩字。\n2. SshWorkspaceFs.resolveRemote() 未展开 ~，改由 SshManager.resolveRemotePath() 统一解析 $HOME。';
  let replayTimer = null;

  document.getElementById("replayAgentBtn")?.addEventListener("click", () => {
    if (!cotThought || !cotStatusText) return;
    cotCard?.classList.remove("collapsed");
    clearInterval(replayTimer);
    let idx = 0;
    cotThought.textContent = "";
    cotStatusText.textContent = "正在流式思考与执行工具链…";
    replayTimer = setInterval(() => {
      idx += 4;
      cotThought.textContent = fullThought.slice(0, idx);
      if (idx >= fullThought.length) {
        clearInterval(replayTimer);
        cotStatusText.textContent = "已完成深度思考与 3 次工具调用 (1.4s)";
      }
    }, 24);
  });

  /* Screen 3: SSH KeyGen + Port Forwarding + Real Mini Terminal Input */
  document.getElementById("genSshKeyBtn")?.addEventListener("click", () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let key = "";
    for (let i = 0; i < 24; i++) key += chars[Math.floor(Math.random() * chars.length)];
    const preview = document.getElementById("sshKeyPreview");
    if (preview) preview.innerHTML = `<code>ssh-rsa AAAAB3NzaC1yc2E${key}... antigravity@mobile</code>`;
    showToast("已在本机生成全新 RSA-2048 密钥对");
  });

  let tunnelOn = false;
  const addTunnelBtn = document.getElementById("addTunnelBtn");
  const tunnelList = document.getElementById("tunnelList");
  const miniTermBody = document.getElementById("miniTermBody");

  function appendMiniLine(htmlStr) {
    if (!miniTermBody) return;
    const d = document.createElement("div");
    d.innerHTML = htmlStr;
    miniTermBody.appendChild(d);
    miniTermBody.scrollTop = miniTermBody.scrollHeight;
  }

  addTunnelBtn?.addEventListener("click", () => {
    if (!tunnelList) return;
    if (!tunnelOn) {
      const row = document.createElement("div");
      row.className = "tunnel-row";
      row.id = "tunnel-8080";
      row.innerHTML = `<span class="mono-num">127.0.0.1:8080 → :8080</span><span class="m3-tag-green">已建立</span>`;
      tunnelList.appendChild(row);
      addTunnelBtn.textContent = "✓ 关闭 :8080";
      tunnelOn = true;
      appendMiniLine(`<span class="t-ok">✓ Tunnel 127.0.0.1:8080 -> remote:8080 active</span>`);
      showToast("SSH 本地端口转发 :8080 已建立");
    } else {
      document.getElementById("tunnel-8080")?.remove();
      addTunnelBtn.textContent = "+ 转发 :8080";
      tunnelOn = false;
      appendMiniLine(`<span class="t-out">× Tunnel :8080 closed</span>`);
    }
  });

  document.getElementById("miniTermForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = document.getElementById("miniTermInput");
    const cmd = (inp?.value || "").trim();
    if (!cmd) return;
    inp.value = "";
    appendMiniLine(`<span class="t-prompt">ubuntu@arm64:~$</span> ${cmd.replace(/</g, "&lt;")}`);
    const low = cmd.toLowerCase();
    if (low === "clear") {
      miniTermBody.innerHTML = "";
    } else if (low === "help") {
      appendMiniLine(`<span class="t-out">可用命令: ls, neofetch, agy, pwd, clear</span>`);
    } else if (low === "ls") {
      appendMiniLine(`<span class="t-ok">app/  gradle.properties  README.md  SKILL.md</span>`);
    } else if (low === "pwd") {
      appendMiniLine(`<span class="t-out">/home/ubuntu/ncnantigravity</span>`);
    } else if (low === "neofetch") {
      appendMiniLine(`<span class="t-ok">NCNantigravity v0.2.71 · Ubuntu 24.04 ARM64 PRoot · SSH KeepAlive</span>`);
    } else if (low.startsWith("agy")) {
      appendMiniLine(`<span class="t-ok">Gemini 2.5 Pro: 94% · Flash: 99% · ACP Ready</span>`);
    } else {
      appendMiniLine(`<span class="t-out">executed '${cmd.replace(/</g, "&lt;")}' -> exit 0</span>`);
    }
  });

  /* Screen 4: Skill Store Switch Counter */
  const skillList = document.getElementById("skillList");
  const enabledSkillCount = document.getElementById("enabledSkillCount");
  skillList?.addEventListener("change", () => {
    const n = skillList.querySelectorAll("input.m3-switch:checked").length;
    if (enabledSkillCount) enabledSkillCount.textContent = `已启用 ${n}`;
  });

  /* Screen 5: Accessibility Live Scanner & Security Guard Demo */
  const a11yConsole = document.getElementById("a11yConsole");
  document.getElementById("scanA11yBtn")?.addEventListener("click", () => {
    if (!a11yConsole) return;
    a11yConsole.innerHTML = `<div class="a11y-line dim">→ 正在调用 accessibility_inspect(max_nodes=140)…</div>`;
    const nodes = [
      `[Node #01] TextView "系统设置" bounds=(48,172,340,236)`,
      `[Node #02] Switch "WLAN" checked=true bounds=(840,340,980,410)`,
      `[Node #03] Button "关于手机" clickable=true (48,460,960,568)`,
      `✓ 共解析 38 个可见控件节点 (耗时 24ms)`
    ];
    nodes.forEach((line, i) => {
      setTimeout(() => {
        const d = document.createElement("div");
        d.className = "a11y-line ok";
        d.textContent = line;
        a11yConsole.appendChild(d);
      }, (i + 1) * 180);
    });
  });

  document.getElementById("testGuardBtn")?.addEventListener("click", () => {
    if (!a11yConsole) return;
    a11yConsole.innerHTML = `
      <div class="a11y-line dim">→ 模拟调用 accessibility_action(target="密码输入框")…</div>
      <div class="a11y-line warn">🛡️ 操作已拦截：检测到 isPassword=true / 安全风控界面</div>
      <div class="a11y-line ok">✓ 严格安全护栏生效，已中止自动输入并交由用户本人操作</div>
    `;
    showToast("安全护栏已成功拦截敏感密码界面");
  });

  /* ------------------------------------------------------------------------
     7. Interactive Architecture Topology Map
     ------------------------------------------------------------------------ */
  const ARCH_INFO = {
    ui: {
      kicker: "UI LAYER · ADAPTIVE ENGINE",
      file: "AdaptiveLayout.kt · AntigravityApp.kt",
      title: "Jetpack Compose Material 3 Expressive 全形态自适应界面层",
      desc: "内置自研 <code>AutoFitSingleLineText</code> 与 <code>rememberAdaptiveScreen()</code>，动态监测有效宽度、系统 <code>fontScale</code> 与挖孔安全区 <code>WindowInsets.safeDrawing</code>；在折叠外屏 (&lt;340dp) 精准缩字与精简胶囊，在横屏与展开态折叠屏自动无缝切换侧边 <code>NavigationRail</code>。",
      specs: ["Kotlin 2.0.20 + Compose", "120Hz 弹簧微交互曲线", "R8 混淆压缩 + 官方签名"],
      links: ["ui-engine"]
    },
    engine: {
      kicker: "CORE BRAIN · DUAL-ENGINE ORCHESTRATOR",
      file: "AgentSessionManager.kt · ExternalChatClient.kt",
      title: "官方 Gemini ACP × 第三方大模型 SSE 双引擎统一调度中枢",
      desc: "同时驾驭 Google 官方 <code>agy acp</code> 协议与 DeepSeek / Claude / OpenAI 等外部 API；实时流式解析思考链（Chain-of-Thought）、调度 10 大本地/远程工具并生成行级代码 Diff，支持长时任务前台常驻与审批提醒。",
      specs: ["SSE 流式思考链", "10+ 自主工具集", "ProcessGroup Diff 审查"],
      links: ["ui-engine", "engine-proot", "engine-ssh", "engine-a11y"]
    },
    proot: {
      kicker: "LOCAL LINUX · PROOT RUNTIME",
      file: "RuntimeManager.kt · QuotaInfo.kt",
      title: "免 Root 本机 Ubuntu 24.04 ARM64 完整开发环境",
      desc: "采用 <code>targetSdk = 28</code> 兼容架构，通过 PRoot 在应用私有目录挂载完整 Ubuntu 24.04 ARM64 rootfs，预置 Node.js、Git、npm 与 Bash，原生运行 <code>agy usage --json</code> 并与 <code>/sdcard</code> 存储直连。",
      specs: ["免 Root 免解锁", "Node.js / Git / Bash", "UsageParser 实时配额"],
      links: ["ui-engine", "engine-proot"]
    },
    ssh: {
      kicker: "REMOTE DEV · ENTERPRISE SSH SUITE",
      file: "SshManager.kt · WorkspaceFs.kt · TerminalSessions.kt",
      title: "断线无感自动重连、密钥生成与本地端口转发",
      desc: "通过 <code>ensureSession()</code> 实现所有命令/SFTP/隧道的透明重连；支持非 22 端口 <code>[host]:port</code> 独立指纹、本机一键生成 RSA-2048 密钥、远端 <code>~</code> 自动展开、动态 PTY 尺寸同步及端口转发直连内置浏览器预览。",
      specs: ["RSA-2048 密钥生成", "SFTP 递归建目录", "127.0.0.1 本地端口转发"],
      links: ["ui-engine", "engine-ssh"]
    },
    a11y: {
      kicker: "AUTOMATION · ACCESSIBILITY & SKILLS",
      file: "AntigravityAccessibilityService.kt · ExtensionStore.kt",
      title: "无障碍跨应用自动化引擎 × 双引擎 Skill 商店",
      desc: "提供 <code>accessibility_inspect</code> 与 <code>accessibility_action</code> 控件树解析与手势执行，内置密码框与验证码风控拦截；Skill 商店支持自建 <code>SKILL.md</code> 与 DSH 插件市场，在官方 CLI 与外部模型间原生共享。",
      specs: ["前台控件树实时扫描", "严格安全拦截护栏", "SKILL.md 双引擎挂载"],
      links: ["ui-engine", "engine-a11y"]
    }
  };

  const archNodes = document.querySelectorAll(".arch-node");
  const circuitPaths = document.querySelectorAll(".circuit-path");

  function selectArch(key) {
    const info = ARCH_INFO[key];
    if (!info) return;
    archNodes.forEach((n) => n.classList.toggle("active", n.getAttribute("data-arch") === key));
    circuitPaths.forEach((p) => p.classList.toggle("lit", info.links.includes(p.getAttribute("data-link"))));

    document.getElementById("aiKicker").textContent = info.kicker;
    document.getElementById("aiFile").textContent = info.file;
    document.getElementById("aiTitle").textContent = info.title;
    document.getElementById("aiDesc").innerHTML = info.desc;
    document.getElementById("aiSpecs").innerHTML = info.specs.map((s) => `<span>${s}</span>`).join("");
  }

  archNodes.forEach((n) => n.addEventListener("click", () => selectArch(n.getAttribute("data-arch"))));
  selectArch("engine");

  /* ------------------------------------------------------------------------
     8. Full Interactive Command Playground (Presets + Free Typing)
     ------------------------------------------------------------------------ */
  const termOutput = document.getElementById("playgroundOutput");
  const presetBtns = document.querySelectorAll(".preset-btn");

  const SCRIPTS = {
    neofetch: [
      { cls: "t-cmd", text: "root@antigravity:~$ neofetch" },
      { cls: "t-blue", text: "       ✦        NCNantigravity v0.2.71 (Build 73)" },
      { cls: "t-blue", text: "     ✦ ◉ ✦      ----------------------------------" },
      { cls: "t-green", text: "       ✦        OS: Android 8.0+ / Ubuntu 24.04 ARM64 PRoot" },
      { cls: "t-dim", text: "                UI: Jetpack Compose · Material 3 Expressive" },
      { cls: "t-dim", text: "                AI: Gemini Official ACP + External SSE (10 Tools)" },
      { cls: "t-amber", text: "                SSH: Auto-Reconnect · RSA-2048 · Port Forwarding" },
      { cls: "t-green", text: "                Author: 郑壹鸣 · 开发设计" }
    ],
    usage: [
      { cls: "t-cmd", text: "root@antigravity:~$ agy usage --json" },
      { cls: "t-dim", text: "→ Querying authenticated quota groups..." },
      { cls: "t-blue", text: '{ "status": "ok", "groups": [' },
      { cls: "t-green", text: '    { "model": "gemini-2.5-pro",   "remaining": "94%", "resetIn": "4h 12m" },' },
      { cls: "t-green", text: '    { "model": "gemini-2.5-flash", "remaining": "99%", "resetIn": "4h 12m" }' },
      { cls: "t-blue", text: "  ] }" },
      { cls: "t-dim", text: "✓ HomeScreen 实时配额卡片已同步 (138ms)" }
    ],
    ssh: [
      { cls: "t-cmd", text: "root@antigravity:~$ ssh -L 127.0.0.1:5173:127.0.0.1:5173 ubuntu@prod-arm64.dev -p 2222" },
      { cls: "t-dim", text: "→ Verified [prod-arm64.dev]:2222 known_hosts fingerprint" },
      { cls: "t-dim", text: "→ Expanded remote ~ path -> /home/ubuntu/workspace" },
      { cls: "t-green", text: "✓ Tunnel active: http://127.0.0.1:5173 (可一键在内置浏览器打开)" },
      { cls: "t-amber", text: "→ Dynamic PTY resized to 96 cols × 30 rows" }
    ],
    skills: [
      { cls: "t-cmd", text: "root@antigravity:~$ skill list --active" },
      { cls: "t-blue", text: "ENGINE      SKILL ID                      STATUS" },
      { cls: "t-green", text: "CLI + API   android-code-auditor          ● ENABLED" },
      { cls: "t-green", text: "CLI + API   accessibility-ui-automator    ● ENABLED" },
      { cls: "t-green", text: "CLI + API   ssh-remote-ops                ● ENABLED" },
      { cls: "t-dim", text: "✓ 双引擎原生共享，支持自建 SKILL.md 与 DSH 插件市场" }
    ],
    sha256: [
      { cls: "t-cmd", text: "root@antigravity:~$ sha256sum Antigravity-Mobile-0.2.71-release.apk" },
      { cls: "t-green", text: "1cc390d5be20b51a91b91b57616c6e7803d156451d0791d026a88e1ef7e67af6  Antigravity-Mobile-0.2.71-release.apk" },
      { cls: "t-blue", text: "Cert SHA-256: ad1896a8cf42ce282a650e110f63801b9878ae450431196093915a1c3b598ba1" },
      { cls: "t-amber", text: "Baidu Netdisk 提取码: 12q9 (点击页面任意下载按钮直达)" }
    ]
  };

  let termTimers = [];
  function playLines(lines, clearFirst = true) {
    if (!termOutput) return;
    if (clearFirst) {
      termTimers.forEach(clearTimeout);
      termTimers = [];
      termOutput.innerHTML = "";
    }
    lines.forEach((item, idx) => {
      const t = setTimeout(() => {
        const div = document.createElement("div");
        div.className = `t-line ${item.cls}`;
        div.textContent = item.text;
        termOutput.appendChild(div);
        termOutput.scrollTop = termOutput.scrollHeight;
      }, reducedMotion ? 0 : idx * 95);
      termTimers.push(t);
    });
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-cmd");
      presetBtns.forEach((b) => b.classList.toggle("active", b === btn));
      playLines(SCRIPTS[key] || SCRIPTS.neofetch, true);
    });
  });
  playLines(SCRIPTS.neofetch, true);

  document.getElementById("playgroundForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = document.getElementById("playgroundInput");
    const raw = (inp?.value || "").trim();
    if (!raw) return;
    inp.value = "";
    const low = raw.toLowerCase();

    if (low === "clear") {
      termOutput.innerHTML = "";
      return;
    }
    if (low === "neofetch") return playLines(SCRIPTS.neofetch, false);
    if (low.includes("usage") || low === "agy") return playLines(SCRIPTS.usage, false);
    if (low.includes("ssh")) return playLines(SCRIPTS.ssh, false);
    if (low.includes("skill")) return playLines(SCRIPTS.skills, false);
    if (low.includes("sha256") || low === "verify") return playLines(SCRIPTS.sha256, false);

    if (low === "help") {
      playLines([
        { cls: "t-cmd", text: `root@antigravity:~$ ${raw}` },
        { cls: "t-blue", text: "可用交互命令：neofetch | agy usage | ssh status | skills | sha256 | author | download | clear" }
      ], false);
    } else if (low === "author") {
      playLines([
        { cls: "t-cmd", text: `root@antigravity:~$ ${raw}` },
        { cls: "t-green", text: "✦ NCNantigravity 由 郑壹鸣 独立开发与设计" }
      ], false);
    } else if (low === "download") {
      copyText(DOWNLOAD_PWD, "提取码 12q9 已复制 · 正在打开百度网盘");
      window.open("https://pan.baidu.com/s/16JRCOHpzdLuCRM0s9eQgWQ?pwd=12q9", "_blank", "noopener,noreferrer");
      playLines([
        { cls: "t-cmd", text: `root@antigravity:~$ ${raw}` },
        { cls: "t-green", text: "✓ 已跳转至百度网盘下载链接 (提取码 12q9 已复制)" }
      ], false);
    } else {
      playLines([
        { cls: "t-cmd", text: `root@antigravity:~$ ${raw}` },
        { cls: "t-dim", text: `command executed in sandbox (${raw}) · 输入 help 查看全部内置演示命令` }
      ], false);
    }
  });

  /* ------------------------------------------------------------------------
     9. FAQ Accordion & Download / Copy Actions
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const willOpen = !item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach((el) => {
        el.classList.remove("open");
        el.querySelector(".faq-q")?.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  document.querySelectorAll(".download-trigger").forEach((link) => {
    link.addEventListener("click", () => {
      copyText(DOWNLOAD_PWD, "正在打开百度网盘 · 提取码 12q9 已自动复制");
    });
  });

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-copy");
      if (!val) return;
      copyText(val, val === DOWNLOAD_PWD ? "网盘提取码 12q9 已复制" : "SHA-256 校验指纹已复制");
    });
  });
})();
