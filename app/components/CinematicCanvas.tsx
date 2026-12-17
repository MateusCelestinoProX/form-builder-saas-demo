"use client";

import React, { useEffect, useRef, useState } from 'react';
import Beams from './Beams';
import ColorBends from './ColorBends';
import Galaxy from './Galaxy';

interface CinematicCanvasProps {
  shaderStep?: number; // 1..4 (Original Shaders), 5: Beams, 6: ColorBends, 7: Galaxy
  colorHex?: string;   // Active brand color hex
  autoCycle?: boolean; // Alterna automaticamente entre os shaders a cada 3000ms
}

// Convert Hex to RGB [0-1]
function hexToRgb(hex: string): [number, number, number] {
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const num = parseInt(c, 16) || 0;
  return [(num >> 16 & 255) / 255, (num >> 8 & 255) / 255, (num & 255) / 255];
}

// Map Hex color to Hue angle (0 - 360) for Galaxy component
function hexToHueShift(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  if (max === min) h = 0;
  else if (max === r) h = (60 * ((g - b) / (max - min)) + 360) % 360;
  else if (max === g) h = (60 * ((b - r) / (max - min)) + 120) % 360;
  else h = (60 * ((r - g) / (max - min)) + 240) % 360;
  return Math.round(h);
}

const SHADER_STEPS = [1, 2, 3, 4, 5, 6, 7];

