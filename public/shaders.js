/* ==========================================================================
   WEBGL SHADER ENGINE (DarkVeil, Strands, Balatro, LiquidEther)
   Official Brand Palette: Pure Obsidian Black & Electric Blood Red
   ========================================================================== */

class ShaderEngine {
  static shuffleSteps(items, avoidFirst) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (avoidFirst !== undefined && arr.length > 1 && arr[0] === avoidFirst) {
      const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
      [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
    }
    return arr;
  }

  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.gl = this.canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power'
    }) || this.canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power'
    });
    if (!this.gl) {
      console.warn('WebGL não suportado pelo navegador.');
      return;
    }

    this.steps = [1, 2, 3, 4];
    this.queue = ShaderEngine.shuffleSteps(this.steps);
    this.queueIndex = 0;
    this.currentStep = this.queue[0];
    this.targetStep = this.queue[0];
    this.transitionProgress = 1.0;
    this.time = 0;
    this.lastTime = performance.now();
    this.lastRenderTime = 0;
    this.rafId = 0;
    this.disposed = false;
    this.isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;
    this.isInViewport = true;
    this.isWindowFocused = typeof document !== 'undefined' && typeof document.hasFocus === 'function' ? document.hasFocus() : true;

    this.initShaders();
    this.resize();

    this._onResize = () => this.resize();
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

    window.addEventListener('resize', this._onResize);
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

    this.autoCycleInterval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      this.queueIndex += 1;
      if (this.queueIndex >= this.queue.length) {
        const lastStep = this.queue[this.queue.length - 1];
        this.queue = ShaderEngine.shuffleSteps(this.steps, lastStep);
        this.queueIndex = 0;
      }
      this.setStep(this.queue[this.queueIndex]);
    }, 3000);
  }

  isPaused() {
    return this.disposed || !this.isTabVisible || !this.isInViewport;
  }

  scheduleRender() {
    if (this.isPaused() || this.rafId !== 0) return;
    this.lastTime = performance.now();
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
    if (this.autoCycleInterval) clearInterval(this.autoCycleInterval);
    if (this._io) this._io.disconnect();
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibility);
    window.removeEventListener('focus', this._onFocus);
    window.removeEventListener('blur', this._onBlur);
    if (this.gl) {
      this.gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  }

  resize() {
    if (!this.canvas) return;
    const rawDpr = window.devicePixelRatio || 1;
    const dpr = Math.min(1.0, rawDpr > 1.5 ? 0.5 : 0.7);
    this.width = window.innerWidth || 1280;
    this.height = window.innerHeight || 720;
    this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  initShaders() {
    const gl = this.gl;

    const vsSource = `
      attribute vec2 aPosition;
      varying vec2 vUv;
      void main() {
        vUv = aPosition * 0.5 + 0.5;
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    // 1. DarkVeil Shader Fragment (Electric Blood Red & Obsidian Deep Wavy Veil)
    const fsDarkVeil = `
      precision highp float;
      uniform vec2 uResolution;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
        float t = uTime * 0.6;
        
        float w1 = sin(uv.x * 4.0 + t) * cos(uv.y * 3.5 - t * 0.9);
        float w2 = cos(uv.x * 6.0 - t * 1.4) * sin(uv.y * 5.0 + t * 1.1);
        float wave = (w1 + w2) * 0.5;
        
        vec3 col1 = vec3(0.04, 0.01, 0.02); // Deep Obsidian Black
        vec3 col2 = vec3(1.0, 0.0, 0.2);    // Electric Blood Red
        vec3 col3 = vec3(0.7, 0.0, 0.1);    // Deep Crimson
        
        vec3 color = mix(col1, col2, smoothstep(-0.6, 0.7, wave));
        color = mix(color, col3, smoothstep(0.1, 0.9, sin(uv.y * 3.0 + t * 1.2)));
        
        color += vec3(0.4, 0.0, 0.08) * pow(max(0.0, wave), 2.0);

        float scanline = sin(gl_FragCoord.y * 0.3) * 0.03;
        color -= scanline;
        
        float vignette = length(uv);
        color *= smoothstep(1.4, 0.4, vignette);
        
        gl_FragColor = vec4(color * 1.2, 1.0);
      }
    `;

    // 2. Strands Shader Fragment (Blood Red Woven Luminous Glowing Strands)
    const fsStrands = `
      precision highp float;
      uniform vec2 uResolution;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
        float t = uTime * 0.7;

        vec3 col = vec3(0.03, 0.01, 0.015);

        for (int i = 0; i < 6; i++) {
          float fi = float(i);
          float freq = (2.2 + fi * 0.5);
          float spd = 1.3 + fi * 0.7;
          float w = sin(uv.x * freq + t * spd) * 0.35 + cos(uv.x * freq * 1.3 - t * 0.6) * 0.25;
          float d = abs(uv.y - w);
          float glow = 0.035 / (d + 0.025);
          
          vec3 strandColor = (i == 0) ? vec3(1.0, 0.0, 0.2) : 
                            (i == 1) ? vec3(0.8, 0.0, 0.1) : 
                            (i == 2) ? vec3(1.0, 0.2, 0.0) : 
                            (i == 3) ? vec3(0.6, 0.0, 0.3) : vec3(1.0, 0.05, 0.15);
          
          col += strandColor * (glow * glow) * 0.7;
        }

        float vignette = length(uv);
        col *= smoothstep(1.4, 0.3, vignette);

        gl_FragColor = vec4(col * 1.3, 1.0);
      }
    `;

    // 3. Balatro Shader Fragment (Rotating Crimson & Sanguine Ripple)
    const fsBalatro = `
      precision highp float;
      uniform vec2 uResolution;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
        float len = length(uv);
        float angle = atan(uv.y, uv.x) + uTime * 0.45;

        vec2 rotUv = vec2(len * cos(angle), len * sin(angle)) * 7.0;

        for(int i = 0; i < 4; i++) {
          rotUv += sin(rotUv.yx + vec2(uTime * 0.5, uTime * 0.4));
        }

        float pattern = sin(rotUv.x + rotUv.y) * 0.5 + 0.5;

        vec3 c1 = vec3(0.04, 0.01, 0.02);
        vec3 c2 = vec3(1.0, 0.0, 0.2);   // Blood Red
        vec3 c3 = vec3(0.6, 0.0, 0.05);  // Deep Carmine
        vec3 c4 = vec3(1.0, 0.25, 0.1);  // Fiery Vermillion

        vec3 finalCol = mix(c1, c2, pattern * 0.65);
        finalCol = mix(finalCol, c3, (1.0 - pattern) * 0.55);
        finalCol += c4 * pow(pattern, 3.0) * 0.45;

        float vignette = length(uv);
        finalCol *= smoothstep(1.3, 0.3, vignette);

        gl_FragColor = vec4(finalCol * 1.25, 1.0);
      }
    `;

    // 4. LiquidEther Shader Fragment (Electric Liquid Blood Fluid)
    const fsLiquidEther = `
      precision highp float;
      uniform vec2 uResolution;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
        float t = uTime * 0.8;

        vec2 q = vec2(0.0);
        q.x = sin(uv.x * 2.5 + t * 0.5);
        q.y = cos(uv.y * 2.5 + t * 0.4);

        vec2 r = vec2(0.0);
        r.x = sin(uv.x + 4.5 * q.x + t * 0.6);
        r.y = cos(uv.y + 4.5 * q.y + t * 0.5);

        float f = sin(uv.x * r.x + uv.y * r.y) * 0.5 + 0.5;

        vec3 c1 = vec3(0.03, 0.01, 0.02);
        vec3 c2 = vec3(1.0, 0.0, 0.2);   // Electric Blood Red
        vec3 c3 = vec3(0.7, 0.0, 0.15);  // Carmine Ether

        vec3 col = mix(c1, c2, clamp(f * f * 2.5, 0.0, 1.0));
        col = mix(col, c3, clamp(length(q), 0.0, 1.0) * 0.6);

        col += vec3(0.5, 0.0, 0.1) * pow(f, 2.0);

        float vignette = length(uv);
        col *= smoothstep(1.3, 0.3, vignette);

        gl_FragColor = vec4(col * 1.3, 1.0);
      }
    `;

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,  1, -1, -1,  1,
      -1,  1,  1, -1,  1,  1
    ]), gl.STATIC_DRAW);

    this.programs = {
      1: this.createProgram(vsSource, fsDarkVeil),
      2: this.createProgram(vsSource, fsStrands),
      3: this.createProgram(vsSource, fsBalatro),
      4: this.createProgram(vsSource, fsLiquidEther)
    };
  }

  createProgram(vsSource, fsSource) {
    const gl = this.gl;
    const vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, vsSource);
    gl.compileShader(vs);

    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fs, fsSource);
    gl.compileShader(fs);

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    return program;
  }

  setStep(step) {
    if (step !== this.targetStep) {
      this.currentStep = this.targetStep;
      this.targetStep = step;
      this.transitionProgress = 0.0;
    }
  }

  render(timestamp) {
    this.rafId = 0;
    if (this.isPaused()) return;
    this.rafId = requestAnimationFrame((t) => this.render(t));

    const frameInterval = this.isWindowFocused ? 33.33 : 95;
    if (this.lastRenderTime !== 0 && timestamp - this.lastRenderTime < frameInterval) {
      return;
    }
    this.lastRenderTime = timestamp;

    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) * 0.001));
    this.lastTime = now;
    this.time += dt;

    if (this.transitionProgress < 1.0) {
      this.transitionProgress = Math.min(1.0, this.transitionProgress + dt * 1.5);
    }

    const gl = this.gl;
    gl.clear(gl.COLOR_BUFFER_BIT);

    const program = this.programs[this.targetStep];
    if (program) {
      gl.useProgram(program);

      const posLoc = gl.getAttribLocation(program, 'aPosition');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      const resLoc = gl.getUniformLocation(program, 'uResolution');
      gl.uniform2f(resLoc, this.canvas.width, this.canvas.height);

      const timeLoc = gl.getUniformLocation(program, 'uTime');
      gl.uniform1f(timeLoc, this.time);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
  }
}

window.ShaderEngine = ShaderEngine;
