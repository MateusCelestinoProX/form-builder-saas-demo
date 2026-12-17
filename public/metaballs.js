/* ==========================================================================
   METABALLS WEBGL SHADER (ONBOARDING POPUP)
   Electric Blood Red Neon (#FF0033) - Multiplied Metaballs (35 Balls)
   ========================================================================== */

function parseHexColor(hex) {
  const c = hex.replace('#', '');
  const r = parseInt(c.substring(0, 2), 16) / 255;
  const g = parseInt(c.substring(2, 4), 16) / 255;
  const b = parseInt(c.substring(4, 6), 16) / 255;
  return [r, g, b];
}

function fract(x) { return x - Math.floor(x); }

function hash31(p) {
  let r = [p * 0.1031, p * 0.103, p * 0.0973].map(fract);
  const r_yzx = [r[1], r[2], r[0]];
  const dotVal = r[0] * (r_yzx[0] + 33.33) + r[1] * (r_yzx[1] + 33.33) + r[2] * (r_yzx[2] + 33.33);
  for (let i = 0; i < 3; i++) {
    r[i] = fract(r[i] + dotVal);
  }
  return r;
}

function hash33(v) {
  let p = [v[0] * 0.1031, v[1] * 0.103, v[2] * 0.0973].map(fract);
  const p_yxz = [p[1], p[0], p[2]];
  const dotVal = p[0] * (p_yxz[0] + 33.33) + p[1] * (p_yxz[1] + 33.33) + p[2] * (p_yxz[2] + 33.33);
  for (let i = 0; i < 3; i++) {
    p[i] = fract(p[i] + dotVal);
  }
  const p_xxy = [p[0], p[0], p[1]];
  const p_yxx = [p[1], p[0], p[0]];
  const p_zyx = [p[2], p[1], p[0]];
  const result = [];
  for (let i = 0; i < 3; i++) {
    result[i] = fract((p_xxy[i] + p_yxx[i]) * p_zyx[i]);
  }
  return result;
}

