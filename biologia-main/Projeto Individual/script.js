document.addEventListener('DOMContentLoaded', () => {
  initGlobalFeatures();
  initStudyNavigation();
  initUserNavigation();

  const page = (window.location.pathname.split('/').pop() || 'index.html').replace(/\.html$/i, '');

  if (page === 'login') initLoginPage();
  if (page === 'cadastro') initRegisterPage();
  if (page === 'index') initHomePage();
});

function initStudyNavigation() {
  document.querySelectorAll('.page-navigation').forEach((navigation) => {
    ['jogos.html', 'conta.html'].forEach((href) => {
      const links = findNavigationLinks(navigation, href);
      links.slice(1).forEach((link) => link.remove());

      if (links.length === 0) {
        const label = href === 'jogos.html' ? 'Mini games' : 'Minha conta';
        navigation.insertAdjacentHTML('beforeend', `<a href="${href}" class="btn btn-ghost">${label}</a>`);
      }
    });
  });
}

async function initUserNavigation() {
  const mainNav = document.getElementById('mainNav');
  if (!mainNav) return;

  ['jogos.html', 'conta.html'].forEach((href) => {
    const links = findNavigationLinks(mainNav, href);
    links.slice(1).forEach((link) => link.remove());

    if (links.length === 0) {
      const label = href === 'jogos.html' ? 'Mini games' : 'Minha conta';
      mainNav.insertAdjacentHTML('beforeend', `<a href="${href}">${label}</a>`);
    }
  });

  const client = typeof window.supabaseClientPromise !== 'undefined'
    ? await window.supabaseClientPromise
    : (typeof supabaseClient !== 'undefined' ? supabaseClient : null);
  if (!client) return;

  const existingUserNav = mainNav.querySelector('.user-nav');
  if (existingUserNav) existingUserNav.remove();

  try {
    const { data } = await client.auth.getUser();
    if (!data.user) return;

    const displayName = (data.user.user_metadata?.name || data.user.email?.split('@')[0] || '').trim();
    const firstName = displayName.split(/\s+/)[0] || 'Estudante';
    const userNav = document.createElement('span');
    userNav.className = 'user-nav';
    const userName = document.createElement('span');
    userName.className = 'user-nav-name';
    userName.textContent = `Olá, ${firstName}`;
    const logoutButton = document.createElement('button');
    logoutButton.type = 'button';
    logoutButton.className = 'user-nav-logout';
    logoutButton.textContent = 'Sair';
    logoutButton.addEventListener('click', async () => {
      try {
        const { error } = await client.auth.signOut();
        if (error) throw error;
        window.location.reload();
      } catch (error) {
        console.error('Falha ao sair da conta:', error);
      }
    });
    userNav.append(userName, logoutButton);
    mainNav.appendChild(userNav);
  } catch (error) {
    console.error('Falha ao carregar o usuário conectado:', error);
  }
}

function findNavigationLinks(navigation, href) {
  const targetUrl = new URL(href, window.location.href);
  const normalizePath = (pathname) => pathname.replace(/\.html$/i, '').replace(/\/+$/, '') || '/';
  const targetPath = normalizePath(targetUrl.pathname);

  return [...navigation.querySelectorAll('a[href]')].filter((link) => {
    const linkUrl = new URL(link.getAttribute('href'), window.location.href);
    return linkUrl.origin === targetUrl.origin && normalizePath(linkUrl.pathname) === targetPath;
  });
}

function initGlobalFeatures() {
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      mainNav.classList.toggle('open');
    });
  }

}

function initHomePage() {
  const cards = document.querySelectorAll('.card, .bio-card, .mini-card, .info-card');
  cards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-4px)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'translateY(0)';
    });
  });
}

