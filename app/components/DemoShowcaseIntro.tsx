"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

interface DemoShowcaseIntroProps {
  onComplete: () => void;
  accentColor?: string;
}

export default function DemoShowcaseIntro({ onComplete }: DemoShowcaseIntroProps) {
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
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
        scale: 0.98, 
        filter: 'blur(12px)',
        transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } 
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-transparent overflow-hidden font-sans"
    >
      {/* Box Exclusivamente Vidro / Pure Glassmorphism */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-md w-full p-8 rounded-3xl relative select-none text-center border"
        style={{
          background: 'rgba(255, 255, 255, 0.04)',
          backdropFilter: 'blur(36px) saturate(190%)',
          WebkitBackdropFilter: 'blur(36px) saturate(190%)',
          borderColor: 'rgba(255, 255, 255, 0.18)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.25), inset 0 -1px 0 rgba(255, 255, 255, 0.05)',
        }}
      >
        {/* Top Tag Monocromática */}
        <div className="flex justify-center mb-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/15 text-[10px] font-mono tracking-wider text-white/80 uppercase">
            <span>PORTFÓLIO · DEMO INTERATIVA</span>
          </div>
        </div>

        {/* Título Limpo */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-tight">
            Form Builder SaaS Engine
          </h1>
          <p className="text-xs text-white/60 font-light mt-1.5 leading-relaxed">
            Motor de Criação de Formulários &amp; Automações Corporativas
          </p>
        </div>

        {/* Loading Minimalista e Elegante */}
        <div className="space-y-2 mb-6 text-left">
          <div className="flex items-center justify-between text-[11px] font-mono text-white/50 px-0.5">
            <span>
              {progress < 100 ? 'Inicializando ambiente...' : 'Ambiente pronto.'}
            </span>
            <span className="text-white/80 font-medium">{progress}%</span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden relative border border-white/10 p-[1px]">
            <motion.div 
              className="h-full rounded-full transition-all duration-150 shadow-[0_0_10px_rgba(255,255,255,0.4)]"
              style={{ 
                width: `${progress}%`,
                background: 'linear-gradient(90deg, rgba(255,255,255,0.6) 0%, #ffffff 50%, rgba(255,255,255,0.9) 100%)',
              }}
            />
          </div>
        </div>

        {/* Botão de Ação em Vidro Puro */}
        <button
          onClick={onComplete}
          className="w-full py-3 px-5 rounded-2xl text-xs font-semibold text-white flex items-center justify-center gap-2 cursor-pointer transition-all border border-white/20 hover:border-white/35 active:scale-[0.98]"
          style={{
            background: 'rgba(255, 255, 255, 0.08)',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.14)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
          }}
        >
          <span>Explorar Demonstração</span>
          <ArrowRight size={14} className="text-white/80" />
        </button>
      </motion.div>
    </motion.div>
  );
}
