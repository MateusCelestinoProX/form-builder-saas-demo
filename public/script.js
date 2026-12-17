document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 0. SHADER ENGINE & METABALLS POPUP WEBGL SHADERS
  // ==========================================================================
  let shaderEngine = null;
  if (window.ShaderEngine) {
    shaderEngine = new window.ShaderEngine('bg-canvas');
  }

  let popupMetaBalls = null;
  if (window.MetaBallsPopup) {
    popupMetaBalls = new window.MetaBallsPopup('popup-metaballs-canvas', {
      color: '#FF0033',          // Red Blood Neon
      cursorBallColor: '#FF1A3C', // Bright Neon Red
      ballCount: 35,             // Quantidade multiplicada!
      speed: 0.35,
      animationSize: 30,
      cursorBallSize: 3.0,
      clumpFactor: 1.2
    });
  }

  // ==========================================================================
  // 1. POP-UP MODAL OBRIGATÓRIO (6 SEGUNDOS LOCK)
  // ==========================================================================
  const noticeOverlay = document.getElementById('notice-modal-overlay');
  const noticeConfirmBtn = document.getElementById('notice-confirm-btn');
  const timerText = document.getElementById('btn-timer-text');
  const timerSpinner = document.getElementById('btn-timer-spinner');

  let secondsLeft = 6;

  const countdownInterval = setInterval(() => {
    if (document.hidden) return;
    secondsLeft--;
    if (secondsLeft > 0) {
      timerText.textContent = `Aguarde (${secondsLeft}s)...`;
    } else {
      clearInterval(countdownInterval);
      noticeConfirmBtn.disabled = false;
      timerSpinner.style.display = 'none';
      timerText.textContent = 'Estou ciente';
    }
  }, 1000);

  noticeConfirmBtn.addEventListener('click', () => {
    if (!noticeConfirmBtn.disabled) {
      noticeOverlay.style.opacity = '0';
      noticeOverlay.style.transition = 'opacity 0.3s ease';
      setTimeout(() => {
        noticeOverlay.style.display = 'none';
      }, 300);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && noticeOverlay.style.display !== 'none') {
      e.preventDefault();
    }
  });

  // ==========================================================================
  // MODAL CUSTOMIZADO GLASSMORPHISM DE VALIDAÇÃO (SEM POPUP DO NAVEGADOR)
  // ==========================================================================
  const validationOverlay = document.getElementById('validation-modal-overlay');
  const validationCloseBtn = document.getElementById('validation-close-btn');

  function showCustomValidationModal(msg) {
    if (validationOverlay) {
      const textElem = document.getElementById('validation-modal-text');
      if (textElem && msg) {
        textElem.textContent = msg;
      }
      validationOverlay.style.display = 'flex';
      validationOverlay.style.opacity = '1';
    }
  }

  if (validationCloseBtn) {
    validationCloseBtn.addEventListener('click', () => {
      if (validationOverlay) {
        validationOverlay.style.opacity = '0';
        setTimeout(() => {
          validationOverlay.style.display = 'none';
        }, 200);
      }
    });
  }

  // ==========================================================================
  // 2. HERO VIDEO (NOTION / TALLY COVER) - EXECUÇÃO EM LOOP CONTINUO
  // ==========================================================================
  const video = document.getElementById('header-hero-video');
  if (video) {
    video.loop = true;
    video.play().catch(err => {
      console.log('Autoplay do vídeo prevenido pelo navegador:', err);
    });
  }

  // ==========================================================================
  // 3. MÁSCARAS E FORMATAÇÕES DE INPUT
  // ==========================================================================
  const cnpjInput = document.getElementById('empresa_cnpj');
  const telEmpresaInput = document.getElementById('empresa_telefone');
  const telSocioInput = document.getElementById('socio_telefoneContato');
  const cepInput = document.getElementById('socio_cep');
  const dataNascInput = document.getElementById('socio_dataNascimento');

  if (cnpjInput) {
    cnpjInput.addEventListener('input', (e) => {
      let x = e.target.value.replace(/\D/g, '').match(/(\d{0,2})(\d{0,3})(\d{0,3})(\d{0,4})(\d{0,2})/);
      e.target.value = !x[2] ? x[1] : x[1] + '.' + x[2] + '.' + x[3] + '/' + x[4] + (x[5] ? '-' + x[5] : '');
    });
  }

  function applyPhoneMask(input) {
    if (!input) return;
    input.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.length > 11) v = v.substring(0, 11);
      if (v.length > 10) {
        e.target.value = v.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
      } else if (v.length > 5) {
        e.target.value = v.replace(/^(\d{2})(\d{4})(\d{0,4})$/, '($1) $2-$3');
      } else if (v.length > 2) {
        e.target.value = v.replace(/^(\d{2})(\d{0,5})$/, '($1) $2');
      } else {
        e.target.value = v;
      }
    });
  }
  applyPhoneMask(telEmpresaInput);
  applyPhoneMask(telSocioInput);

  if (cepInput) {
    cepInput.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.length > 8) v = v.substring(0, 8);
      e.target.value = v.replace(/^(\d{5})(\d{0,3})$/, '$1-$2');
    });
  }

  if (dataNascInput) {
    dataNascInput.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.length > 8) v = v.substring(0, 8);
      if (v.length > 4) {
        e.target.value = v.replace(/^(\d{2})(\d{2})(\d{0,4})$/, '$1/$2/$3');
      } else if (v.length > 2) {
        e.target.value = v.replace(/^(\d{2})(\d{0,2})$/, '$1/$2');
      } else {
        e.target.value = v;
      }
    });
  }

  // ==========================================================================
  // 4. VALIDAÇÃO DE ETAPAS
  // ==========================================================================
  let currentStep = 1;
  const totalSteps = 4;

  const stepSections = document.querySelectorAll('.form-step-section');
  const stepPills = document.querySelectorAll('.step-pill');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const submitBtn = document.getElementById('submit-btn');

  const progressFill = document.getElementById('progress-fill');
  const progressStepText = document.getElementById('progress-step-text');
  const progressPercentageText = document.getElementById('progress-percentage-text');

  const stepTitles = [
    "Dados da Empresa",
    "Dados do Sócio Responsável",
    "Perfil & Diagnóstico do Negócio",
    "Inteligência Artificial & Investimento"
  ];

  function validateCurrentStep(stepNumber) {
    const currentSection = document.querySelector(`.form-step-section[data-step="${stepNumber}"]`);
    if (!currentSection) return true;

    let isValid = true;
    let firstInvalidInput = null;

    const inputs = currentSection.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], textarea');
    inputs.forEach(input => {
      if (input.id === 'empresa_instagram') return;

      if (!input.value.trim()) {
        isValid = false;
        input.style.borderColor = 'var(--accent-red-bright)';
        input.style.boxShadow = '0 0 15px rgba(255, 0, 51, 0.5)';
        if (!firstInvalidInput) firstInvalidInput = input;
      } else {
        input.style.borderColor = 'rgba(255, 255, 255, 0.18)';
        input.style.boxShadow = 'none';
      }
    });

    const radioGroups = {};
    const radios = currentSection.querySelectorAll('input[type="radio"]');
    radios.forEach(radio => {
      radioGroups[radio.name] = radioGroups[radio.name] || [];
      radioGroups[radio.name].push(radio);
    });

    for (const groupName in radioGroups) {
      const groupRadios = radioGroups[groupName];
      const isChecked = groupRadios.some(r => r.checked);
      const container = groupRadios[0].closest('.input-group');

      if (!isChecked) {
        isValid = false;
        if (container) {
          container.style.padding = '8px';
          container.style.borderRadius = '12px';
          container.style.border = '1px dashed var(--accent-red-bright)';
          if (!firstInvalidInput) firstInvalidInput = container;
        }
      } else if (container) {
        container.style.padding = '0';
        container.style.border = 'none';
      }
    }

    if (!isValid && firstInvalidInput) {
      firstInvalidInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (firstInvalidInput.focus) firstInvalidInput.focus();
    }

    return isValid;
  }

  function updateStepView() {
    stepSections.forEach(section => {
      const step = parseInt(section.getAttribute('data-step'));
      if (step === currentStep) {
        section.classList.add('active');
      } else {
        section.classList.remove('active');
      }
    });

    stepPills.forEach(pill => {
      const step = parseInt(pill.getAttribute('data-step'));
      if (step === currentStep) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    });

    if (currentStep === 1) {
      prevBtn.style.display = 'none';
    } else {
      prevBtn.style.display = 'inline-flex';
    }

    if (currentStep === totalSteps) {
      nextBtn.style.display = 'none';
      submitBtn.style.display = 'inline-flex';
    } else {
      nextBtn.style.display = 'inline-flex';
      submitBtn.style.display = 'none';
    }

    const percentage = Math.round((currentStep / totalSteps) * 100);
    progressFill.style.width = `${percentage}%`;
    progressStepText.textContent = `Etapa ${currentStep} de ${totalSteps}: ${stepTitles[currentStep - 1]}`;
    progressPercentageText.textContent = `${percentage}%`;

    if (shaderEngine) {
      shaderEngine.setStep(currentStep);
    }

    window.scrollTo({ top: 200, behavior: 'smooth' });
  }

  // Avançar apenas se a etapa atual for preenchida (exibe modal glassmorphism em vez do alert do browser)
  nextBtn.addEventListener('click', () => {
    if (!validateCurrentStep(currentStep)) {
      showCustomValidationModal('Por favor, preencha todos os campos obrigatórios destacados em vermelho na etapa atual antes de avançar.');
      return;
    }
    if (currentStep < totalSteps) {
      currentStep++;
      updateStepView();
    }
  });

  prevBtn.addEventListener('click', () => {
    if (currentStep > 1) {
      currentStep--;
      updateStepView();
    }
  });

  stepPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const targetStep = parseInt(pill.getAttribute('data-step'));
      if (targetStep < currentStep) {
        currentStep = targetStep;
        updateStepView();
      } else if (targetStep > currentStep) {
        if (!validateCurrentStep(currentStep)) {
          showCustomValidationModal('Por favor, preencha todos os campos obrigatórios destacados em vermelho na etapa atual para conseguir avançar.');
          return;
        }
        currentStep = targetStep;
        updateStepView();
      }
    });
  });

  const allInputs = document.querySelectorAll('input, textarea');
  allInputs.forEach(input => {
    input.addEventListener('input', () => {
      input.style.borderColor = 'rgba(255, 255, 255, 0.18)';
      input.style.boxShadow = 'none';
      const container = input.closest('.input-group');
      if (container) {
        container.style.padding = '0';
        container.style.border = 'none';
      }
    });
  });

  // ==========================================================================
  // 5. SUBMISSÃO DO FORMULÁRIO ASSÍNCRONA
  // ==========================================================================
  const form = document.getElementById('mcp-client-form');
  const successOverlay = document.getElementById('success-modal-overlay');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateCurrentStep(currentStep)) {
      showCustomValidationModal('Existem campos obrigatórios não preenchidos. Por favor, revise os campos destacados antes de enviar.');
      return;
    }

    submitBtn.disabled = true;
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');
    btnText.textContent = 'Enviando...';
    if (btnLoader) btnLoader.style.display = 'inline-block';

    const formData = new FormData(form);

    const payload = {
      empresa: {
        razaoSocial: formData.get('razaoSocial'),
        cnpj: formData.get('cnpj'),
        email: formData.get('email'),
        telefone: formData.get('telefone'),
        instagram: formData.get('instagram'),
        estadoCidade: formData.get('estadoCidade'),
        bairro: formData.get('bairro'),
        enderecoCompleto: formData.get('enderecoCompleto')
      },
      socio: {
        nome: formData.get('socio_nome'),
        naturalidade: formData.get('socio_naturalidade'),
        dataNascimento: formData.get('socio_dataNascimento'),
        cep: formData.get('socio_cep'),
        estadoCidade: formData.get('socio_estadoCidade'),
        bairro: formData.get('socio_bairro'),
        telefoneContato: formData.get('socio_telefoneContato')
      },
      perfilNegocio: {
        idade: formData.get('perfil_idade'),
        escolaridade: formData.get('perfil_escolaridade'),
        comoConheceu: formData.get('perfil_comoConheceu'),
        faturamentoAtual: formData.get('perfil_faturamentoAtual'),
        metaFaturamento12m: formData.get('metaFaturamento12m'),
        dificuldadeMeta: formData.get('dificuldadeMeta'),
        sentimentoDesafio: formData.get('sentimentoDesafio'),
        motivoEscolhaExpectativa: formData.get('motivoEscolhaExpectativa'),
        motivoQuaseNaoFechou: formData.get('motivoQuaseNaoFechou'),
        perguntaCafeCerveja: formData.get('perguntaCafeCerveja')
      },
      iaInvestimento: {
        conhecimentoIA: formData.get('ia_conhecimentoIA'),
        jaTentouIA: formData.get('jaTentouIA'),
        expectativaIA: formData.get('expectativaIA'),
        descricaoNegocio: formData.get('descricaoNegocio'),
        orcamentoDisponivel: formData.get('ia_orcamentoDisponivel')
      },
      metadata: {
        submittedAt: new Date().toISOString(),
        userAgent: navigator.userAgent
      }
    };

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const resData = await response.json();

      if (response.ok && resData.success) {
        successOverlay.style.display = 'flex';
      } else {
        showCustomValidationModal('Ocorreu um erro ao enviar o formulário: ' + (resData.message || resData.error || 'Erro desconhecido.'));
        submitBtn.disabled = false;
        btnText.textContent = '🚀 Enviar Formulário';
        if (btnLoader) btnLoader.style.display = 'none';
      }
    } catch (err) {
      console.error('Erro no envio:', err);
      showCustomValidationModal('Erro na conexão. Verifique sua rede e tente novamente.');
      submitBtn.disabled = false;
      btnText.textContent = '🚀 Enviar Formulário';
      if (btnLoader) btnLoader.style.display = 'none';
    }
  });

});
