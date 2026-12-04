/* ==========================================================================
   NCNantigravity Official Website — Fluid Motion & Interactive UI Engine
   ========================================================================== */

(() => {
  const DOWNLOAD_PWD = "12q9";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Toast Notification Helper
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
     2. Light / Dark Theme Toggle with System Sync
     ------------------------------------------------------------------------ */
  const html = document.documentElement;
  const themeMeta = document.getElementById("theme-color-meta");
  const themeToggle = document.getElementById("themeToggle");

  function applyTheme(mode) {
    html.setAttribute("data-theme", mode);
    if (themeMeta) themeMeta.setAttribute("content", mode === "dark" ? "#0D1016" : "#F8FAFD");
    try { localStorage.setItem("ncn-theme", mode); } catch {}
  }

  const savedTheme = (() => {
    try { return localStorage.getItem("ncn-theme"); } catch { return null; }
  })();
  if (savedTheme === "dark" || savedTheme === "light") {
    applyTheme(savedTheme);
  } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
    applyTheme("dark");
  }

  themeToggle?.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    showToast(next === "dark" ? "已切换至深邃暗色主题" : "已切换至 Google 瓷白主题");
  });

  /* ------------------------------------------------------------------------
     3. Scroll Progress & Header Elevation & Staggered Reveal
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("scrollProgress");
  const siteHeader = document.getElementById("siteHeader");

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    if (progressBar) progressBar.style.width = `${pct.toFixed(2)}%`;
    siteHeader?.classList.toggle("scrolled", scrollTop > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.getAttribute("data-delay") || 0);
            setTimeout(() => entry.target.classList.add("is-visible"), delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     4. Ambient Fluid Aurora Canvas (Google Blue / Indigo / Cyan / Emerald)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("auroraCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0, height = 0, rafId = 0;
    const pointer = { x: 0.5, y: 0.3, tx: 0.5, ty: 0.3 };

    const blobs = [
      { x: 0.22, y: 0.2, r: 0.34, vx: 0.00018, vy: 0.00012, light: "rgba(26,115,232,0.16)", dark: "rgba(66,133,244,0.22)" },
      { x: 0.78, y: 0.26, r: 0.3, vx: -0.00015, vy: 0.00014, light: "rgba(99,102,241,0.12)", dark: "rgba(129,140,248,0.18)" },
      { x: 0.55, y: 0.72, r: 0.36, vx: 0.00012, vy: -0.00011, light: "rgba(14,165,233,0.11)", dark: "rgba(56,189,248,0.14)" },
      { x: 0.82, y: 0.82, r: 0.24, vx: -0.00011, vy: -0.00014, light: "rgba(52,168,83,0.09)", dark: "rgba(129,201,149,0.12)" }
    ];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", (e) => {
      pointer.tx = e.clientX / Math.max(1, width);
      pointer.ty = e.clientY / Math.max(1, height);
    }, { passive: true });

    resize();

    function draw(t) {
      if (document.hidden) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;
      const isDark = html.getAttribute("data-theme") === "dark";

      ctx.clearRect(0, 0, width, height);
      const baseDim = Math.max(width, height);

      for (let i = 0; i < blobs.length; i++) {
        const b = blobs[i];
        const cx = (b.x + Math.sin(t * b.vx + i * 2.1) * 0.08 + (pointer.x - 0.5) * 0.06) * width;
        const cy = (b.y + Math.cos(t * b.vy + i * 1.7) * 0.08 + (pointer.y - 0.5) * 0.05) * height;
        const rad = b.r * baseDim;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        grad.addColorStop(0, isDark ? b.dark : b.light);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    }
    rafId = requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     5. Hero 3D Perspective Tilt & Magnetic Buttons & Bento Spotlight
     ------------------------------------------------------------------------ */
  const heroStage = document.getElementById("heroStage");
  if (heroStage && !prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    const layers = heroStage.querySelectorAll("[data-depth]");
    heroStage.addEventListener("pointermove", (e) => {
      const rect = heroStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      layers.forEach((el) => {
        const d = Number(el.getAttribute("data-depth") || 10);
        el.style.transform = `translate3d(${(nx * d).toFixed(1)}px, ${(ny * d).toFixed(1)}px, 0) rotateX(${(-ny * 6).toFixed(2)}deg) rotateY(${(nx * 7).toFixed(2)}deg)`;
      });
    });
    heroStage.addEventListener("pointerleave", () => {
      layers.forEach((el) => { el.style.transform = "translate3d(0,0,0) rotateX(0deg) rotateY(0deg)"; });
    });
  }

  if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.14;
        const y = (e.clientY - r.top - r.height / 2) * 0.18;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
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
     6. Interactive Phone UI Studio (Tabs, Internal Navigation, Form Factors)
     ------------------------------------------------------------------------ */
  const studioTabs = document.querySelectorAll(".studio-tab");
  const screenPanels = document.querySelectorAll(".app-screen");
  const bottomNavBtns = document.querySelectorAll(".pb-item");
  const railBtns = document.querySelectorAll(".rail-item");

  function switchScreen(screenId) {
    studioTabs.forEach((tab) => {
      const match = tab.getAttribute("data-screen") === screenId;
      tab.classList.toggle("active", match);
      tab.setAttribute("aria-selected", String(match));
    });
    screenPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.getAttribute("data-screen-panel") === screenId);
    });
    const navTarget = screenId === "adaptive" ? "home" : screenId;
    [...bottomNavBtns, ...railBtns].forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-goto") === navTarget);
    });
  }

  studioTabs.forEach((tab) => {
    tab.addEventListener("click", () => switchScreen(tab.getAttribute("data-screen")));
  });

  document.querySelectorAll("[data-goto]").forEach((el) => {
    el.addEventListener("click", () => switchScreen(el.getAttribute("data-goto")));
  });

  /* Form-Factor Segmented Switcher (320dp Cover / 390dp Phone / 680dp Fold) */
  const ffControl = document.getElementById("formFactorControl");
  const ffThumb = document.getElementById("ffThumb");
  const ffButtons = ffControl ? Array.from(ffControl.querySelectorAll(".seg-btn")) : [];
  const phoneShell = document.getElementById("phoneShell");
  const demoLoginChip = document.getElementById("demoLoginChip")?.querySelector(".chip-text");
  const adaptiveReadout = document.getElementById("adaptiveReadout");

  const ffMeta = {
    narrow: {
      chip: "已登录",
      readout: [
        ["逻辑宽度", "320 dp · 外屏"],
        ["导航形态", "紧凑底部栏"],
        ["网格列数", "1 列 Bento"],
        ["单行标题", "自动缩字防折行"]
      ]
    },
    phone: {
      chip: "Gemini 已登录",
      readout: [
        ["逻辑宽度", "390 dp · 标准"],
        ["导航形态", "底部 NavigationBar"],
        ["网格列数", "2 列 Bento"],
        ["单行标题", "AutoFit 锁定单行"]
      ]
    },
    fold: {
      chip: "Gemini 已登录",
      readout: [
        ["逻辑宽度", "680 dp · 展开态"],
        ["导航形态", "侧边 NavigationRail"],
        ["网格列数", "4 列宽屏网格"],
        ["单行标题", "宽屏全展示"]
      ]
    }
  };

  function positionThumb(activeBtn) {
    if (!ffThumb || !activeBtn) return;
    ffThumb.style.width = `${activeBtn.offsetWidth}px`;
    ffThumb.style.transform = `translateX(${activeBtn.offsetLeft - 4}px)`;
  }

  function setFormFactor(ff) {
    if (!phoneShell) return;
    phoneShell.classList.remove("ff-narrow", "ff-phone", "ff-fold");
    phoneShell.classList.add(`ff-${ff}`);
    ffButtons.forEach((btn) => {
      const isAct = btn.getAttribute("data-ff") === ff;
      btn.classList.toggle("active", isAct);
      if (isAct) positionThumb(btn);
    });
    const info = ffMeta[ff];
    if (demoLoginChip && info) demoLoginChip.textContent = info.chip;
    if (adaptiveReadout && info) {
      adaptiveReadout.innerHTML = info.readout
        .map(([k, v]) => `<div><span>${k}</span><strong>${v}</strong></div>`)
        .join("");
    }
  }

  ffButtons.forEach((btn) => {
    btn.addEventListener("click", () => setFormFactor(btn.getAttribute("data-ff")));
  });
  window.addEventListener("resize", () => {
    const active = ffButtons.find((b) => b.classList.contains("active"));
    positionThumb(active);
  });
  setTimeout(() => setFormFactor("phone"), 60);

  /* Screen 2 Interactive: CoT Toggle & Streaming Replay */
  const cotCard = document.getElementById("cotCard");
  const cotToggle = document.getElementById("cotToggle");
  const cotStatusText = document.getElementById("cotStatusText");
  const cotThought = document.getElementById("cotThought");
  const replayAgentBtn = document.getElementById("replayAgentBtn");

  cotToggle?.addEventListener("click", () => cotCard?.classList.toggle("collapsed"));

  const fullThoughtText =
    '检测到 340dp 窄屏与 1.3x 字体缩放下，"Antigravity" 位于 weight(1f) 内未禁用 softWrap，末尾字符被挤入第二行。改用 AutoFitSingleLineText 并在紧凑宽度将登录胶囊缩为“已登录”。';
  let replayTimer = null;

  replayAgentBtn?.addEventListener("click", () => {
    if (!cotThought || !cotStatusText) return;
    cotCard?.classList.remove("collapsed");
    clearInterval(replayTimer);
    let idx = 0;
    cotThought.textContent = "";
    cotStatusText.textContent = "正在实况推理与分析源码…";
    replayTimer = setInterval(() => {
      idx += 3;
      cotThought.textContent = fullThoughtText.slice(0, idx);
      if (idx >= fullThoughtText.length) {
        clearInterval(replayTimer);
        cotStatusText.textContent = "已完成思考与 3 项工具调用 (1.4s)";
      }
    }, 28);
  });

  /* Screen 3 Interactive: SSH Key Generator & Port Forwarding */
  const genSshKeyBtn = document.getElementById("genSshKeyBtn");
  const sshKeyPreview = document.getElementById("sshKeyPreview");
  const addTunnelBtn = document.getElementById("addTunnelBtn");
  const tunnelList = document.getElementById("tunnelList");
  const miniTermBody = document.getElementById("miniTermBody");

  genSshKeyBtn?.addEventListener("click", () => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let rand = "";
    for (let i = 0; i < 24; i++) rand += alphabet[Math.floor(Math.random() * alphabet.length)];
    if (sshKeyPreview) {
      sshKeyPreview.innerHTML = `<code>ssh-rsa AAAAB3NzaC1yc2E${rand}... antigravity@mobile</code>`;
    }
    showToast("已在本机生成全新 RSA-2048 密钥对");
  });

  let extraTunnelAdded = false;
  addTunnelBtn?.addEventListener("click", () => {
    if (!tunnelList) return;
    if (!extraTunnelAdded) {
      const row = document.createElement("div");
      row.className = "tunnel-row";
      row.id = "tunnel-8080";
      row.innerHTML = `<span class="mono-num">127.0.0.1:8080 → :8080</span><span class="m3-tag-green">已建立</span>`;
      tunnelList.appendChild(row);
      addTunnelBtn.textContent = "✓ 已转发 :8080";
      extraTunnelAdded = true;
      if (miniTermBody) {
        const line = document.createElement("div");
        line.className = "t-ok";
        line.textContent = "✓ Tunnel 127.0.0.1:8080 -> remote:8080 active";
        miniTermBody.appendChild(line);
      }
      showToast("SSH 本地端口转发 127.0.0.1:8080 已建立");
    } else {
      document.getElementById("tunnel-8080")?.remove();
      addTunnelBtn.textContent = "+ 转发 :8080";
      extraTunnelAdded = false;
      showToast("已关闭 :8080 端口转发");
    }
  });

  /* Screen 4 Interactive: Skill Store Switch Counter */
  const skillList = document.getElementById("skillList");
  const enabledSkillCount = document.getElementById("enabledSkillCount");
  skillList?.addEventListener("change", () => {
    const count = skillList.querySelectorAll("input.m3-switch:checked").length;
    if (enabledSkillCount) enabledSkillCount.textContent = `已启用 ${count}`;
  });

  /* ------------------------------------------------------------------------
     7. Interactive Terminal Playground
     ------------------------------------------------------------------------ */
  const termOutput = document.getElementById("playgroundOutput");
  const presetBtns = document.querySelectorAll(".preset-btn");

  const COMMAND_SCRIPTS = {
    usage: [
      { cls: "t-cmd", text: "root@ubuntu-arm64:~/workspace$ agy usage --json" },
      { cls: "t-dim", text: "→ 正在查询官方配额桶 (account: authenticated)..." },
      { cls: "t-blue", text: '{ "account": "Gemini Developer", "tier": "Pro", "groups": [' },
      { cls: "t-green", text: '    { "model": "gemini-2.5-pro",   "remaining": "94%", "resetIn": "4h 12m" },' },
      { cls: "t-green", text: '    { "model": "gemini-2.5-flash", "remaining": "99%", "resetIn": "4h 12m" }' },
      { cls: "t-blue", text: "  ] }" },
      { cls: "t-dim", text: "✓ HomeScreen 实时配额仪表盘同步完成 (142ms)" }
    ],
    ssh: [
      { cls: "t-cmd", text: "ssh -L 127.0.0.1:5173:127.0.0.1:5173 ubuntu@prod-arm64.dev -p 2222" },
      { cls: "t-dim", text: "→ HostKey verified [prod-arm64.dev]:2222 (SHA256:9fA4...k82P)" },
      { cls: "t-dim", text: "→ Resolving remote ~ path -> /home/ubuntu/webapp" },
      { cls: "t-green", text: "✓ SSH 会话已建立 · 断线自动重连守护已激活" },
      { cls: "t-green", text: "✓ Local port forward listening on http://127.0.0.1:5173" },
      { cls: "t-amber", text: "→ 动态 PTY 已根据当前屏幕尺寸同步为 96 cols × 30 rows" }
    ],
    skills: [
      { cls: "t-cmd", text: "antigravity skill list --active --dual-engine" },
      { cls: "t-blue", text: "ENGINE      SKILL ID                      STATUS" },
      { cls: "t-green", text: "CLI + API   android-code-auditor          ● ENABLED" },
      { cls: "t-green", text: "CLI + API   accessibility-ui-automator    ● ENABLED" },
      { cls: "t-green", text: "CLI + API   ssh-remote-ops                ● ENABLED" },
      { cls: "t-dim", text: "✓ 共加载 3 个双引擎 Skill，第三方外部模型与官方 ACP 原生共享" }
    ],
    build: [
      { cls: "t-cmd", text: "gradle :app:testDebugUnitTest :app:assembleRelease --no-daemon" },
      { cls: "t-dim", text: "> Task :app:testDebugUnitTest  (UsageParserTest, ExternalChat, Timeline, SshKeyGen)" },
      { cls: "t-green", text: "✓ All unit tests passed" },
      { cls: "t-dim", text: "> Task :app:minifyReleaseWithR8" },
      { cls: "t-dim", text: "> Task :app:packageRelease  (signingConfig = ncnRelease)" },
      { cls: "t-green", text: "BUILD SUCCESSFUL · Antigravity-Mobile-0.2.71-release.apk (79 MB)" }
    ]
  };

  let termTimers = [];
  function runTerminalPreset(key) {
    if (!termOutput) return;
    termTimers.forEach(clearTimeout);
    termTimers = [];
    termOutput.innerHTML = "";

    presetBtns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-cmd") === key));
    const lines = COMMAND_SCRIPTS[key] || COMMAND_SCRIPTS.usage;
    lines.forEach((item, idx) => {
      const timer = setTimeout(() => {
        const div = document.createElement("div");
        div.className = `t-line ${item.cls}`;
        div.textContent = item.text;
        termOutput.appendChild(div);
      }, prefersReducedMotion ? 0 : idx * 110);
      termTimers.push(timer);
    });
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => runTerminalPreset(btn.getAttribute("data-cmd")));
  });
  runTerminalPreset("usage");

  /* ------------------------------------------------------------------------
     8. Download Links & One-Tap Copy (Extraction Code 12q9 & SHA-256)
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".download-trigger").forEach((link) => {
    link.addEventListener("click", () => {
      copyText(DOWNLOAD_PWD, "正在打开百度网盘 · 提取码 12q9 已自动复制");
    });
  });

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-copy");
      if (!val) return;
      const label = val === DOWNLOAD_PWD ? "网盘提取码 12q9 已复制" : "SHA-256 校验指纹已复制";
      copyText(val, label);
    });
  });
})();