class MetaBallsPopup {
  constructor(canvasId, options = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.color = options.color || '#FF0033'; // Vermelho Sangue Elétrico
    this.cursorBallColor = options.cursorBallColor || '#FF1A3C'; // Neon Bright Red
    this.ballCount = options.ballCount || 35; // Quantidade multiplicada!
    this.speed = options.speed || 0.35;
    this.animationSize = options.animationSize || 30;
    this.cursorBallSize = options.cursorBallSize || 3.0;
    this.clumpFactor = options.clumpFactor || 1.2;

    this.gl = this.canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power'
    });
    if (!this.gl) {
      console.warn('WebGL2 não disponível para MetaBalls');
      return;
    }

    this.rafId = 0;
    this.disposed = false;
    this.lastRenderTime = 0;
    this.isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;
    this.isInViewport = true;
    this.isWindowFocused = typeof document !== 'undefined' && typeof document.hasFocus === 'function' ? document.hasFocus() : true;

    this.init();
  }

  init() {
    const gl = this.gl;

    const vsSource = `#version 300 es
      precision highp float;
      in vec2 position;
      void main() {
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const fsSource = `#version 300 es
      precision highp float;
      uniform vec3 iResolution;
      uniform float iTime;
      uniform vec3 iMouse;
      uniform vec3 iColor;
      uniform vec3 iCursorColor;
      uniform float iAnimationSize;
      uniform int iBallCount;
      uniform float iCursorBallSize;
      uniform vec3 iMetaBalls[50];
      uniform float iClumpFactor;
      uniform bool enableTransparency;
      out vec4 outColor;

      float getMetaBallValue(vec2 c, float r, vec2 p) {
        vec2 d = p - c;
        float dist2 = dot(d, d);
        return (r * r) / dist2;
      }

      void main() {
        vec2 fc = gl_FragCoord.xy;
        float scale = iAnimationSize / iResolution.y;
        vec2 coord = (fc - iResolution.xy * 0.5) * scale;
        vec2 mouseW = (iMouse.xy - iResolution.xy * 0.5) * scale;
        float m1 = 0.0;
        for (int i = 0; i < 50; i++) {
          if (i >= iBallCount) break;
          m1 += getMetaBallValue(iMetaBalls[i].xy, iMetaBalls[i].z, coord);
        }
        float m2 = getMetaBallValue(mouseW, iCursorBallSize, coord);
        float total = m1 + m2;
        float f = smoothstep(-1.0, 1.0, (total - 1.3) / min(1.0, fwidth(total)));
        vec3 cFinal = vec3(0.0);
        if (total > 0.0) {
          float alpha1 = m1 / total;
          float alpha2 = m2 / total;
          cFinal = iColor * alpha1 + iCursorColor * alpha2;
        }
        outColor = vec4(cFinal * f, f * 0.75); // Transparência suave para integrar com o card de vidro
      }
    `;

    const vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, vsSource);
    gl.compileShader(vs);

    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fs, fsSource);
    gl.compileShader(fs);

    this.program = gl.createProgram();
    gl.attachShader(this.program, vs);
    gl.attachShader(this.program, fs);
    gl.linkProgram(this.program);

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,  1, -1, -1,  1,
      -1,  1,  1, -1,  1,  1
    ]), gl.STATIC_DRAW);

    this.ballParams = [];
    const effectiveBallCount = Math.min(this.ballCount, 50);
    for (let i = 0; i < effectiveBallCount; i++) {
      const idx = i + 1;
      const h1 = hash31(idx);
      const st = h1[0] * (2 * Math.PI);
      const dtFactor = 0.1 * Math.PI + h1[1] * (0.4 * Math.PI - 0.1 * Math.PI);
      const baseScale = 5.0 + h1[1] * (10.0 - 5.0);
      const h2 = hash33(h1);
      const toggle = Math.floor(h2[0] * 2.0);
      const radiusVal = 0.6 + h2[2] * (2.2 - 0.6);
      this.ballParams.push({ st, dtFactor, baseScale, toggle, radius: radiusVal });
    }

    this.resize();
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);

    this.startTime = performance.now();
    this.mousePos = { x: 0, y: 0 };

    this.uniforms = {
      posLoc: gl.getAttribLocation(this.program, 'position'),
      iResolution: gl.getUniformLocation(this.program, 'iResolution'),
      iTime: gl.getUniformLocation(this.program, 'iTime'),
      iMouse: gl.getUniformLocation(this.program, 'iMouse'),
      iColor: gl.getUniformLocation(this.program, 'iColor'),
      iCursorColor: gl.getUniformLocation(this.program, 'iCursorColor'),
      iAnimationSize: gl.getUniformLocation(this.program, 'iAnimationSize'),
      iBallCount: gl.getUniformLocation(this.program, 'iBallCount'),
      iCursorBallSize: gl.getUniformLocation(this.program, 'iCursorBallSize'),
      iClumpFactor: gl.getUniformLocation(this.program, 'iClumpFactor'),
      enableTransparency: gl.getUniformLocation(this.program, 'enableTransparency'),
      iMetaBalls: this.ballParams.map((_, i) => gl.getUniformLocation(this.program, `iMetaBalls[${i}]`))
    };

    this.container = this.canvas.parentElement;
    if (this.container) {
      this._onMouseMove = (e) => {
        if (this.isPaused()) return;
        const rect = this.container.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        this.mousePos.x = (e.clientX - rect.left) / rect.width * this.canvas.width;
        this.mousePos.y = (1 - (e.clientY - rect.top) / rect.height) * this.canvas.height;
      };
      this.container.addEventListener('mousemove', this._onMouseMove, { passive: true });
    }

    this._onVisibility = () => {
      this.isTabVisible = !document.hidden;
      if (this.isTabVisible && this.isInViewport) this.scheduleRender();
      else this.stopRender();
    };
    this._onFocus = () => {
      this.isWindowFocused = true;
      if (this.isTabVisible && this.isInViewport) this.scheduleRender();
    };
    this._onBlur = () => {
      this.isWindowFocused = false;
    };

    document.addEventListener('visibilitychange', this._onVisibility, { passive: true });
    window.addEventListener('focus', this._onFocus, { passive: true });
    window.addEventListener('blur', this._onBlur, { passive: true });

    if (typeof IntersectionObserver !== 'undefined') {
      this._io = new IntersectionObserver((entries) => {
        const entry = entries[0];
        this.isInViewport = entry ? entry.isIntersecting || entry.intersectionRatio > 0 : true;
        if (this.isInViewport && this.isTabVisible) this.scheduleRender();
        else this.stopRender();
      }, { threshold: 0 });
      this._io.observe(this.canvas);
    }

    this.scheduleRender();
  }

  isPaused() {
    if (this.disposed || !this.isTabVisible || !this.isInViewport) return true;
    if (this.canvas && this.canvas.offsetParent === null && getComputedStyle(this.canvas).position !== 'fixed') return true;
    return false;
  }

  scheduleRender() {
    if (this.isPaused() || this.rafId !== 0) return;
    this.rafId = requestAnimationFrame((t) => this.render(t));
  }

  stopRender() {
    if (this.rafId !== 0) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  destroy() {
    this.disposed = true;
    this.stopRender();
    if (this._io) this._io.disconnect();
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibility);
    window.removeEventListener('focus', this._onFocus);
    window.removeEventListener('blur', this._onBlur);
    if (this.container && this._onMouseMove) {
      this.container.removeEventListener('mousemove', this._onMouseMove);
    }
    if (this.gl) {
      this.gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  }

  resize() {
    if (!this.canvas) return;
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rawDpr = window.devicePixelRatio || 1;
    const dpr = Math.min(1.0, rawDpr > 1.5 ? 0.5 : 0.7);
    const width = Math.max(1, Math.floor(parent.clientWidth * dpr));
    const height = Math.max(1, Math.floor(parent.clientHeight * dpr));
    this.canvas.width = width;
    this.canvas.height = height;
    this.gl.viewport(0, 0, width, height);
  }

  render(timestamp) {
    this.rafId = 0;
    if (!this.canvas || !this.gl || this.isPaused()) return;
    this.rafId = requestAnimationFrame((t) => this.render(t));

    const frameInterval = this.isWindowFocused ? 33.33 : 95;
    if (this.lastRenderTime !== 0 && timestamp - this.lastRenderTime < frameInterval) {
      return;
    }
    this.lastRenderTime = timestamp;

    const gl = this.gl;
    const elapsed = (timestamp - this.startTime) * 0.001;
    const u = this.uniforms;

    gl.useProgram(this.program);

    gl.enableVertexAttribArray(u.posLoc);
    gl.vertexAttribPointer(u.posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.uniform3f(u.iResolution, this.canvas.width, this.canvas.height, 0);
    gl.uniform1f(u.iTime, elapsed);
    gl.uniform3f(u.iMouse, this.mousePos.x, this.mousePos.y, 0);

    const [r1, g1, b1] = parseHexColor(this.color);
    const [r2, g2, b2] = parseHexColor(this.cursorBallColor);

    gl.uniform3f(u.iColor, r1, g1, b1);
    gl.uniform3f(u.iCursorColor, r2, g2, b2);
    gl.uniform1f(u.iAnimationSize, this.animationSize);
    gl.uniform1i(u.iBallCount, this.ballParams.length);
    gl.uniform1f(u.iCursorBallSize, this.cursorBallSize);
    gl.uniform1f(u.iClumpFactor, this.clumpFactor);
    gl.uniform1i(u.enableTransparency, 1);

    // Uniform array de metaballs
    for (let i = 0; i < this.ballParams.length; i++) {
      const p = this.ballParams[i];
      const dt = elapsed * this.speed * p.dtFactor;
      const th = p.st + dt;
      const x = Math.cos(th) * p.baseScale * this.clumpFactor;
      const y = Math.sin(th + dt * p.toggle) * p.baseScale * this.clumpFactor;

      gl.uniform3f(u.iMetaBalls[i], x, y, p.radius);
    }

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
}

window.MetaBallsPopup = MetaBallsPopup;