function initLoginPage() {
  const form = document.querySelector('.login-form');
  if (!form) return;

  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const submitButton = form.querySelector('button[type="submit"]');
  const googleButton = document.getElementById('google-login');
  const googleStatus = document.getElementById('google-login-status');
  const forgotPasswordButton = document.getElementById('forgot-password');

  forgotPasswordButton?.addEventListener('click', async () => {
    const isEmailValid = validateEmailField(emailInput);
    if (!isEmailValid) return;

    if (!isAuthServiceAvailable()) {
      if (googleStatus) googleStatus.textContent = 'O serviço de autenticação não foi carregado. Verifique sua conexão e a configuração do Supabase.';
      return;
    }

    forgotPasswordButton.disabled = true;
    forgotPasswordButton.textContent = 'Enviando...';

    try {
      await database.requestPasswordReset(emailInput.value);
      if (googleStatus) googleStatus.textContent = 'Enviamos instruções de recuperação para o seu e-mail.';
    } catch (error) {
      console.error('Falha ao solicitar recuperação de senha:', error);
      if (googleStatus) googleStatus.textContent = getAuthErrorMessage(error);
    } finally {
      forgotPasswordButton.disabled = false;
      forgotPasswordButton.textContent = 'Esqueceu a senha?';
    }
  });

  initPasswordToggle(passwordInput);
  [emailInput, passwordInput].forEach((input) => {
    input?.addEventListener('input', () => clearError(input));
  });

  googleButton?.addEventListener('click', async () => {
    if (!isAuthServiceAvailable()) {
      if (googleStatus) {
        googleStatus.textContent = 'O serviço de autenticação não foi carregado. Verifique sua conexão e a configuração do Supabase.';
      }
      return;
    }

    googleButton.disabled = true;
    googleButton.textContent = 'Conectando ao Google...';
    if (googleStatus) googleStatus.textContent = '';

    try {
      await database.authenticateWithGoogle();
    } catch (error) {
      console.error('Falha ao entrar com o Google:', error);
      if (googleStatus) googleStatus.textContent = getAuthErrorMessage(error);
      googleButton.disabled = false;
      googleButton.textContent = 'Entrar com Google';
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const isEmailValid = validateEmailField(emailInput);
    const isPasswordValid = validatePasswordField(passwordInput);
    if (!isEmailValid || !isPasswordValid) return;

    if (!isAuthServiceAvailable()) {
      showCustomError(form, 'O serviço de autenticação não foi carregado. Verifique sua conexão e a configuração do Supabase.');
      return;
    }

    setSubmitState(submitButton, true, 'Entrando...');

    try {
      await database.authenticate(emailInput.value, passwordInput.value);
      setSubmitState(submitButton, true, 'Login realizado!');
      window.location.href = 'index.html';
    } catch (error) {
      console.error('Falha ao entrar na conta:', error);
      showError(passwordInput, getAuthErrorMessage(error));
      setSubmitState(submitButton, false, 'Entrar na plataforma');
    }
  });
}

function initRegisterPage() {
  const form = document.querySelector('.register-form');
  if (!form) return;

  const nameInput = document.getElementById('reg-name');
  const emailInput = document.getElementById('reg-email');
  const passwordInput = document.getElementById('reg-password');
  const confirmInput = document.getElementById('reg-password-confirm');
  const termsCheckbox = document.getElementById('reg-terms');
  const submitButton = document.getElementById('register-submit');
  const cepInput = document.getElementById('reg-cep');
  const cepStatus = document.getElementById('reg-cep-status');
  const addressFields = {
    street: document.getElementById('reg-street'),
    neighborhood: document.getElementById('reg-neighborhood'),
    city: document.getElementById('reg-city'),
    state: document.getElementById('reg-state')
  };
  let cepLookupId = 0;

  initPasswordToggle(passwordInput);
  initPasswordToggle(confirmInput);
  [nameInput, emailInput, passwordInput, confirmInput].forEach((input) => {
    input?.addEventListener('input', () => clearError(input));
  });

  cepInput?.addEventListener('input', () => {
    cepLookupId += 1;
    cepInput.value = cepInput.value.replace(/\D/g, '').slice(0, 8);
    Object.values(addressFields).forEach((input) => {
      if (input) input.value = '';
    });
    if (cepStatus) cepStatus.textContent = '';
  });

  cepInput?.addEventListener('blur', async () => {
    const cep = cepInput.value.replace(/\D/g, '');
    if (!cep) return;
    if (cep.length !== 8) {
      if (cepStatus) cepStatus.textContent = 'Digite um CEP com 8 números.';
      return;
    }

    const lookupId = ++cepLookupId;
    if (cepStatus) cepStatus.textContent = 'Buscando endereço...';

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      if (!response.ok) {
        throw new Error(`ViaCEP respondeu com status ${response.status}.`);
      }

      const address = await response.json();
      if (lookupId !== cepLookupId) return;
      if (address.erro) {
        if (cepStatus) cepStatus.textContent = 'CEP não encontrado. Confira o número e tente novamente.';
        return;
      }

      addressFields.street.value = address.logradouro || '';
      addressFields.neighborhood.value = address.bairro || '';
      addressFields.city.value = address.localidade || '';
      addressFields.state.value = address.uf || '';
      if (cepStatus) cepStatus.textContent = 'Endereço preenchido pelo ViaCEP.';
    } catch (error) {
      if (lookupId !== cepLookupId) return;
      console.error('Não foi possível consultar o CEP no ViaCEP:', error);
      if (cepStatus) cepStatus.textContent = 'Não foi possível consultar o CEP. Tente novamente mais tarde.';
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const isNameValid = validateRequiredField(nameInput, 'Digite seu nome completo.');
    const isEmailValid = validateEmailField(emailInput);
    const isPasswordValid = validatePasswordField(passwordInput);
    const passwordsMatch = validateMatchField(passwordInput, confirmInput, 'As senhas não coincidem.');
    const acceptedTerms = validateCheckbox(termsCheckbox, 'Você precisa aceitar os termos.');
    if (!isNameValid || !isEmailValid || !isPasswordValid || !passwordsMatch || !acceptedTerms) return;

    if (!isAuthServiceAvailable()) {
      showCustomError(form, 'O serviço de autenticação não foi carregado. Verifique sua conexão e a configuração do Supabase.');
      return;
    }

    setSubmitState(submitButton, true, 'Criando conta...');

    try {
      const { session } = await database.createUser({
        name: nameInput.value,
        email: emailInput.value,
        password: passwordInput.value,
        address: {
          cep: cepInput?.value || '',
          street: addressFields.street?.value || '',
          neighborhood: addressFields.neighborhood?.value || '',
          city: addressFields.city?.value || '',
          state: addressFields.state?.value || ''
        }
      });

      if (session) {
        setSubmitState(submitButton, true, 'Conta criada!');
        window.location.href = 'index.html';
        return;
      }

      showCustomError(form, 'Conta criada. Verifique seu e-mail para confirmar o cadastro.');
      setSubmitState(submitButton, false, 'Criar minha conta');
    } catch (error) {
      console.error('Falha ao criar a conta:', error);
      showCustomError(form, getAuthErrorMessage(error));
      setSubmitState(submitButton, false, 'Criar minha conta');
    }
  });
}

function isAuthServiceAvailable() {
  return typeof database !== 'undefined'
    && typeof window.supabase !== 'undefined'
    && typeof window.supabaseClientPromise !== 'undefined';
}

function setSubmitState(button, disabled, text) {
  if (!button) return;
  button.disabled = disabled;
  button.textContent = text;
}

function getAuthErrorMessage(error) {
  const messages = {
    'Configuração do Supabase não disponível.': 'Não foi possível carregar a configuração do Supabase. Inicie o servidor com "python server.py" e confira SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY no arquivo .env.',
    'Servidor de configuração não encontrado. Inicie-o com "python server.py" em localhost:5500.': 'Não foi possível carregar as configurações locais. Inicie o projeto com "python server.py".',
    'Biblioteca do Supabase não carregada. Verifique sua conexão com a internet.': 'Não foi possível carregar o cliente do Supabase. Verifique sua conexão com a internet.',
    'Invalid login credentials': 'O Supabase não encontrou uma combinação válida de e-mail e senha neste projeto. Confira se a conta existe em Authentication > Users e se o e-mail foi confirmado. Se estiver tudo certo, use “Esqueceu a senha?” para redefini-la. Contas de outro projeto Supabase não funcionam aqui.',
    'User already registered': 'Este e-mail já está cadastrado.',
    'Email not confirmed': 'Confirme seu e-mail antes de entrar.',
    'email rate limit exceeded': 'O limite de envio de e-mails foi atingido. Aguarde alguns minutos e tente novamente.',
    'Failed to fetch': 'Não foi possível conectar ao Supabase. Verifique sua conexão e a URL do projeto.',
    'Database error saving new user': 'O Supabase não conseguiu criar o usuário. Confira os logs do Supabase Auth e as configurações de cadastro.',
    'Provider is not enabled': 'O login com Google não está habilitado. Configure o provedor Google no painel do Supabase.'
  };

  const errorMessage = error?.message || error?.msg || '';
  if (/unsupported provider|provider is not enabled/i.test(errorMessage)) {
    return 'O login com Google está desativado no Supabase. Ative Authentication > Sign In / Providers > Google e configure as credenciais OAuth do Google.';
  }

  const codeMessages = {
    invalid_credentials: messages['Invalid login credentials'],
    email_not_confirmed: messages['Email not confirmed'],
    provider_disabled: 'O login com Google não está habilitado neste projeto. Configure o provedor Google no Supabase.',
    over_email_send_rate_limit: messages['email rate limit exceeded'],
    signup_disabled: 'O cadastro está desativado nas configurações de autenticação do Supabase.',
    email_address_invalid: 'O Supabase recusou esse endereço de e-mail. Confira o endereço e as configurações do projeto.'
  };

  return codeMessages[error?.code] || messages[error?.message] || 'Não foi possível concluir a operação. Consulte o console do navegador para ver o erro retornado pelo Supabase.';
}

function validateRequiredField(input, message) {
  if (!input) return true;
  if (!input.value.trim()) {
    showError(input, message);
    return false;
  }
  return true;
}

function validateEmailField(input) {
  if (!input) return true;

  const value = input.value.trim();
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!value) {
    showError(input, 'O e-mail é obrigatório.');
    return false;
  }

  if (!regex.test(value)) {
    showError(input, 'Digite um e-mail válido.');
    return false;
  }

  return true;
}

