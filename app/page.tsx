"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Sparkles, Layers, FileText, ArrowRight, Palette, 
  Trash2, Edit3, CheckCircle, Shield, User, Lock, X, KeyRound,
  RotateCcw, Play, Check
} from 'lucide-react';
import { SavedForm } from './builder/page';
import { INITIAL_MOCK_FORMS } from './data/mockForms';
import CinematicCanvas from './components/CinematicCanvas';
import DemoShowcaseIntro from './components/DemoShowcaseIntro';
import DemoControlDock from './components/DemoControlDock';

// Flag em memória de módulo: garante que a intro só apareça no carregamento inicial / F5,
// nunca ao retornar de outra rota (ex: /builder -> /) na mesma sessão de página.
let hasShownIntroInSession = false;

export default function Home() {
  const router = useRouter();
  const [showIntro, setShowIntro] = useState(() => !hasShownIntroInSession);
  const [userRole, setUserRole] = useState<'admin' | 'visitor'>('visitor');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [forms, setForms] = useState<SavedForm[]>([]);
  const [loaded, setLoaded] = useState(false);
  
  // Auth Modal State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (showIntro) {
      hasShownIntroInSession = true;
    }
  }, [showIntro]);

  const handleIntroComplete = useCallback(() => {
    hasShownIntroInSession = true;
    setShowIntro(false);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Load User Auth & Forms with Pre-seeded Enterprise Mock Data
  useEffect(() => {
    try {
      const isAuth = localStorage.getItem('mcp_admin_auth') === 'true';
      setIsAdminAuthenticated(isAuth);
      
      const storedRole = localStorage.getItem('mcp_user_role') as 'admin' | 'visitor' | null;
      if (isAuth && storedRole === 'admin') {
        setUserRole('admin');
      } else {
        setUserRole('visitor');
      }

      const storedForms = localStorage.getItem('mcp_saas_forms');
      if (storedForms && JSON.parse(storedForms).length > 0) {
        setForms(JSON.parse(storedForms));
      } else {
        // Automatically pre-populate rich mock forms for initial portfolio experience
        setForms(INITIAL_MOCK_FORMS);
        localStorage.setItem('mcp_saas_forms', JSON.stringify(INITIAL_MOCK_FORMS));
      }
    } catch (e) {
      console.error('Error loading data on dashboard:', e);
      setForms(INITIAL_MOCK_FORMS);
    } finally {
      setLoaded(true);
    }
  }, []);

  // Server-Side Password Verification with Crypto Timing-Safe Check
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setPasswordError('');
    try {
      const res = await fetch('/api/auth/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('mcp_admin_auth', 'true');
        localStorage.setItem('mcp_user_role', 'admin');
        setIsAdminAuthenticated(true);
        setUserRole('admin');
        setShowAuthModal(false);
        setPasswordError('');
        setAdminPassword('');
        showToast('🔓 Acesso Administrador liberado com sucesso!');
      } else {
        setPasswordError(data.error || 'Senha incorreta. Dica demo: use "demo2026".');
      }
    } catch (err) {
      setPasswordError('Erro de conexão ao verificar credenciais.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  // Instant demo unlock for portfolio reviewers
  const handleInstantDemoAdmin = () => {
    localStorage.setItem('mcp_admin_auth', 'true');
    localStorage.setItem('mcp_user_role', 'admin');
    setIsAdminAuthenticated(true);
    setUserRole('admin');
    setShowAuthModal(false);
    showToast('✨ Modo Admin desbloqueado instantaneamente para demonstração!');
  };

  const switchRole = (newRole: 'admin' | 'visitor') => {
    if (newRole === 'admin') {
      if (isAdminAuthenticated) {
        setUserRole('admin');
        localStorage.setItem('mcp_user_role', 'admin');
        showToast('Perfil alterado para Administrador');
      } else {
        setShowAuthModal(true);
      }
    } else {
      setUserRole('visitor');
      localStorage.setItem('mcp_user_role', 'visitor');
      showToast('Perfil alterado para Visitante (Modo Leitura)');
    }
  };

  const resetMockData = () => {
    setForms(INITIAL_MOCK_FORMS);
    localStorage.setItem('mcp_saas_forms', JSON.stringify(INITIAL_MOCK_FORMS));
    showToast('🔄 3 Formulários Mock Corporativos restaurados!');
  };

  const deleteForm = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (userRole !== 'admin') {
      setShowAuthModal(true);
      return;
    }
    const updated = forms.filter(f => f.id !== id);
    setForms(updated);
    localStorage.setItem('mcp_saas_forms', JSON.stringify(updated));
    showToast('🗑️ Formulário removido.');
  };

  const createFormOnDashboard = () => {
    const newFormId = `form_${Date.now()}`;
    router.push(`/builder?id=${newFormId}`);
  };

  const visibleForms = userRole === 'admin' ? forms : forms.slice(0, 1);

  return (
    <div className="min-h-screen bg-[#030305] text-slate-100 flex flex-col font-sans selection:bg-[var(--accent-color)] selection:text-white relative overflow-x-hidden">
      
      {/* Background WebGL Shader Canvas for Ultra Luxury Depth */}
      <div className="fixed inset-0 pointer-events-none opacity-40 z-0">
        <CinematicCanvas shaderStep={1} colorHex="#FF0033" />
      </div>

      {/* TELA BASE & ANIMAÇÃO SUAVE DE ENTRADA (SHOWCASE INTRO) */}
      <AnimatePresence mode="wait">
        {showIntro && (
          <DemoShowcaseIntro 
            onComplete={handleIntroComplete} 
            accentColor="#FF0033" 
          />
        )}
      </AnimatePresence>

      {/* Floating Demo Control Dock */}
      <DemoControlDock
        userRole={userRole}
        onSwitchRole={switchRole}
        onResetMockData={resetMockData}
        accentColor="#FF0033"
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed top-20 right-6 z-50 ultra-glass-card px-4 py-2.5 rounded-xl border border-[var(--accent-color)] text-xs font-bold text-white shadow-2xl flex items-center gap-2"
          >
            <Sparkles size={14} className="text-[var(--accent-color)]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECURE ADMIN AUTHENTICATION MODAL */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-2xl">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="ultra-glass-frame p-8 rounded-3xl max-w-md w-full space-y-6 shadow-2xl relative border-[var(--accent-color)]"
            >
              <button 
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-xl hover:bg-white/10"
              >
                <X size={18} />
              </button>

              <div className="w-14 h-14 rounded-2xl bg-[var(--accent-subtle)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent-color)] mx-auto shadow-lg shadow-[var(--accent-glow)]">
                <KeyRound size={28} />
              </div>

              <div className="text-center space-y-2">
                <span className="accent-badge px-3 py-1 rounded-full text-[10px] font-extrabold tracking-widest uppercase">
                  Autenticação do Administrador
                </span>
                <h3 className="text-xl font-bold text-white">Acesso Restrito Admin</h3>
                <p className="text-xs text-slate-300">
                  Desbloqueie privilégios totais de gerenciamento de formulários, Notion e Resend.
                </p>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-[11px] text-amber-300 flex items-center justify-between">
                  <span>💡 Senha de demonstração: <strong className="font-mono text-white">demo2026</strong></span>
                  <button
                    type="button"
                    onClick={() => setAdminPassword('demo2026')}
                    className="text-[10px] bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 px-2 py-0.5 rounded font-bold"
                  >
                    Preencher
                  </button>
                </div>
              </div>

              {/* Password Form */}
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">Senha do Administrador</label>
                  <div className="relative">
                    <input 
                      type="password" 
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Digite 'demo2026' ou sua senha..."
                      className="w-full ultra-glass-input p-3.5 rounded-xl text-xs font-mono pr-10"
                      autoFocus
                    />
                    <Lock size={14} className="absolute right-3.5 top-3.5 text-slate-400" />
                  </div>
                  {passwordError && <span className="text-[11px] text-red-400 mt-1 block font-semibold">{passwordError}</span>}
                </div>

                <div className="space-y-2">
                  <button 
                    type="submit"
                    disabled={isAuthenticating}
                    className="accent-btn w-full py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <Shield size={14} /> {isAuthenticating ? 'Autenticando...' : 'Desbloquear Acesso Admin'}
                  </button>

                  <button
                    type="button"
                    onClick={handleInstantDemoAdmin}
                    className="w-full py-2.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Sparkles size={13} className="text-emerald-400" /> Acesso Rápido 1-Clique (Demo Evaluator)
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Top Header - Animated In */}
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="h-16 border-b border-white/10 bg-[#0A0A10]/85 backdrop-blur-md px-6 md:px-12 flex items-center justify-between sticky top-0 z-40"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[var(--accent-color)] flex items-center justify-center font-bold text-white shadow-lg shadow-[var(--accent-glow)]">
            M
          </div>
          <div className="flex flex-col">
            <span className="text-xs md:text-sm font-extrabold tracking-wider text-white uppercase">
              MATEUS CELESTINO PRO
            </span>
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">
              Software Showcase Demo
            </span>
          </div>
        </div>

        {/* DOUBLE USER ROLE SWITCHER */}
        <div className="flex items-center gap-4">
          <div className="bg-black/60 p-1 rounded-2xl border border-white/15 text-xs font-semibold flex items-center backdrop-blur-md">
            <button 
              onClick={() => switchRole('admin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${userRole === 'admin' ? 'bg-[var(--accent-color)] text-white shadow-lg shadow-[var(--accent-glow)]' : 'text-slate-400 hover:text-white'}`}
            >
              <Shield size={13} /> Admin {userRole !== 'admin' && <Lock size={11} className="ml-1 opacity-70" />}
            </button>
            <button 
              onClick={() => switchRole('visitor')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${userRole === 'visitor' ? 'bg-amber-500/30 text-amber-300 border border-amber-500/40 shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              <User size={13} /> Visitante
            </button>
          </div>

          <button 
            onClick={createFormOnDashboard}
            className="accent-btn px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Plus size={14} /> Novo Formulário
          </button>
        </div>
      </motion.header>

      {/* Main Content Area with Choreographed Animation */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-6 md:p-12 space-y-10 relative z-10">
        
        {/* Welcome Banner */}
        <motion.div 
          initial={{ scale: 0.96, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="ultra-glass-card p-8 md:p-12 rounded-3xl relative overflow-hidden space-y-4 border-white/15 shadow-2xl"
        >
          <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--accent-color)] opacity-15 blur-[120px] pointer-events-none" />
          
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="accent-badge px-3 py-1 rounded-full text-xs font-extrabold tracking-wider uppercase inline-flex items-center gap-2">
              <Sparkles size={12} /> Instância de Demonstração de Software
            </span>

            <span className={`text-xs font-bold px-3 py-1 rounded-full border ${userRole === 'admin' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border-amber-500/30'}`}>
              Perfil Ativo: {userRole === 'admin' ? '👑 Administrator Autenticado' : '👤 Visitante (Modo Interativo)'}
            </span>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold text-white leading-tight">
            Olá, <span className="text-[var(--accent-color)]">{userRole === 'admin' ? 'Mateus Celestino Pro' : 'Visitante & Recrutador'}</span>
          </h1>

          <p className="text-sm md:text-base text-slate-300 max-w-2xl leading-relaxed">
            {userRole === 'admin' 
              ? 'Sua sessão como Administrador está totalmente desbloqueada. Você tem controle total de edição, seleção de paletas dinâmicas, gerenciamento de etapas e simulação de automações.' 
              : 'Você está no modo de demonstração. Navegue livremente pelas etapas dos formulários, explore os efeitos visuais WebGL Liquid Glass e alterne para o perfil Admin com 1 clique para testar o construtor completo.'}
          </p>

          <div className="pt-4 flex flex-wrap gap-4">
            <button 
              onClick={createFormOnDashboard}
              className="accent-btn px-6 py-3 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus size={16} /> Abrir Form Builder
            </button>

            {userRole !== 'admin' ? (
              <button 
                onClick={() => setShowAuthModal(true)}
                className="px-5 py-3 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 text-white inline-flex items-center gap-2 cursor-pointer transition-all"
              >
                <KeyRound size={14} className="text-[var(--accent-color)]" /> Desbloquear Modo Admin (Demo)
              </button>
            ) : (
              <button 
                onClick={resetMockData}
                className="px-5 py-3 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 text-white inline-flex items-center gap-2 cursor-pointer transition-all"
              >
                <RotateCcw size={14} className="text-indigo-400" /> Recarregar Dados Mock
              </button>
            )}
          </div>
        </motion.div>

        {/* Saved Forms Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Layers size={18} className="text-[var(--accent-color)]" />
              {userRole === 'admin' 
                ? `Formulários no Ambiente Admin (${forms.length})` 
                : 'Formulários Mock de Demonstração (Prontos para Testar)'}
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              {userRole === 'admin' ? 'Privilégios de Criação & Edição' : 'Visualização Interativa Ativa'}
            </span>
          </div>

          {/* Forms Grid with Staggered Motion */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {loaded && visibleForms.map((f, idx) => (
              <motion.div 
                key={f.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 * idx }}
                onClick={() => router.push(`/builder?id=${f.id}`)}
                className="ultra-glass-card p-6 rounded-2xl border-white/15 hover:border-[var(--accent-color)] transition-all group relative space-y-4 shadow-xl cursor-pointer hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-3 h-3 rounded-full shadow-md" 
                      style={{ backgroundColor: f.accentColor || '#FF0033' }}
                    />
                    <span className="accent-badge px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase">
                      {f.headerName || 'MATEUS CELESTINO PRO'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 font-semibold">
                      {f.pages?.length || 1} Págs • {f.questions?.length || 0} Pergs
                    </span>
                    {userRole === 'admin' && (
                      <button 
                        onClick={(e) => deleteForm(f.id, e)}
                        className="p-1 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                        title="Excluir formulário"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white group-hover:text-[var(--accent-color)] transition-colors">
                    {f.formTitle || 'Formulário Sem Título'}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2">
                    Atualizado em: {new Date(f.updatedAt).toLocaleDateString('pt-BR')} às {new Date(f.updatedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-white/10 text-xs">
                  <span className="text-emerald-400 font-medium flex items-center gap-1">
                    <CheckCircle size={12} /> {userRole === 'admin' ? 'Salvo no Admin' : 'Disponível para Preview'}
                  </span>
                  <span className="text-[var(--accent-color)] font-bold flex items-center gap-1 group-hover:underline">
                    Abrir no Builder <ArrowRight size={12} />
                  </span>
                </div>
              </motion.div>
            ))}

            {/* If in Visitor mode, also show remaining forms as previewable cards */}
            {userRole === 'visitor' && forms.slice(1).map((f, idx) => (
              <motion.div 
                key={f.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 * (idx + 1) }}
                onClick={() => router.push(`/builder?id=${f.id}`)}
                className="ultra-glass-card p-6 rounded-2xl border-white/10 hover:border-amber-400/50 transition-all group relative space-y-4 shadow-xl cursor-pointer hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-3 h-3 rounded-full shadow-md" 
                      style={{ backgroundColor: f.accentColor || '#0066FF' }}
                    />
                    <span className="bg-white/10 text-slate-300 border border-white/15 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase">
                      {f.headerName}
                    </span>
                  </div>
                  
                  <span className="text-[11px] text-amber-300 font-semibold">
                    {f.pages?.length || 1} Págs • {f.questions?.length || 0} Pergs
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors">
                    {f.formTitle}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2">
                    Template demonstrativo interativo com suporte total a Shaders e Multi-Etapas.
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-white/10 text-xs">
                  <span className="text-amber-400 font-medium flex items-center gap-1">
                    <User size={12} /> Modo Demonstração
                  </span>
                  <span className="text-amber-300 font-bold flex items-center gap-1 group-hover:underline">
                    Testar Experiência <ArrowRight size={12} />
                  </span>
                </div>
              </motion.div>
            ))}

            {/* Create New Form Card */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              onClick={createFormOnDashboard}
              className="ultra-glass-card p-6 rounded-2xl border-dashed border-white/20 hover:border-[var(--accent-color)] transition-all flex flex-col items-center justify-center text-center space-y-3 group cursor-pointer min-h-[160px]"
            >
              <div className="w-12 h-12 rounded-2xl bg-white/5 group-hover:bg-[var(--accent-subtle)] group-hover:text-[var(--accent-color)] text-slate-300 flex items-center justify-center transition-all">
                <Plus size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white group-hover:text-[var(--accent-color)] transition-colors">
                  {userRole === 'admin' ? 'Criar Novo Formulário Admin' : 'Criar Novo Formulário no Builder'}
                </h3>
                <p className="text-xs text-slate-400">Abra o editor completo com suporte a 7 tipos de Shaders WebGL</p>
              </div>
            </motion.div>

          </div>
        </motion.div>

      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-500 relative z-10">
        © 2026 MATEUS CELESTINO PRO • SOFTWARE PORTFOLIO DEMO INSTANCE.
      </footer>
    </div>
  );
}