function shuffleSteps(items: number[], avoidFirst?: number): number[] {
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

export default function CinematicCanvas({ shaderStep = 1, colorHex = '#FF0033', autoCycle = true }: CinematicCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeStep, setActiveStep] = useState<number>(shaderStep);
  const queueRef = useRef<number[]>([]);
  const queueIdxRef = useRef<number>(0);
  const prevPropStepRef = useRef<number>(shaderStep);

  useEffect(() => {
    if (prevPropStepRef.current !== shaderStep) {
      prevPropStepRef.current = shaderStep;
      setActiveStep(shaderStep);
    }
  }, [shaderStep]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as unknown as Record<string, unknown>).__FORM_BUILDER_SHADER_STEPS = SHADER_STEPS;
      (window as unknown as Record<string, unknown>).__formBuilderShaderStep = activeStep;
      (window as unknown as Record<string, unknown>).__setFormBuilderShaderStep = (step: number) => {
        if (SHADER_STEPS.includes(step)) {
          setActiveStep(step);
        }
      };
    }
  }, [activeStep]);

  useEffect(() => {
    if (!autoCycle) return;
    queueRef.current = shuffleSteps(SHADER_STEPS);
    queueIdxRef.current = 0;
    setActiveStep(queueRef.current[0]);

    const interval = setInterval(() => {
      if (document.hidden) return;
      const nextIdx = queueIdxRef.current + 1;
      if (nextIdx >= queueRef.current.length) {
        const lastStep = queueRef.current[queueRef.current.length - 1];
        queueRef.current = shuffleSteps(SHADER_STEPS, lastStep);
        queueIdxRef.current = 0;
      } else {
        queueIdxRef.current = nextIdx;
      }
      setActiveStep(queueRef.current[queueIdxRef.current]);
    }, 3000);
    return () => clearInterval(interval);
  }, [autoCycle]);

  // Native WebGL Shader Engine for Steps 1 - 4
  useEffect(() => {
    if (activeStep > 4) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    }) || canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    let animFrameId = 0;
    let time = 0;
    let lastTime = performance.now();
    let lastRenderTime = 0;
    let disposed = false;
    let isTabVisible = !document.hidden;
    let isInViewport = true;
    let isWindowFocused = typeof document.hasFocus === 'function' ? document.hasFocus() : true;

    const resize = () => {
      const rawDpr = window.devicePixelRatio || 1;
      const dpr = Math.min(1.0, rawDpr > 1.5 ? 0.5 : 0.7);
      canvas.width = Math.max(1, Math.floor((window.innerWidth || 1280) * dpr));
      canvas.height = Math.max(1, Math.floor((window.innerHeight || 720) * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    window.addEventListener('resize', resize);
    resize();

    const vsSource = `
      attribute vec2 aPosition;
      varying vec2 vUv;
      void main() {
        vUv = aPosition * 0.5 + 0.5;
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision highp float;
      uniform vec2 uResolution;
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uStep;
      varying vec2 vUv;

      void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
        float t = uTime * 0.6;

        vec3 col = vec3(0.02, 0.02, 0.04);

        if (uStep == 1.0) {
          // DarkVeil
          float w1 = sin(uv.x * 4.0 + t) * cos(uv.y * 3.5 - t * 0.9);
          float w2 = cos(uv.x * 6.0 - t * 1.4) * sin(uv.y * 5.0 + t * 1.1);
          float wave = (w1 + w2) * 0.5;
          col = mix(col, uColor, smoothstep(-0.6, 0.7, wave));
          col += uColor * pow(max(0.0, wave), 2.0) * 0.5;
        } else if (uStep == 2.0) {
          // Strands
          for (int i = 0; i < 5; i++) {
            float fi = float(i);
            float freq = (2.0 + fi * 0.6);
            float spd = 1.2 + fi * 0.5;
            float w = sin(uv.x * freq + t * spd) * 0.35;
            float d = abs(uv.y - w);
            float glow = 0.03 / (d + 0.025);
            col += uColor * (glow * glow) * 0.6;
          }
        } else if (uStep == 3.0) {
          // Balatro
          float len = length(uv);
          float angle = atan(uv.y, uv.x) + t * 0.45;
          vec2 rotUv = vec2(len * cos(angle), len * sin(angle)) * 6.0;
          for(int i = 0; i < 3; i++) {
            rotUv += sin(rotUv.yx + vec2(t * 0.5, t * 0.4));
          }
          float pattern = sin(rotUv.x + rotUv.y) * 0.5 + 0.5;
          col = mix(col, uColor, pattern * 0.7);
          col += uColor * pow(pattern, 3.0) * 0.5;
        } else {
          // LiquidEther
          vec2 q = vec2(sin(uv.x * 2.5 + t * 0.5), cos(uv.y * 2.5 + t * 0.4));
          vec2 r = vec2(sin(uv.x + 4.5 * q.x + t * 0.6), cos(uv.y + 4.5 * q.y + t * 0.5));
          float f = sin(uv.x * r.x + uv.y * r.y) * 0.5 + 0.5;
          col = mix(col, uColor, clamp(f * f * 2.2, 0.0, 1.0));
        }

        float vignette = length(uv);
        col *= smoothstep(1.4, 0.3, vignette);

        gl_FragColor = vec4(col * 1.1, 1.0);
      }
    `;

    const createShader = (type: number, source: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error('Shader compile error:', gl.getShaderInfoLog(s));
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = createShader(gl.VERTEX_SHADER, vsSource);
    const fs = createShader(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      window.removeEventListener('resize', resize);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      window.removeEventListener('resize', resize);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      window.removeEventListener('resize', resize);
      return;
    }
    gl.useProgram(program);

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,  1, -1, -1,  1,
      -1,  1,  1, -1,  1,  1
    ]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, 'uResolution');
    const timeLoc = gl.getUniformLocation(program, 'uTime');
    const colorLoc = gl.getUniformLocation(program, 'uColor');
    const stepLoc = gl.getUniformLocation(program, 'uStep');

    const isPaused = () => disposed || !isTabVisible || !isInViewport;

    const scheduleRender = () => {
      if (isPaused() || animFrameId !== 0) return;
      lastTime = performance.now();
      animFrameId = requestAnimationFrame(render);
    };

    const stopRender = () => {
      if (animFrameId !== 0) {
        cancelAnimationFrame(animFrameId);
        animFrameId = 0;
      }
    };

    const render = (timestamp: number) => {
      animFrameId = 0;
      if (isPaused()) return;
      animFrameId = requestAnimationFrame(render);

      const frameInterval = isWindowFocused ? 33.33 : 95;
      if (lastRenderTime !== 0 && timestamp - lastRenderTime < frameInterval) {
        return;
      }
      lastRenderTime = timestamp;

      const dt = Math.min(0.05, Math.max(0.001, (timestamp - lastTime) * 0.001));
      lastTime = timestamp;
      time += dt;

      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, time);
      gl.uniform1f(stepLoc, activeStep);

      const [r, g, b] = hexToRgb(colorHex);
      gl.uniform3f(colorLoc, r, g, b);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const intersectionObserver = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
          const entry = entries[0];
          isInViewport = entry ? entry.isIntersecting || entry.intersectionRatio > 0 : true;
          if (isInViewport && isTabVisible) scheduleRender();
          else stopRender();
        }, { threshold: 0 })
      : null;

    if (intersectionObserver) intersectionObserver.observe(canvas);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isInViewport) scheduleRender();
      else stopRender();
    };
    const onFocus = () => {
      isWindowFocused = true;
      if (isTabVisible && isInViewport) scheduleRender();
    };
    const onBlur = () => {
      isWindowFocused = false;
    };

    document.addEventListener('visibilitychange', onVisibilityChange, { passive: true });
    window.addEventListener('focus', onFocus, { passive: true });
    window.addEventListener('blur', onBlur, { passive: true });

    scheduleRender();

    return () => {
      disposed = true;
      stopRender();
      if (intersectionObserver) intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', resize);
      gl.deleteBuffer(posBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [activeStep, colorHex]);

  // Step 5: React Bits <Beams />
  if (activeStep === 5) {
    const BeamsComp = Beams as any;
    return (
      <div data-shader-step={activeStep} className="fixed inset-0 w-full h-full pointer-events-none z-0 opacity-85" style={{ contain: 'strict' }}>
        <BeamsComp 
          lightColor={colorHex}
          beamWidth={2.5}
          beamHeight={18}
          beamNumber={14}
          speed={2.2}
          noiseIntensity={1.5}
        />
      </div>
    );
  }

  // Step 6: React Bits <ColorBends />
  if (activeStep === 6) {
    const ColorBendsComp = ColorBends as any;
    return (
      <div data-shader-step={activeStep} className="fixed inset-0 w-full h-full pointer-events-none z-0 opacity-80" style={{ contain: 'strict' }}>
        <ColorBendsComp 
          colors={[colorHex, '#000000', colorHex]}
          rotation={45}
          speed={0.3}
          scale={1.2}
          frequency={1.5}
          warpStrength={1.2}
          intensity={1.8}
        />
      </div>
    );
  }

  // Step 7: React Bits <Galaxy />
  if (activeStep === 7) {
    const GalaxyComp = Galaxy as any;
    const hueShift = hexToHueShift(colorHex);
    return (
      <div data-shader-step={activeStep} className="fixed inset-0 w-full h-full pointer-events-none z-0 opacity-80" style={{ contain: 'strict' }}>
        <GalaxyComp 
          hueShift={hueShift}
          density={1.6}
          glowIntensity={0.9}
          saturation={1.0}
          starSpeed={0.8}
          mouseInteraction={true}
          mouseRepulsion={true}
        />
      </div>
    );
  }

  // Native WebGL shaders (Steps 1..4)
  return (
    <canvas 
      ref={canvasRef}
      data-shader-step={activeStep}
      className="fixed inset-0 w-full h-full pointer-events-none z-0 opacity-80"
      style={{ contain: 'strict' }}
    />
  );
}
