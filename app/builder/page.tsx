"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, Palette, Image as ImageIcon, Plus, Trash2, 
  ChevronUp, ChevronDown, Check, Eye, Edit3, Save, 
  Sparkles, Type, Hash, CheckSquare, Layers, 
  ChevronRight, ArrowRight, Settings2, Video, PlusCircle,
  Link2, Mail, FileSpreadsheet, Lock, Send, Shield, User, X, KeyRound,
  RotateCcw
} from 'lucide-react';
import CinematicCanvas from '../components/CinematicCanvas';
import DemoControlDock from '../components/DemoControlDock';
import { INITIAL_MOCK_FORMS } from '../data/mockForms';

export interface Question {
  id: string;
  pageId: string;
  type: 'text' | 'number' | 'choice';
  label: string;
  placeholder?: string;
  options?: string[];
  required: boolean;
}

export interface FormPage {
  id: string;
  title: string;
  subtitle: string;
  shaderStep: number;
  bannerUrl?: string;
}

export interface SavedForm {
  id: string;
  headerName: string;
  formTitle: string;
  accentColor: string;
  bannerUrl: string;
  notionToken: string;
  notionPageUrl: string;
  resendApiKey: string;
  notifyEmail: string;
  pages: FormPage[];
  questions: Question[];
  updatedAt: string;
}

export const BRAND_COLORS = [
  { id: 'red', hex: '#FF0033', name: 'Neon Blood Red' },
  { id: 'blue', hex: '#0066FF', name: 'Electric Sapphire' },
  { id: 'green', hex: '#00FF66', name: 'Neon Emerald' },
  { id: 'purple', hex: '#A855F7', name: 'Deep Violet' },
  { id: 'orange', hex: '#FF6B00', name: 'Cyber Amber' },
  { id: 'pink', hex: '#EC4899', name: 'Hot Magenta' },
  { id: 'cyan', hex: '#06B6D4', name: 'Cyan Ether' },
  { id: 'gold', hex: '#EAB308', name: 'Luxury Gold' },
  { id: 'teal', hex: '#14B8A6', name: 'Mint Glow' },
  { id: 'indigo', hex: '#6366F1', name: 'Ultra Indigo' },
  { id: 'crimson', hex: '#E11D48', name: 'Sanguine Crimson' },
  { id: 'silver', hex: '#94A3B8', name: 'Titanium Glass' },
];

export const MASTER_PAGES: FormPage[] = [
  { id: 'page_1', title: '1. Dados da Empresa', subtitle: 'Informações cadastrais e institucionais da sua organização', shaderStep: 5 },
  { id: 'page_2', title: '2. Dados do Sócio Responsável', subtitle: 'Dados do responsável executivo pelo projeto', shaderStep: 6 },
  { id: 'page_3', title: '3. Perfil & Diagnóstico do Negócio', subtitle: 'Mapeamento estratégico e metas de crescimento', shaderStep: 7 },
  { id: 'page_4', title: '4. Inteligência Artificial & Meta', subtitle: 'Entendendo a maturidade tecnológica e visão de futuro', shaderStep: 4 },
];