function validatePasswordField(input, minLength = 6) {
  if (!input) return true;

  const value = input.value;

  if (!value) {
    showError(input, 'A senha é obrigatória.');
    return false;
  }

  if (value.length < minLength) {
    showError(input, `A senha deve ter pelo menos ${minLength} caracteres.`);
    return false;
  }

  return true;
}

function validateMatchField(inputA, inputB, message) {
  if (!inputA || !inputB) return true;
  if (inputB.value !== inputA.value) {
    showError(inputB, message);
    return false;
  }
  return true;
}

function validateCheckbox(checkbox, message) {
  if (!checkbox) return true;
  if (!checkbox.checked) {
    const container = checkbox.closest('.form-options');
    showCustomError(container, message);
    return false;
  }
  return true;
}

function showError(input, message) {
  if (!input) return;

  const wrapper = input.closest('.input-wrapper');
  const group = input.closest('.form-group');
  clearError(input);

  if (wrapper) wrapper.classList.add('input-error');

  const errorText = document.createElement('span');
  errorText.className = 'error-message';
  errorText.textContent = message;

  if (group) group.appendChild(errorText);
}

function clearError(input) {
  if (!input) return;

  const wrapper = input.closest('.input-wrapper');
  const group = input.closest('.form-group');

  if (wrapper) wrapper.classList.remove('input-error');
  if (group) {
    const existingError = group.querySelector('.error-message');
    if (existingError) existingError.remove();
  }
}

function showCustomError(container, message) {
  if (!container) return;
  clearCustomError(container);

  const errorText = document.createElement('span');
  errorText.className = 'error-message custom-error';
  errorText.textContent = message;
  container.appendChild(errorText);
}

function clearCustomError(container) {
  if (!container) return;
  const existingError = container.querySelector('.custom-error');
  if (existingError) existingError.remove();
}

function initPasswordToggle(passwordInput) {
  if (!passwordInput) return;

  const wrapper = passwordInput.closest('.input-wrapper');
  if (!wrapper || wrapper.querySelector('.password-toggle')) return;

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'password-toggle';
  toggleBtn.setAttribute('aria-label', 'Alternar visibilidade');
  toggleBtn.innerHTML = `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  `;

  wrapper.appendChild(toggleBtn);

  toggleBtn.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    toggleBtn.classList.toggle('active', isPassword);
  });
}
