import { SavedForm, FormPage, Question } from '../builder/page';

export const INITIAL_MOCK_FORMS: SavedForm[] = [
  {
    id: 'demo_form_onboarding_enterprise',
    headerName: 'MCP Business Solutions',
    formTitle: 'Onboarding Enterprise & Implementação de IA',
    accentColor: '#FF0033',
    bannerUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop',
    notionToken: 'ntn_demo_enterprise_live_mock_token_7781923',
    notionPageUrl: 'https://www.notion.so/workspace/demo-enterprise-leads-database',
    resendApiKey: 're_demo_mock_resend_live_preview_key',
    notifyEmail: 'leads@enterprise-demo.io',
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    pages: [
      {
        id: 'p_ent_1',
        title: '1. Informações Corporativas',
        subtitle: 'Dados institucionais da sua organização para alinhamento estratégico',
        shaderStep: 5
      },
      {
        id: 'p_ent_2',
        title: '2. Responsável Técnico & Decisor',
        subtitle: 'Identificação do sponsor executivo responsável pelo projeto',
        shaderStep: 6
      },
      {
        id: 'p_ent_3',
        title: '3. Diagnóstico de Gargalos & Metas',
        subtitle: 'Mapeamento de desafios operacionais e metas de receita',
        shaderStep: 7
      },
      {
        id: 'p_ent_4',
        title: '4. Maturidade Tecnológica & Escopo de IA',
        subtitle: 'Definição de objetivos de automação inteligente e orçamento alocado',
        shaderStep: 4
      }
    ],
    questions: [
      { id: 'q1', pageId: 'p_ent_1', type: 'text', label: 'Razão Social da Empresa', placeholder: 'Ex: Apex Cloud Technologies S.A.', required: true },
      { id: 'q2', pageId: 'p_ent_1', type: 'text', label: 'CNPJ Corporativo', placeholder: '12.345.678/0001-90', required: true },
      { id: 'q3', pageId: 'p_ent_1', type: 'text', label: 'E-mail Institucional', placeholder: 'diretoria@apexcloud.io', required: true },
      { id: 'q4', pageId: 'p_ent_1', type: 'text', label: 'Segmento de Atuação', placeholder: 'Fintech, Healthtech, Logística...', required: true },
      
      { id: 'q5', pageId: 'p_ent_2', type: 'text', label: 'Nome Completo do Responsável', placeholder: 'Ex: Rodrigo Silveira', required: true },
      { id: 'q6', pageId: 'p_ent_2', type: 'text', label: 'Cargo / Função na Empresa', placeholder: 'CTO / Diretor de Operações', required: true },
      { id: 'q7', pageId: 'p_ent_2', type: 'text', label: 'WhatsApp de Contato Direto', placeholder: '(11) 98765-4321', required: true },
      
      { id: 'q8', pageId: 'p_ent_3', type: 'choice', label: 'Faixa de Faturamento Mensal', options: ['R$ 50k a R$ 100k/mês', 'R$ 100k a R$ 300k/mês', 'R$ 300k a R$ 1M/mês', 'Acima de R$ 1M/mês'], required: true },
      { id: 'q9', pageId: 'p_ent_3', type: 'text', label: 'Qual o principal gargalo operacional da equipe hoje?', placeholder: 'Atendimento manual, falta de integração de dados...', required: true },
      { id: 'q10', pageId: 'p_ent_3', type: 'text', label: 'Qual a meta de expansão para os próximos 12 meses?', placeholder: 'Crescimento de 150% em novas contas...', required: true },
      
      { id: 'q11', pageId: 'p_ent_4', type: 'choice', label: 'Nível de Adoção de Agentes Autônomos e IA', options: ['1 - Nenhuma automação atual', '2 - Uso isolado de LLMs (chatbots simples)', '3 - Automações integradas via n8n / APIs', '4 - Infraestrutura avançada multiagente'], required: true },
      { id: 'q12', pageId: 'p_ent_4', type: 'choice', label: 'Orçamento Planejado para a Solução', options: ['R$ 15.000 a R$ 30.000', 'R$ 30.000 a R$ 60.000', 'R$ 60.000 a R$ 120.000', 'Acima de R$ 120.000'], required: true }
    ]
  },
  {
    id: 'demo_form_saas_growth',
    headerName: 'GROWTH ENGINE SAAS',
    formTitle: 'Diagnóstico Estratégico de Crescimento & Conversão B2B',
    accentColor: '#0066FF',
    bannerUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop',
    notionToken: 'ntn_demo_saas_metrics_mock_token_112233',
    notionPageUrl: 'https://www.notion.so/workspace/demo-saas-growth-tracker',
    resendApiKey: 're_demo_mock_growth_tracker_key',
    notifyEmail: 'growth@saas-engine.demo',
    updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    pages: [
      {
        id: 'p_growth_1',
        title: '1. Métricas & Unit Economics',
        subtitle: 'Panorama atual de aquisição, ticket médio e retenção',
        shaderStep: 2
      },
      {
        id: 'p_growth_2',
        title: '2. Canais de Tração & Aquisição',
        subtitle: 'Avaliação da eficiência de tráfego pago, orgânico e parcerias',
        shaderStep: 3
      },
      {
        id: 'p_growth_3',
        title: '3. Plano de Aceleração & Retenção',
        subtitle: 'Ajustes no produto para maximizar LTV e reduzir Churn',
        shaderStep: 1
      }
    ],
    questions: [
      { id: 'gq1', pageId: 'p_growth_1', type: 'text', label: 'Nome da Plataforma SaaS', placeholder: 'Ex: MetricsPulse SaaS', required: true },
      { id: 'gq2', pageId: 'p_growth_1', type: 'choice', label: 'Qual seu MRR (Receita Recorrente Mensal)?', options: ['Até R$ 25.000', 'R$ 25k a R$ 80k', 'R$ 80k a R$ 250k', 'Acima de R$ 250k'], required: true },
      { id: 'gq3', pageId: 'p_growth_1', type: 'number', label: 'Taxa de Churn Mensal (%)', placeholder: 'Ex: 2.5', required: true },
      
      { id: 'gq4', pageId: 'p_growth_2', type: 'choice', label: 'Qual seu canal de aquisição com melhor ROI?', options: ['Meta Ads / Google Ads', 'Cold Outreach / SDRs', 'SEO & Conteúdo Especializado', 'Indicação / Afiliados'], required: true },
      { id: 'gq5', pageId: 'p_growth_2', type: 'text', label: 'Qual seu Custo de Aquisição por Cliente (CAC) médio?', placeholder: 'Ex: R$ 450,00', required: true },
      
      { id: 'gq6', pageId: 'p_growth_3', type: 'text', label: 'Qual a principal fricção relatada pelos usuários no onboarding?', placeholder: 'Configuração de domínio, curva de aprendizado...', required: true },
      { id: 'gq7', pageId: 'p_growth_3', type: 'choice', label: 'Prazo desejado para dobrar a taxa de conversão', options: ['Imediato (30 dias)', 'Trimestre atual (90 dias)', 'Próximo semestre'], required: true }
    ]
  },
  {
    id: 'demo_form_design_system',
    headerName: 'STUDIO DESIGN SYSTEM',
    formTitle: 'Briefing Interativo de Design System & Brand Identity',
    accentColor: '#A855F7',
    bannerUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop',
    notionToken: 'ntn_demo_design_system_mock_token_556677',
    notionPageUrl: 'https://www.notion.so/workspace/demo-design-system-spec',
    resendApiKey: 're_demo_mock_design_system_key',
    notifyEmail: 'design@studio-liquid.demo',
    updatedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    pages: [
      {
        id: 'p_ds_1',
        title: '1. DNA Visual & Universo da Marca',
        subtitle: 'Personalidade estética, princípios e sensações desejadas',
        shaderStep: 6
      },
      {
        id: 'p_ds_2',
        title: '2. Tokens, Componentes & Dark Mode',
        subtitle: 'Requisitos de paleta de cores, tipografia e efeitos de vidro fosco',
        shaderStep: 7
      }
    ],
    questions: [
      { id: 'dq1', pageId: 'p_ds_1', type: 'text', label: 'Nome do Projeto ou Marca', placeholder: 'Ex: Lumina Glass Design', required: true },
      { id: 'dq2', pageId: 'p_ds_1', type: 'choice', label: 'Sensação estética dominante', options: ['Apple Minimalist Liquid Glass', 'Cyberpunk Neon Dark', 'SaaS Clean Minimal Enterprise', 'Brutalist Monospaced'], required: true },
      { id: 'dq3', pageId: 'p_ds_2', type: 'choice', label: 'Suporte a Efeitos WebGL em tempo real', options: ['Obrigatório (Backgrounds Dinâmicos 60fps)', 'Opcional com fallback suave', 'Apenas CSS Glassmorphism'], required: true },
      { id: 'dq4', pageId: 'p_ds_2', type: 'text', label: 'Cor de Destaque Primária (Hex ou Conceito)', placeholder: 'Ex: #FF0033 ou #0066FF', required: true }
    ]
  }
];