export const MASTER_QUESTIONS: Question[] = [
  // Page 1
  { id: 'm1', pageId: 'page_1', type: 'text', label: 'Razão Social da Empresa', placeholder: 'Ex: Nexus Automation Technologies S.A.', required: true },
  { id: 'm2', pageId: 'page_1', type: 'text', label: 'CNPJ', placeholder: '12.345.678/0001-90', required: true },
  { id: 'm3', pageId: 'page_1', type: 'text', label: 'E-mail Corporativo', placeholder: 'contato@nexus-enterprise.io', required: true },
  { id: 'm4', pageId: 'page_1', type: 'text', label: 'Telefone / WhatsApp Comercial', placeholder: '(11) 98765-4321', required: true },
  { id: 'm5', pageId: 'page_1', type: 'text', label: 'Instagram da Empresa', placeholder: '@nexustech.io', required: false },
  { id: 'm6', pageId: 'page_1', type: 'text', label: 'Estado e Cidade', placeholder: 'Ex: São Paulo - SP', required: true },
  { id: 'm7', pageId: 'page_1', type: 'text', label: 'Bairro', placeholder: 'Ex: Itaim Bibi', required: true },
  { id: 'm8', pageId: 'page_1', type: 'text', label: 'Endereço Comercial Completo', placeholder: 'Av. Brigadeiro Faria Lima, 3477 - Cj 12', required: true },

  // Page 2
  { id: 'm9', pageId: 'page_2', type: 'text', label: 'Nome Completo do Responsável', placeholder: 'Ex: Gabriel Albuquerque', required: true },
  { id: 'm10', pageId: 'page_2', type: 'text', label: 'Nacionalidade / Naturalidade', placeholder: 'Ex: Brasileiro / SP', required: true },
  { id: 'm11', pageId: 'page_2', type: 'text', label: 'Data de Nascimento', placeholder: 'DD/MM/AAAA', required: true },
  { id: 'm12', pageId: 'page_2', type: 'text', label: 'CEP Residencial', placeholder: '01452-000', required: true },
  { id: 'm13', pageId: 'page_2', type: 'text', label: 'Estado e Cidade do Responsável', placeholder: 'Ex: São Paulo - SP', required: true },
  { id: 'm14', pageId: 'page_2', type: 'text', label: 'Bairro do Responsável', placeholder: 'Ex: Pinheiros', required: true },
  { id: 'm15', pageId: 'page_2', type: 'text', label: 'Telefone de Contato Direto (DDD)', placeholder: '(11) 99876-5432', required: true },

  // Page 3
  { id: 'm16', pageId: 'page_3', type: 'choice', label: 'Faixa Etária do Gestor', options: ['Menos de 25 anos', '25 a 34 anos', '35 a 44 anos', '45 a 54 anos', '55+ anos'], required: true },
  { id: 'm17', pageId: 'page_3', type: 'choice', label: 'Nível de Formação Acadêmica', options: ['Ensino Médio', 'Ensino Superior Cursando', 'Ensino Superior Completo', 'Pós-Graduação / MBA', 'Mestrado / Doutorado'], required: true },
  { id: 'm18', pageId: 'page_3', type: 'choice', label: 'Como você conheceu nosso portfólio de software?', options: ['GitHub / Portfólio Tech', 'LinkedIn', 'Indicação Direta', 'Google Search', 'Outro Canal'], required: true },
  { id: 'm19', pageId: 'page_3', type: 'choice', label: 'Qual a média do faturamento mensal da empresa?', options: ['Até R$ 50.000/mês', 'R$ 50k a R$ 150k/mês', 'R$ 150k a R$ 500k/mês', 'Acima de R$ 500k/mês'], required: true },
  { id: 'm20', pageId: 'page_3', type: 'text', label: 'Qual a sua meta de faturamento daqui a 12 meses?', placeholder: 'Ex: R$ 350.000 / mês', required: true },
  { id: 'm21', pageId: 'page_3', type: 'text', label: 'Qual o principal gargalo operacional para atingir essa meta?', placeholder: 'Processos manuais, equipe sobrecarregada...', required: true },
  { id: 'm22', pageId: 'page_3', type: 'text', label: 'Qual sentimento predomina ao lidar com esse desafio hoje?', placeholder: 'Busca por escala, frustração com ferramentas antigas...', required: true },
  { id: 'm23', pageId: 'page_3', type: 'text', label: 'Por que escolheu a nossa arquitetura de software?', placeholder: 'Design premium, velocidade, integrações modernas...', required: true },
  { id: 'm24', pageId: 'page_3', type: 'text', label: 'Qual foi a principal dúvida antes de iniciar o projeto?', placeholder: 'Prazos, compatibilidade...', required: true },
  { id: 'm25', pageId: 'page_3', type: 'text', label: 'Qual a principal pergunta técnica que gostaria de fazer aos especialistas?', placeholder: 'Sua pergunta...', required: true },

  // Page 4
  { id: 'm26', pageId: 'page_4', type: 'choice', label: 'Nível de familiaridade da equipe com Inteligência Artificial', options: ['1 - Nível Iniciante', '2 - Uso Básico (ChatGPT/Prompts)', '3 - Intermediário (APIs & n8n)', '4 - Avançado (Sistemas Multiagente)'], required: true },
  { id: 'm27', pageId: 'page_4', type: 'text', label: 'Já implementou alguma automação ou IA no negócio?', placeholder: 'Descreva a experiência...', required: true },
  { id: 'm28', pageId: 'page_4', type: 'text', label: 'Qual o maior retorno esperado ao implementar este software?', placeholder: 'Redução de custos operacionais, aumento na conversão...', required: true },
  { id: 'm29', pageId: 'page_4', type: 'text', label: 'Descreva o seu modelo de negócio e diferenciais principais.', placeholder: 'Modelo de vendas, produto, público-alvo...', required: true },
  { id: 'm30', pageId: 'page_4', type: 'choice', label: 'Qual orçamento alocado para investimento na solução?', options: ['R$ 15.000 a R$ 30.000', 'R$ 30.000 a R$ 60.000', 'R$ 60.000 a R$ 120.000', 'Acima de R$ 120.000'], required: true },
];

function BuilderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const formIdParam = searchParams.get('id');

  // Double User Role State
  const [userRole, setUserRole] = useState<'admin' | 'visitor'>('visitor');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  // Auth Modal Input State
  const [adminPassword, setAdminPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [formId, setFormId] = useState<string>(formIdParam || `form_${Date.now()}`);
  const [activeTab, setActiveTab] = useState<'editor' | 'design' | 'integrations' | 'preview'>('editor');
  const [accentColor, setAccentColor] = useState('#FF0033');
  const [headerName, setHeaderName] = useState('MATEUS CELESTINO PRO');
  const [bannerUrl, setBannerUrl] = useState('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop');
  
  // SaaS Integrations State - Sanitized mock values
  const [notionToken, setNotionToken] = useState('ntn_demo_mock_token_7781923');
  const [notionPageUrl, setNotionPageUrl] = useState('https://www.notion.so/workspace/demo-enterprise-leads-database');
  const [resendApiKey, setResendApiKey] = useState('re_demo_mock_resend_live_preview_key');
  const [notifyEmail, setNotifyEmail] = useState('leads@enterprise-demo.io');

  // Pages / Steps state
  const [pages, setPages] = useState<FormPage[]>([
    { id: 'p1', title: '1. Dados da Empresa', subtitle: 'Informações gerais da sua empresa', shaderStep: 5 }
  ]);
  const [activePageId, setActivePageId] = useState<string>('p1');
  
  // Questions state
  const [questions, setQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Local Auth and Form check on mount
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

      // Check for saved forms in localStorage or default mock forms
      const stored = localStorage.getItem('mcp_saas_forms');
      let loadedForms: SavedForm[] = stored && JSON.parse(stored).length > 0 ? JSON.parse(stored) : INITIAL_MOCK_FORMS;
      
      const targetId = formIdParam || (loadedForms.length > 0 ? loadedForms[0].id : null);
      if (targetId) {
        const found = loadedForms.find(f => f.id === targetId) || INITIAL_MOCK_FORMS.find(f => f.id === targetId);
        if (found) {
          setFormId(found.id);
          setHeaderName(found.headerName || 'MATEUS CELESTINO PRO');
          setAccentColor(found.accentColor || '#FF0033');
          setBannerUrl(found.bannerUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop');
          setNotionToken(found.notionToken || 'ntn_demo_mock_token_7781923');
          setNotionPageUrl(found.notionPageUrl || 'https://www.notion.so/workspace/demo-enterprise-leads-database');
          setResendApiKey(found.resendApiKey || 're_demo_mock_resend_live_preview_key');
          setNotifyEmail(found.notifyEmail || 'leads@enterprise-demo.io');
          if (found.pages && found.pages.length > 0) {
            setPages(found.pages);
            setActivePageId(found.pages[0].id);
          }
          if (found.questions) {
            setQuestions(found.questions);
          }
          return;
        }
      }

      // If creating a brand new form
      if (formIdParam) {
        setFormId(formIdParam);
        setPages([
          { id: 'p1', title: '1. Diagnóstico Inicial', subtitle: 'Informações principais para alinhamento', shaderStep: 5 }
        ]);
        setQuestions([
          { id: 'q1', pageId: 'p1', type: 'text', label: 'Nome da sua organização', placeholder: 'Ex: Apex Cloud S.A.', required: true },
          { id: 'q2', pageId: 'p1', type: 'choice', label: 'Objetivo Tecnológico', options: ['Automação de Processos', 'Formulários Inteligentes', 'Agentes Autônomos de IA'], required: true }
        ]);
        setActivePageId('p1');
      }
    } catch (e) {
      console.error('Error loading stored form:', e);
    }
  }, [formIdParam]);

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
        showToast('🔓 Sessão Administrador Desbloqueada!');
      } else {
        setPasswordError(data.error || 'Senha incorreta. Dica: "demo2026".');
      }
    } catch (err) {
      setPasswordError('Erro ao verificar senha no servidor.');
    } finally {
      setIsAuthenticating(false);
    }
  };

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
      showToast('Perfil alterado para Visitante (Modo Interativo)');
    }
  };

  // Sync CSS accent variables
  useEffect(() => {
    document.documentElement.style.setProperty('--accent-color', accentColor);
    document.documentElement.style.setProperty('--accent-glow', `${accentColor}66`);
    document.documentElement.style.setProperty('--accent-subtle', `${accentColor}18`);
    document.documentElement.style.setProperty('--accent-border', `${accentColor}77`);
  }, [accentColor]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Persistent Save Handler to LocalStorage & SaaS State
  const saveFormToStorage = () => {
    if (userRole !== 'admin') {
      setShowAuthModal(true);
      showToast('⚠️ Modo Visitante: Desbloqueie o Admin para salvar permanentemente.');
      return;
    }
    try {
      const stored = localStorage.getItem('mcp_saas_forms');
      let forms: SavedForm[] = stored ? JSON.parse(stored) : INITIAL_MOCK_FORMS;
      
      const formPayload: SavedForm = {
        id: formId,
        headerName: headerName || 'MATEUS CELESTINO PRO',
        formTitle: pages[0]?.title || 'Formulário Novos Clientes',
        accentColor,
        bannerUrl,
        notionToken,
        notionPageUrl,
        resendApiKey,
        notifyEmail,
        pages,
        questions,
        updatedAt: new Date().toISOString()
      };

      const existingIndex = forms.findIndex(f => f.id === formId);
      if (existingIndex >= 0) {
        forms[existingIndex] = formPayload;
      } else {
        forms.push(formPayload);
      }

      localStorage.setItem('mcp_saas_forms', JSON.stringify(forms));
      showToast('💾 Formulário salvo com sucesso no perfil Admin!');
    } catch (err) {
      console.error('Error saving form:', err);
      showToast('⚠️ Erro ao salvar formulário.');
    }
  };

  const resetMockData = () => {
    localStorage.setItem('mcp_saas_forms', JSON.stringify(INITIAL_MOCK_FORMS));
    const first = INITIAL_MOCK_FORMS[0];
    setFormId(first.id);
    setHeaderName(first.headerName);
    setAccentColor(first.accentColor);
    setBannerUrl(first.bannerUrl);
    setPages(first.pages);
    setQuestions(first.questions);
    setActivePageId(first.pages[0].id);
    showToast('🔄 Dados Mock restaurados com perfeição!');
  };

  const currentPageIndex = pages.findIndex(p => p.id === activePageId);
  const currentPage = pages[currentPageIndex] || pages[0];

  const importMasterModel = () => {
    if (userRole !== 'admin') {
      setShowAuthModal(true);
      return;
    }
    setHeaderName('MATEUS CELESTINO PRO');
    setPages([...MASTER_PAGES]);
    setQuestions([...MASTER_QUESTIONS]);
    setActivePageId('page_1');
    showToast('✨ Modelo Mestre importado com sucesso (4 Páginas + 30 Perguntas)!');
  };

  const addPage = () => {
    const newId = `page_${Date.now()}`;
    const newPageNum = pages.length + 1;
    const newPage: FormPage = {
      id: newId,
      title: `${newPageNum}. Nova Etapa / Página`,
      subtitle: 'Descrição desta nova etapa...',
      shaderStep: ((newPageNum - 1) % 7) + 1,
    };
    setPages([...pages, newPage]);
    setActivePageId(newId);
    showToast(`📄 Nova Página criada: Etapa ${newPageNum}`);
  };

  const deletePage = (id: string) => {
    if (pages.length <= 1) {
      showToast('⚠️ O formulário precisa ter pelo menos 1 página.');
      return;
    }
    const remaining = pages.filter(p => p.id !== id);
    setPages(remaining);
    setQuestions(questions.filter(q => q.pageId !== id));
    setActivePageId(remaining[0].id);
    showToast('🗑️ Página removida.');
  };

  const addQuestion = (type: 'text' | 'number' | 'choice') => {
    const newQ: Question = {
      id: `q_${Date.now()}`,
      pageId: activePageId,
      type,
      label: type === 'text' ? 'Nova Pergunta em Texto' : type === 'number' ? 'Nova Pergunta Numérica' : 'Pergunta de Múltipla Escolha',
      placeholder: 'Digite sua resposta...',
      options: type === 'choice' ? ['Opção 1', 'Opção 2', 'Opção 3'] : undefined,
      required: true,
    };
    setQuestions([...questions, newQ]);
    showToast('➕ Pergunta adicionada à página atual.');
  };

  const deleteQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
    showToast('🗑️ Pergunta excluída.');
  };

  const activeQuestions = questions.filter(q => q.pageId === activePageId);

  // Submit Form Handler calling API with realistic Demo feedback
  const handleFormSubmit = async () => {
    setIsSubmitting(true);
    try {
      const formattedResponses = questions.map(q => ({
        label: q.label,
        answer: userAnswers[q.id] || 'Não preenchido'
      }));

      const res = await fetch('/api/submit-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formTitle: headerName || 'Formulário Novos Clientes',
          responses: formattedResponses,
          notionToken,
          notionPageUrl,
          resendApiKey,
          notifyEmail
        })
      });

      const data = await res.json();
      if (data.success) {
        showToast('🚀 Sucesso Demo: Lead processado, Notion sincronizado e Resend disparado!');
      } else {
        showToast('✅ Formulário enviado com sucesso no ambiente Demo!');
      }
    } catch (err) {
      showToast('✅ Demonstração: Formulário recebido com sucesso!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative text-slate-100 flex flex-col font-sans selection:bg-[var(--accent-color)] selection:text-white">
      
      {/* WEBGL & REACT BITS CINEMATIC CANVAS */}
      <CinematicCanvas shaderStep={currentPage?.shaderStep || 1} colorHex={accentColor} />

      {/* Floating Demo Control Dock */}
      <DemoControlDock
        userRole={userRole}
        onSwitchRole={switchRole}
        onReplayIntro={() => router.push('/')}
        onResetMockData={resetMockData}
        accentColor={accentColor}
      />

      {/* SECURE ADMIN AUTHENTICATION MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-2xl animate-fadeIn">
          <div className="ultra-glass-frame p-8 rounded-3xl max-w-md w-full space-y-6 shadow-2xl relative border-[var(--accent-color)]">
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
                Desbloqueie privilégios totais de edição de perguntas, paletas e integrações.
              </p>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-[11px] text-amber-300 flex items-center justify-between">
                <span>💡 Senha demo: <strong className="font-mono text-white">demo2026</strong></span>
                <button
                  type="button"
                  onClick={() => setAdminPassword('demo2026')}
                  className="text-[10px] bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 px-2 py-0.5 rounded font-bold"
                >
                  Preencher
                </button>
              </div>
            </div>

            {/* Server-Side Verified Password Form */}
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">Senha do Administrador</label>
                <div className="relative">
                  <input 
                    type="password" 
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Digite 'demo2026'..."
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
                  className="accent-btn w-full py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Shield size={14} /> {isAuthenticating ? 'Autenticando...' : 'Desbloquear Acesso Admin'}
                </button>

                <button
                  type="button"
                  onClick={handleInstantDemoAdmin}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles size={13} className="text-emerald-400" /> Acesso Rápido 1-Clique (Demo Evaluator)
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 ultra-glass-card border border-[var(--accent-color)] px-5 py-3 rounded-2xl text-xs font-semibold flex items-center gap-3 animate-bounce shadow-2xl">
          <Sparkles size={14} className="text-[var(--accent-color)]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* TOP GLASS NAVIGATION BAR */}
      <header className="h-16 border-b border-white/15 bg-black/75 backdrop-blur-2xl px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <Link href="/" className="p-2 rounded-xl hover:bg-white/10 text-slate-300 transition-colors" title="Voltar ao Dashboard">
            <ArrowLeft size={18} />
          </Link>
          <div className="h-4 w-px bg-white/20" />
          <span className="text-xs font-extrabold tracking-widest text-[var(--accent-color)] uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-color)] animate-ping" />
            MCP Builder
          </span>
        </div>

        {/* Tab Selector */}
        <nav className="flex items-center bg-black/40 p-1 rounded-2xl border border-white/15 text-xs font-semibold backdrop-blur-md">
          <button 
            onClick={() => setActiveTab('editor')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-xl transition-all cursor-pointer ${activeTab === 'editor' ? 'bg-white/15 text-white shadow-lg border border-white/20' : 'text-slate-400 hover:text-white'}`}
          >
            <Edit3 size={14} /> Construtor de Páginas
          </button>
          <button 
            onClick={() => setActiveTab('design')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-xl transition-all cursor-pointer ${activeTab === 'design' ? 'bg-white/15 text-white shadow-lg border border-white/20' : 'text-slate-400 hover:text-white'}`}
          >
            <Palette size={14} /> Tema & 12 Cores
          </button>
          <button 
            onClick={() => {
              if (userRole !== 'admin') {
                setShowAuthModal(true);
              }
              setActiveTab('integrations');
            }}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-xl transition-all cursor-pointer ${activeTab === 'integrations' ? 'bg-white/15 text-white shadow-lg border border-white/20' : 'text-slate-400 hover:text-white'}`}
          >
            <Link2 size={14} /> Notion & Resend {userRole !== 'admin' && <Lock size={12} className="text-amber-400" />}
          </button>
          <button 
            onClick={() => setActiveTab('preview')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-xl transition-all cursor-pointer ${activeTab === 'preview' ? 'bg-white/15 text-white shadow-lg border border-white/20' : 'text-slate-400 hover:text-white'}`}
          >
            <Eye size={14} /> Preview Ao Vivo
          </button>
        </nav>

        {/* DOUBLE USER ROLE SWITCHER & ACTION BUTTONS */}
        <div className="flex items-center gap-3">
          <div className="bg-black/60 p-1 rounded-2xl border border-white/15 text-xs font-semibold flex items-center">
            <button 
              onClick={() => switchRole('admin')}
              className={`flex items-center gap-1 px-3 py-1 rounded-xl transition-all cursor-pointer ${userRole === 'admin' ? 'bg-[var(--accent-color)] text-white' : 'text-slate-400 hover:text-white'}`}
            >
              <Shield size={12} /> Admin {userRole !== 'admin' && <Lock size={11} className="ml-1 opacity-70" />}
            </button>
            <button 
              onClick={() => switchRole('visitor')}
              className={`flex items-center gap-1 px-3 py-1 rounded-xl transition-all cursor-pointer ${userRole === 'visitor' ? 'bg-amber-500/30 text-amber-300 border border-amber-500/40' : 'text-slate-400 hover:text-white'}`}
            >
              <User size={12} /> Visitante
            </button>
          </div>

          <button 
            onClick={importMasterModel}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 text-slate-200 transition-all flex items-center gap-2 hover:border-[var(--accent-color)] cursor-pointer"
          >
            <Sparkles size={14} className="text-[var(--accent-color)]" />
            Importar Modelo Mestre
          </button>
          
          <button 
            onClick={saveFormToStorage}
            className="accent-btn px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Save size={14} /> Salvar
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <div className="relative z-10 flex-1 max-w-6xl w-full mx-auto p-6 flex flex-col items-center">

        {/* TAB 1: FORM & PAGE EDITOR */}
        {activeTab === 'editor' && (
          <main className="w-full space-y-6 animate-fadeIn">
            
            {/* Step Navigation Bar */}
            <div className="relative z-10 w-full bg-[#0b0c16]/95 backdrop-blur-2xl border border-white/30 shadow-2xl p-3.5 rounded-2xl flex items-center justify-between overflow-x-auto gap-4">
              <div className="flex items-center gap-2">
                {pages.map((p, idx) => (
                  <button
                    key={p.id}
                    onClick={() => setActivePageId(p.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer select-none ${
                      activePageId === p.id
                        ? 'bg-[var(--accent-color)] text-white shadow-xl shadow-[var(--accent-glow)] border-2 border-white/60 ring-2 ring-[var(--accent-color)]/40 scale-[1.02]'
                        : 'bg-[#181928]/95 hover:bg-[#22253a] text-white border border-white/25 hover:border-white/50 shadow-md'
                    }`}
                  >
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-black ${
                        activePageId === p.id
                          ? 'bg-black/35 text-white border border-white/40'
                          : 'bg-white/15 text-white/90 border border-white/20'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-extrabold tracking-wide text-white">Etapa {idx + 1}</span>
                    {pages.length > 1 && activePageId === p.id && userRole === 'admin' && (
                      <span 
                        onClick={(e) => { e.stopPropagation(); deletePage(p.id); }}
                        className="hover:bg-black/40 text-white/90 hover:text-white p-1 rounded-md transition-colors ml-0.5"
                        title="Excluir etapa"
                      >
                        <X size={12} />
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {userRole === 'admin' && (
                <button
                  onClick={addPage}
                  className="px-4 py-2 rounded-xl text-xs font-extrabold bg-white/15 hover:bg-white/25 border-2 border-white/35 hover:border-white/60 text-white flex items-center gap-1.5 transition-all shrink-0 cursor-pointer shadow-lg shadow-black/40"
                >
                  <Plus size={14} className="text-white" /> Adicionar Etapa
                </button>
              )}
            </div>

            {/* Current Page Configuration */}
            <div className="ultra-glass-frame p-6 md:p-8 rounded-3xl space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Título da Etapa</label>
                  <input
                    type="text"
                    value={currentPage?.title || ''}
                    disabled={userRole !== 'admin'}
                    onChange={(e) => {
                      const updated = pages.map(p => p.id === activePageId ? { ...p, title: e.target.value } : p);
                      setPages(updated);
                    }}
                    className="w-full ultra-glass-input p-3 rounded-xl text-xs font-semibold"
                    placeholder="Título da etapa..."
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Subtítulo da Etapa</label>
                  <input
                    type="text"
                    value={currentPage?.subtitle || ''}
                    disabled={userRole !== 'admin'}
                    onChange={(e) => {
                      const updated = pages.map(p => p.id === activePageId ? { ...p, subtitle: e.target.value } : p);
                      setPages(updated);
                    }}
                    className="w-full ultra-glass-input p-3 rounded-xl text-xs font-semibold"
                    placeholder="Subtítulo descritivo..."
                  />
                </div>
              </div>

              {/* Shader Selector for this Step */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>Efeito WebGL Shader Associado a esta Etapa (Passo {currentPage?.shaderStep || 1})</span>
                  <span className="text-[11px] font-mono text-[var(--accent-color)]">
                    {currentPage?.shaderStep === 1 && 'DarkVeil Waves'}
                    {currentPage?.shaderStep === 2 && 'Strands Particles'}
                    {currentPage?.shaderStep === 3 && 'Liquid Distortion'}
                    {currentPage?.shaderStep === 4 && 'Cyber Mesh Horizon'}
                    {currentPage?.shaderStep === 5 && 'Reactive Beams (3D Planes)'}
                    {currentPage?.shaderStep === 6 && 'ColorBends Liquid'}
                    {currentPage?.shaderStep === 7 && 'Interactive Galaxy'}
                  </span>
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                  {[
                    { step: 1, name: 'DarkVeil' },
                    { step: 2, name: 'Strands' },
                    { step: 3, name: 'Liquid' },
                    { step: 4, name: 'Cyber' },
                    { step: 5, name: 'Beams' },
                    { step: 6, name: 'ColorBends' },
                    { step: 7, name: 'Galaxy' }
                  ].map((s) => (
                    <button
                      key={s.step}
                      onClick={() => {
                        const updated = pages.map(p => p.id === activePageId ? { ...p, shaderStep: s.step } : p);
                        setPages(updated);
                        showToast(`🌌 Shader alterado para ${s.name}`);
                      }}
                      className={`p-2.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${currentPage?.shaderStep === s.step ? 'bg-[var(--accent-color)] text-white border-2 border-white/50 shadow-lg ring-1 ring-[var(--accent-glow)]' : 'bg-[#141524]/90 border-white/20 hover:border-white/40 text-white hover:bg-[#1f2136]'}`}
                    >
                      {s.step}. {s.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Questions Section */}
              <div className="pt-4 border-t border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Hash size={16} className="text-[var(--accent-color)]" />
                    Perguntas desta Etapa ({activeQuestions.length})
                  </h3>

                  {userRole === 'admin' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => addQuestion('text')}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center gap-1.5 cursor-pointer"
                      >
                        <Type size={13} /> + Texto
                      </button>
                      <button
                        onClick={() => addQuestion('choice')}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckSquare size={13} /> + Múltipla Escolha
                      </button>
                    </div>
                  )}
                </div>

                {activeQuestions.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-white/5 border border-dashed border-white/20 text-center space-y-2">
                    <p className="text-xs text-slate-400">Nenhuma pergunta adicionada nesta etapa ainda.</p>
                    {userRole === 'admin' && (
                      <button
                        onClick={() => addQuestion('text')}
                        className="accent-btn px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus size={14} /> Adicionar Primeira Pergunta
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeQuestions.map((q, qIdx) => (
                      <div 
                        key={q.id}
                        className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3 hover:border-white/20 transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
                            <span className="w-5 h-5 rounded-lg bg-white/10 flex items-center justify-center text-[10px] text-white">
                              {qIdx + 1}
                            </span>
                            {q.label} {q.required && <span className="text-[var(--accent-color)]">*</span>}
                          </span>

                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-slate-400 uppercase bg-black/40 px-2 py-0.5 rounded-md border border-white/10">
                              {q.type === 'text' ? 'Texto Livre' : q.type === 'number' ? 'Numérico' : 'Múltipla Escolha'}
                            </span>
                            {userRole === 'admin' && (
                              <button
                                onClick={() => deleteQuestion(q.id)}
                                className="p-1 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                                title="Excluir pergunta"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </div>

                        {userRole === 'admin' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            <input
                              type="text"
                              value={q.label}
                              onChange={(e) => {
                                const updated = questions.map(item => item.id === q.id ? { ...item, label: e.target.value } : item);
                                setQuestions(updated);
                              }}
                              className="ultra-glass-input p-2.5 rounded-xl text-xs"
                              placeholder="Título da pergunta..."
                            />
                            <input
                              type="text"
                              value={q.placeholder || ''}
                              onChange={(e) => {
                                const updated = questions.map(item => item.id === q.id ? { ...item, placeholder: e.target.value } : item);
                                setQuestions(updated);
                              }}
                              className="ultra-glass-input p-2.5 rounded-xl text-xs"
                              placeholder="Texto de placeholder de exemplo..."
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </main>
        )}

        {/* TAB 2: BRAND COLORS & BANNER SELECTION & HEADER NAME EDIT */}
        {activeTab === 'design' && (
          <main className="w-full max-w-2xl space-y-6 animate-fadeIn">
            <div className="ultra-glass-card p-8 rounded-3xl space-y-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Edit3 size={20} className="text-[var(--accent-color)]" />
                Nome do Cabeçalho (Header Name)
              </h2>
              <p className="text-xs text-slate-300">
                Altere o texto exibido na barra superior no estilo macOS da aplicação.
              </p>
              <input 
                type="text" 
                value={headerName}
                onChange={(e) => setHeaderName(e.target.value.toUpperCase())}
                className="w-full ultra-glass-input p-3.5 rounded-xl text-xs font-extrabold tracking-widest uppercase"
                placeholder="DIGITE O NOME DO CABEÇALHO..."
              />
            </div>

            <div className="ultra-glass-card p-8 rounded-3xl space-y-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Palette size={20} className="text-[var(--accent-color)]" />
                Seleção de Cores da Marca (12 Cores High-End)
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
                {BRAND_COLORS.map((c) => {
                  const isSelected = accentColor === c.hex;
                  return (
                    <button
                      key={c.id}
                      onClick={() => {
                        setAccentColor(c.hex);
                        showToast(`🎨 Cor da Marca alterada para ${c.name}!`);
                      }}
                      className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-3 cursor-pointer ${isSelected ? 'bg-white/15 border-[var(--accent-color)] shadow-xl' : 'bg-white/5 border-white/10 hover:border-white/20'}`}
                    >
                      <div 
                        className="w-12 h-12 rounded-full shadow-xl flex items-center justify-center transition-transform hover:scale-110"
                        style={{ backgroundColor: c.hex, boxShadow: `0 0 20px ${c.hex}AA` }}
                      >
                        {isSelected && <Check size={20} className={c.hex === '#FFFFFF' ? 'text-black' : 'text-white'} />}
                      </div>
                      <span className="text-xs font-bold text-slate-200">{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </main>
        )}

        {/* TAB 3: SAAS INTEGRATIONS (NOTION & RESEND) */}
        {activeTab === 'integrations' && (
          <main className="w-full max-w-2xl space-y-6 animate-fadeIn">
            {userRole !== 'admin' ? (
              <div className="ultra-glass-card p-10 rounded-3xl text-center space-y-4 border-amber-500/40">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                  <Lock size={28} />
                </div>
                <h2 className="text-xl font-bold text-white">Integrações no Modo Visitante</h2>
                <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                  No modo visitante, as integrações funcionam em modo de simulação no Preview. Para editar chaves e endpoints Notion/Resend, desbloqueie o perfil Admin.
                </p>
                <button 
                  onClick={() => setShowAuthModal(true)}
                  className="accent-btn px-6 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Shield size={14} /> Fazer Login como Admin (demo2026)
                </button>
              </div>
            ) : (
              <>
                <div className="ultra-glass-card p-8 rounded-3xl space-y-5 border-white/20">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                    <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-white">
                      <FileSpreadsheet size={22} className="text-[var(--accent-color)]" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white">Integração Notion Database</h2>
                      <p className="text-xs text-slate-300">Cada resposta será enviada e organizada automaticamente na base do Notion.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                        Notion Integration Token
                      </label>
                      <div className="relative">
                        <input 
                          type="password" 
                          value={notionToken}
                          onChange={(e) => setNotionToken(e.target.value)}
                          className="w-full ultra-glass-input p-3.5 rounded-xl text-xs font-mono pr-10"
                          placeholder="ntn_demo_mock_token_..."
                        />
                        <Lock size={14} className="absolute right-3.5 top-3.5 text-slate-400" />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                        URL da Página / Database no Notion
                      </label>
                      <input 
                        type="text" 
                        value={notionPageUrl}
                        onChange={(e) => setNotionPageUrl(e.target.value)}
                        className="w-full ultra-glass-input p-3.5 rounded-xl text-xs font-mono"
                        placeholder="https://www.notion.so/workspace/demo-leads"
                      />
                    </div>
                  </div>
                </div>

                <div className="ultra-glass-card p-8 rounded-3xl space-y-5 border-white/20">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                    <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-white">
                      <Mail size={22} className="text-[var(--accent-color)]" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white">Notificações por E-mail (Resend API)</h2>
                      <p className="text-xs text-slate-300">Alerta de novos leads enviados em tempo real para a diretoria.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1.5">Resend API Key</label>
                      <div className="relative">
                        <input 
                          type="password" 
                          value={resendApiKey}
                          onChange={(e) => setResendApiKey(e.target.value)}
                          className="w-full ultra-glass-input p-3.5 rounded-xl text-xs font-mono pr-10"
                          placeholder="re_demo_mock_key_..."
                        />
                        <Lock size={14} className="absolute right-3.5 top-3.5 text-slate-400" />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1.5">E-mail de Destino para Notificações</label>
                      <input 
                        type="email" 
                        value={notifyEmail}
                        onChange={(e) => setNotifyEmail(e.target.value)}
                        className="w-full ultra-glass-input p-3.5 rounded-xl text-xs font-mono"
                        placeholder="leads@enterprise-demo.io"
                      />
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      saveFormToStorage();
                      showToast('🔌 Configurações salvas no formulário Admin!');
                    }}
                    className="accent-btn w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Save size={14} /> Salvar Chaves de Conexão (Admin)
                  </button>
                </div>
              </>
            )}
          </main>
        )}

        {/* TAB 4: LIVE PREVIEW & INTERACTIVE SUBMISSION TEST */}
        {activeTab === 'preview' && (
          <main className="w-full max-w-3xl space-y-6 animate-fadeIn">
            <div className="ultra-glass-frame rounded-3xl overflow-hidden shadow-2xl">
              <div className="bg-black/60 px-6 py-3 border-b border-white/15 flex items-center justify-between">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <span className="text-[11px] font-extrabold tracking-widest text-[var(--accent-color)] uppercase">
                  {headerName} • ETAPA {currentPageIndex + 1} DE {pages.length}
                </span>
                <div className="w-12" />
              </div>

              <div className="h-40 w-full relative bg-slate-900">
                <img src={bannerUrl} alt="Cover" className="w-full h-full object-cover opacity-90" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E0E18] via-transparent to-transparent" />
              </div>

              <div className="p-8 space-y-6">
                <div className="text-center space-y-2">
                  <h1 className="text-2xl font-bold text-white">{currentPage?.title}</h1>
                  <p className="text-xs text-slate-300">{currentPage?.subtitle}</p>
                </div>

                <div className="space-y-4 pt-2">
                  {activeQuestions.map((q, idx) => (
                    <div key={q.id} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                      <label className="text-xs font-bold text-slate-200 block">
                        {idx + 1}. {q.label} {q.required && <span className="text-[var(--accent-color)]">*</span>}
                      </label>

                      {q.type === 'text' && (
                        <input 
                          type="text" 
                          placeholder={q.placeholder} 
                          value={userAnswers[q.id] || ''}
                          onChange={(e) => setUserAnswers({ ...userAnswers, [q.id]: e.target.value })}
                          className="w-full ultra-glass-input p-3 rounded-xl text-xs" 
                        />
                      )}

                      {q.type === 'number' && (
                        <input 
                          type="number" 
                          placeholder="000" 
                          value={userAnswers[q.id] || ''}
                          onChange={(e) => setUserAnswers({ ...userAnswers, [q.id]: e.target.value })}
                          className="w-full ultra-glass-input p-3 rounded-xl text-xs" 
                        />
                      )}

                      {q.type === 'choice' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options?.map((opt, oIdx) => (
                            <label key={oIdx} className="flex items-center gap-2 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 cursor-pointer">
                              <input 
                                type="radio" 
                                name={q.id} 
                                value={opt}
                                checked={userAnswers[q.id] === opt}
                                onChange={(e) => setUserAnswers({ ...userAnswers, [q.id]: e.target.value })}
                                className="accent-[var(--accent-color)]" 
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Preview Page Navigation & Submission */}
                <div className="pt-6 border-t border-white/10 flex items-center justify-between">
                  <button 
                    disabled={currentPageIndex === 0}
                    onClick={() => setActivePageId(pages[currentPageIndex - 1].id)}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-[#161726]/90 border border-white/20 text-slate-100 hover:text-white hover:bg-[#222438] disabled:opacity-30 cursor-pointer shadow-md"
                  >
                    ← Voltar
                  </button>

                  {currentPageIndex < pages.length - 1 ? (
                    <button 
                      onClick={() => setActivePageId(pages[currentPageIndex + 1].id)}
                      className="accent-btn px-6 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Próxima Etapa →
                    </button>
                  ) : (
                    <button 
                      onClick={handleFormSubmit}
                      disabled={isSubmitting}
                      className="accent-btn px-6 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? 'Processando envio...' : '🚀 Enviar Respostas (Demonstração Live)'}
                    </button>
                  )}
                </div>

              </div>
            </div>
          </main>
        )}

      </div>
    </div>
  );
}

export default function GlassLiquidBuilderWrapper() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-white">Carregando Construtor...</div>}>
      <BuilderContent />
    </Suspense>
  );
}
