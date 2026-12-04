/* ==========================================================================
   NCNantigravity 2.0 — WebGL GLSL Gravity Field + 3D Orbital Core Engine
   Pure zero-dependency WebGL fragment shader + 3D Fibonacci sphere projection
   ========================================================================== */

(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     A. WebGL GLSL Fragment Shader: Gravitational Iridescent Quantum Aurora
     ------------------------------------------------------------------------ */
  function initWebGLAurora() {
    const canvas = document.getElementById("webglAurora");
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance" });
    if (!gl) {
      canvas.style.display = "none";
      return;
    }

    const vertSrc = `
      attribute vec2 a_pos;
      void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
    `;

    const fragSrc = `
      precision mediump float;
      uniform vec2 u_res;
      uniform float u_time;
      uniform vec2 u_mouse;
      uniform float u_dark;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.03 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_res;
        vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
        vec2 m = (u_mouse - 0.5) * vec2(u_res.x / min(u_res.x, u_res.y), u_res.y / min(u_res.x, u_res.y));

        // Gravitational lensing warp around cursor
        vec2 diff = p - m;
        float dist = length(diff);
        float lens = exp(-dist * 2.8) * 0.24;
        vec2 warped = p - diff * lens;

        float t = u_time * 0.16;
        vec2 q = vec2(fbm(warped * 1.4 + vec2(t, -t * 0.6)), fbm(warped * 1.4 + vec2(-t * 0.7, t * 0.8)));
        float f = fbm(warped * 1.8 + q * 1.65 + vec2(t * 0.4, 0.0));

        // Google Gemini + DeepMind iridescent spectrum
        vec3 cBlue   = vec3(0.10, 0.45, 0.91);
        vec3 cIndigo = vec3(0.38, 0.36, 0.95);
        vec3 cCyan   = vec3(0.04, 0.68, 0.92);
        vec3 cGreen  = vec3(0.16, 0.76, 0.48);

        vec3 col = mix(cBlue, cIndigo, smoothstep(0.2, 0.75, q.x));
        col = mix(col, cCyan, smoothstep(0.3, 0.85, q.y));
        col = mix(col, cGreen, smoothstep(0.62, 0.95, f) * 0.45);

        // Soft cursor energy bloom
        float cursorGlow = exp(-dist * 3.6) * 0.42;
        col += vec3(0.32, 0.62, 1.0) * cursorGlow;

        float mask = smoothstep(0.18, 0.88, f) * (0.48 + 0.52 * exp(-length(p) * 0.75));
        float alpha = mix(mask * 0.20, mask * 0.36, u_dark) + cursorGlow * mix(0.14, 0.28, u_dark);

        // Subtle film grain to prevent gradient banding
        float grain = (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.015;
        gl_FragColor = vec4(col + grain, clamp(alpha, 0.0, 0.62));
      }
    `;

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }

    const vs = compile(gl.VERTEX_SHADER, vertSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");
    const uDark = gl.getUniformLocation(prog, "u_dark");

    const mouse = { x: 0.55, y: 0.62, tx: 0.55, ty: 0.62 };
    let darkMix = document.documentElement.getAttribute("data-theme") === "dark" ? 1 : 0;

    function resize() {
      const scale = Math.min(window.devicePixelRatio || 1, 1.25) * 0.72;
      canvas.width = Math.max(1, Math.floor(window.innerWidth * scale));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", (e) => {
      mouse.tx = e.clientX / Math.max(1, window.innerWidth);
      mouse.ty = 1.0 - e.clientY / Math.max(1, window.innerHeight);
    }, { passive: true });

    resize();
    const start = performance.now();

    function frame(now) {
      if (!document.hidden) {
        mouse.x += (mouse.tx - mouse.x) * 0.05;
        mouse.y += (mouse.ty - mouse.y) * 0.05;
        const targetDark = document.documentElement.getAttribute("data-theme") === "dark" ? 1 : 0;
        darkMix += (targetDark - darkMix) * 0.08;

        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, (now - start) * 0.001);
        gl.uniform2f(uMouse, mouse.x, mouse.y);
        gl.uniform1f(uDark, darkMix);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      if (!reducedMotion) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------------
     B. Interactive 3D Antigravity Gravitational Sphere (Fibonacci Lattice)
        Draggable + Mouse-reactive 3D particle sphere with constellation edges
     ------------------------------------------------------------------------ */
  function initOrbCanvas() {
    const canvas = document.getElementById("orbCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const COUNT = 110;
    const pts = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < COUNT; i++) {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      pts.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        hue: i % 3 === 0 ? "#60A5FA" : i % 3 === 1 ? "#818CF8" : "#34D399",
        size: 1.4 + (i % 4) * 0.45
      });
    }

    let width = 340, height = 340;
    let rotY = 0.4, rotX = 0.25;
    let velY = 0.006, velX = 0.0018;
    let dragging = false, lastX = 0, lastY = 0;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width || 340;
      height = rect.height || 340;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture?.(e.pointerId);
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.008;
      velX = dy * 0.008;
      rotY += velY;
      rotX += velX;
    }, { passive: true });

    window.addEventListener("pointerup", () => { dragging = false; });
    window.addEventListener("resize", resize, { passive: true });
    resize();

    function render(now) {
      if (!document.hidden) {
        if (!dragging) {
          velY += (0.0055 - velY) * 0.03;
          velX += (0.0016 - velX) * 0.03;
          rotY += velY;
          rotX += velX;
        }

        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        ctx.clearRect(0, 0, width, height);

        const cx = width * 0.5;
        const cy = height * 0.5;
        const radius = Math.min(width, height) * 0.37;
        const pulse = 1 + Math.sin(now * 0.0022) * 0.035;

        // Inner iridescent volumetric halo
        const coreGrad = ctx.createRadialGradient(cx - radius * 0.22, cy - radius * 0.22, radius * 0.08, cx, cy, radius * 1.12);
        if (isDark) {
          coreGrad.addColorStop(0, "rgba(168, 199, 250, 0.55)");
          coreGrad.addColorStop(0.42, "rgba(26, 115, 232, 0.28)");
          coreGrad.addColorStop(0.76, "rgba(99, 102, 241, 0.14)");
          coreGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        } else {
          coreGrad.addColorStop(0, "rgba(147, 197, 253, 0.65)");
          coreGrad.addColorStop(0.45, "rgba(11, 87, 208, 0.25)");
          coreGrad.addColorStop(0.78, "rgba(79, 70, 229, 0.10)");
          coreGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        }
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.12 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Orbital equatorial ring
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.sin(now * 0.0007) * 0.24 - 0.28);
        ctx.scale(1, 0.32);
        ctx.strokeStyle = isDark ? "rgba(168, 199, 250, 0.32)" : "rgba(11, 87, 208, 0.24)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 1.24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Project 3D Fibonacci points
        const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
        const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

        const projected = pts.map((p) => {
          const x1 = p.x * cosY - p.z * sinY;
          const z1 = p.z * cosY + p.x * sinY;
          const y2 = p.y * cosX - z1 * sinX;
          const z2 = z1 * cosX + p.y * sinX;
          const fov = 2.8 / (2.8 - z2);
          return {
            sx: cx + x1 * radius * pulse * fov,
            sy: cy + y2 * radius * pulse * fov,
            z: z2,
            fov,
            hue: p.hue,
            size: p.size
          };
        });

        // Draw subtle neural lattice lines between nearby front-hemisphere nodes
        ctx.lineWidth = 0.75;
        for (let i = 0; i < projected.length; i++) {
          const a = projected[i];
          if (a.z < -0.15) continue;
          for (let j = i + 1; j < projected.length; j++) {
            const b = projected[j];
            if (b.z < -0.15) continue;
            const dx = a.sx - b.sx;
            const dy = a.sy - b.sy;
            const d2 = dx * dx + dy * dy;
            if (d2 < 1850) {
              const alpha = (1 - d2 / 1850) * ((a.z + b.z + 2) * 0.16);
              ctx.strokeStyle = isDark
                ? `rgba(168, 199, 250, ${alpha.toFixed(3)})`
                : `rgba(11, 87, 208, ${(alpha * 0.85).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(a.sx, a.sy);
              ctx.lineTo(b.sx, b.sy);
              ctx.stroke();
            }
          }
        }

        // Sort back-to-front and render glowing lattice nodes
        projected.sort((a, b) => a.z - b.z);
        for (const p of projected) {
          const depthAlpha = Math.max(0.14, (p.z + 1.2) / 2.2);
          ctx.globalAlpha = depthAlpha;
          ctx.fillStyle = isDark ? p.hue : "#0B57D0";
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, p.size * p.fov * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Crisp central Antigravity 4-point Gemini Star
        const starR = radius * 0.24 * pulse;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = isDark ? "rgba(255, 255, 255, 0.94)" : "rgba(255, 255, 255, 0.96)";
        ctx.shadowColor = "rgba(66, 133, 244, 0.85)";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = (k * Math.PI) / 4;
          const r = k % 2 === 0 ? starR : starR * 0.34;
          const x = Math.cos(ang) * r;
          const y = Math.sin(ang) * r;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (!reducedMotion) requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  /* ------------------------------------------------------------------------
     C. Subtle Antigravity Particle Field Overlay (Mouse Repulsion Physics)
     ------------------------------------------------------------------------ */
  function initParticleField() {
    const canvas = document.getElementById("particleField");
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const mouse = { x: -9999, y: -9999 };
    const stars = Array.from({ length: 44 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.24,
      vy: -0.14 - Math.random() * 0.28,
      r: 1.1 + (i % 3) * 0.65,
      phase: Math.random() * Math.PI * 2
    }));

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars.forEach((s) => {
        if (s.px === undefined) { s.px = s.x * w; s.py = s.y * h; }
      });
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    window.addEventListener("pointerleave", () => { mouse.x = -9999; mouse.y = -9999; });
    resize();

    function tick(now) {
      if (!document.hidden) {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        ctx.clearRect(0, 0, w, h);

        for (const s of stars) {
          // Anti-gravity upward drift + cursor gentle repulsion
          const dx = s.px - mouse.x;
          const dy = s.py - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d < 150 && d > 0.1) {
            const force = (1 - d / 150) * 1.35;
            s.px += (dx / d) * force;
            s.py += (dy / d) * force;
          }
          s.px += s.vx;
          s.py += s.vy;

          if (s.py < -12) { s.py = h + 12; s.px = Math.random() * w; }
          if (s.px < -12) s.px = w + 12;
          if (s.px > w + 12) s.px = -12;

          const twinkle = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.002 + s.phase));
          ctx.fillStyle = isDark
            ? `rgba(168, 199, 250, ${(twinkle * 0.62).toFixed(3)})`
            : `rgba(11, 87, 208, ${(twinkle * 0.32).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.px, s.py, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener("DOMContentLoaded", () => {
    initWebGLAurora();
    initOrbCanvas();
    initParticleField();
  });
})();
