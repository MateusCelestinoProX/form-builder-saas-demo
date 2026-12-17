"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

interface DemoShowcaseIntroProps {
  onComplete: () => void;
  accentColor?: string;
}

export default function DemoShowcaseIntro({
  onComplete,
  accentColor = '#FF0033',
}: DemoShowcaseIntroProps) {
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return;
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setIsReady(true);
          return 100;
        }
        return prev + 2;
      });
    }, 35);

    return () => clearInterval(timer);
  }, []);

  // Transição automática suave ao concluir o carregamento
  useEffect(() => {
    if (isReady) {
      const autoTimer = setTimeout(() => {
        onComplete();
      }, 900);
      return () => clearTimeout(autoTimer);
    }
  }, [isReady, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        filter: 'blur(16px)',
        transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden font-sans"
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(18, 10, 14, 0.72) 0%, rgba(5, 5, 8, 0.88) 100%)',
        backdropFilter: 'blur(32px) saturate(160%)',
        WebkitBackdropFilter: 'blur(32px) saturate(160%)',
      }}
    >
      {/* Camada de iluminação ambiente difusa para profundidade do vidro */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[360px] rounded-full opacity-25 blur-[110px]"
          style={{
            background: `radial-gradient(circle, ${accentColor} 0%, rgba(255,255,255,0.12) 45%, transparent 75%)`,
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      {/* Card Central em Glassmorphism Refinado */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{
          opacity: 0,
          scale: 0.96,
          y: -8,
          transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
        }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-md w-full p-8 sm:p-9 rounded-3xl relative select-none text-center border overflow-hidden"
        style={{
          background:
            'linear-gradient(145deg, rgba(255, 255, 255, 0.10) 0%, rgba(255, 255, 255, 0.035) 55%, rgba(255, 255, 255, 0.065) 100%)',
          backdropFilter: 'blur(42px) saturate(200%)',
          WebkitBackdropFilter: 'blur(42px) saturate(200%)',
          borderColor: 'rgba(255, 255, 255, 0.20)',
          boxShadow:
            '0 32px 80px -12px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(255, 255, 255, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.35), inset 0 -1px 0 rgba(255, 255, 255, 0.06)',
        }}
      >
        {/* Reflexo especular diagonal sutil de vidro polido */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full opacity-25 blur-2xl"
          style={{
            background:
              'linear-gradient(135deg, rgba(255,255,255,0.45) 0%, transparent 65%)',
          }}
        />

        {/* Top Tag */}
        <div className="relative flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.07] border border-white/15 text-[10px] font-mono tracking-[0.14em] text-white/85 uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]">
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{
                backgroundColor: accentColor,
                boxShadow: `0 0 8px ${accentColor}`,
              }}
            />
            <span>PORTFÓLIO · DEMO INTERATIVA</span>
          </div>
        </div>

        {/* Título e Subtítulo */}
        <div className="relative mb-7">
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight leading-tight bg-gradient-to-b from-white via-white to-white/75 bg-clip-text text-transparent">
            Form Builder SaaS Engine
          </h1>
          <p className="text-xs sm:text-[13px] text-white/65 font-light mt-2 leading-relaxed max-w-xs mx-auto">
            Motor de Criação de Formulários &amp; Automações Corporativas
          </p>
        </div>

        {/* Loading Minimalista */}
        <div className="relative space-y-2.5 mb-7 text-left">
          <div className="flex items-center justify-between text-[11px] font-mono text-white/55 px-0.5">
            <span>
              {progress < 100 ? 'Inicializando ambiente...' : 'Ambiente pronto.'}
            </span>
            <span className="text-white/90 font-medium tabular-nums">
              {progress}%
            </span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden relative border border-white/15 p-[1px]">
            <motion.div
              className="h-full rounded-full transition-all duration-150"
              style={{
                width: `${progress}%`,
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0.65) 0%, #ffffff 60%, rgba(255,255,255,0.95) 100%)',
                boxShadow: '0 0 12px rgba(255, 255, 255, 0.45)',
              }}
            />
          </div>
        </div>

        {/* Botão de Ação em Vidro Polido */}
        <button
          onClick={onComplete}
          className="group relative w-full py-3.5 px-5 rounded-2xl text-xs font-semibold text-white flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 border border-white/25 hover:border-white/40 active:scale-[0.985]"
          style={{
            background:
              'linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.06) 100%)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow:
              '0 8px 24px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.28)',
          }}
        >
          <span>Explorar Demonstração</span>
          <ArrowRight
            size={14}
            className="text-white/85 transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </button>
      </motion.div>
    </motion.div>
  );
}
