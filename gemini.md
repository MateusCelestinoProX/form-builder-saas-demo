# 🏛️ gemini.md — Especificação Técnica da Instância Demo

## 📌 Visão Geral
Aplicação Web de Formulário Interativo de Alta Conversão com Design Apple Liquid Glassmorphism Dark Mode e WebGL Shader Engine. Esta instância é configurada como demonstração interativa de software para portfólio profissional, utilizando dados mock corporativos e simulação de automações reativas.

---

## 📊 JSON Data Schemas & Formato de Envio

### 1. Payload de Envio (Client Frontend ➔ Serverless Route)
```json
{
  "empresa": {
    "razaoSocial": "string",
    "cnpj": "string",
    "email": "string",
    "telefone": "string",
    "instagram": "string",
    "estadoCidade": "string",
    "bairro": "string",
    "enderecoCompleto": "string"
  },
  "socio": {
    "nome": "string",
    "naturalidade": "string",
    "dataNascimento": "string",
    "cep": "string",
    "estadoCidade": "string",
    "bairro": "string",
    "telefoneContato": "string"
  },
  "perfilNegocio": {
    "idade": "string",
    "escolaridade": "string",
    "comoConheceu": "string",
    "faturamentoAtual": "string",
    "metaFaturamento12m": "string",
    "dificuldadeMeta": "string",
    "sentimentoDesafio": "string",
    "motivoEscolhaExpectativa": "string",
    "motivoQuaseNaoFechou": "string",
    "perguntaCafeCerveja": "string"
  },
  "iaInvestimento": {
    "conhecimentoIA": "string",
    "jaTentouIA": "string",
    "expectativaIA": "string",
    "descricaoNegocio": "string",
    "orcamentoDisponivel": "string"
  },
  "metadata": {
    "submittedAt": "ISO8601 string",
    "userAgent": "string",
    "isDemoMode": true
  }
}
```

### 2. Estrutura Mapeada no Notion (Simulada / Demonstrativa)
- **Database Mãe Mock ID**: `demo-enterprise-leads-database`
- **Formato Visual no Notion**:
  - **Título da Página**: `📋 [Nome do Sócio/Lead] - [Razão Social] | [Data/Hora]`
  - **Header Callout**: Resumo executivo do lead com contato rápido.
  - **Blocos por Seção**: Pares de Pergunta em destaque e Resposta formatada.

---

## 🎨 Invariantes de Design & UI
- **Tema Exclusivo**: Dark Interface (Strictly Dark Mode #030305).
- **Estilo**: Ultra Apple Liquid Glassmorphism (efeito vidro fosco texturizado, bordas reflexivas, sombras multicamada, blur de fundo `backdrop-filter: blur(28px)`).
- **Entrada Cinemática**: Tela base minimalista de inicialização com transição suave e fluida para o layout completo do software.
- **WebGL Shader Engine**: 7 shaders animados a 60 FPS com reatividade à paleta de cores selecionada.
- **Dual Role**: Isolamento de perfil Administrador e Visitante com chave demo pré-configurada (`demo2026`).
