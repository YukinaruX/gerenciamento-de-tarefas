/* assets/js/auth.js */
import { getUsers, saveUser, setActiveSession, getActiveSession } from './storage.js';
import { showToast } from './ui.js';

export function initAuth(onAuthSuccess, onLogout) {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  
  const toRegisterBtn = document.getElementById('to-register-btn');
  const toLoginBtn = document.getElementById('to-login-btn');
  const logoutBtn = document.getElementById('logout-btn');
  const mobileLogoutBtn = document.getElementById('mobile-logout-btn');

  // Toggle View Login <-> Register
  if (toRegisterBtn) {
    toRegisterBtn.addEventListener('click', (e) => {
      e.preventDefault();
      clearErrors(registerForm);
      clearErrors(loginForm);
      loginForm.classList.remove('active');
      registerForm.classList.add('active');
      document.getElementById('auth-card-title').textContent = 'Criar Conta';
      document.getElementById('auth-card-subtitle').textContent = 'Gerencie suas tarefas com facilidade';
    });
  }

  if (toLoginBtn) {
    toLoginBtn.addEventListener('click', (e) => {
      e.preventDefault();
      clearErrors(registerForm);
      clearErrors(loginForm);
      registerForm.classList.remove('active');
      loginForm.classList.add('active');
      document.getElementById('auth-card-title').textContent = 'Entrar no Sistema';
      document.getElementById('auth-card-subtitle').textContent = 'Bem-vindo de volta! Por favor, insira seus dados';
    });
  }

  // Handle Register Submit
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(registerForm);
      
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const username = document.getElementById('reg-username').value.trim().toLowerCase();
      const password = document.getElementById('reg-password').value;
      const confirmPassword = document.getElementById('reg-confirm-password').value;
      
      let hasError = false;

      // Validations
      if (!name) {
        showFieldError('reg-name', 'O nome completo é obrigatório.');
        hasError = true;
      }

      if (!email || !validateEmail(email)) {
        showFieldError('reg-email', 'Insira um e-mail válido.');
        hasError = true;
      }

      if (!username || username.length < 3) {
        showFieldError('reg-username', 'O usuário deve ter pelo menos 3 caracteres.');
        hasError = true;
      } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        showFieldError('reg-username', 'O usuário pode conter apenas letras, números e underline (_).');
        hasError = true;
      }

      if (!password || password.length < 6) {
        showFieldError('reg-password', 'A senha deve ter pelo menos 6 caracteres.');
        hasError = true;
      }

      if (password !== confirmPassword) {
        showFieldError('reg-confirm-password', 'As senhas não coincidem.');
        hasError = true;
      }

      if (hasError) return;

      // Business check: unique email/username
      const users = getUsers();
      if (users.some(u => u.username === username)) {
        showFieldError('reg-username', 'Este nome de usuário já está em uso.');
        return;
      }
      if (users.some(u => u.email === email)) {
        showFieldError('reg-email', 'Este endereço de e-mail já está cadastrado.');
        return;
      }

      // Save User
      try {
        const newUser = saveUser({ name, email, username, password });
        showToast('Sucesso!', 'Conta criada com sucesso! Efetuando login...', 'success');
        
        // Auto Login
        setActiveSession(newUser);
        registerForm.reset();
        onAuthSuccess(newUser);
      } catch (err) {
        showToast('Erro', 'Ocorreu um erro ao registrar sua conta.', 'error');
      }
    });
  }

  // Handle Login Submit
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(loginForm);

      const identity = document.getElementById('login-identity').value.trim().toLowerCase();
      const password = document.getElementById('login-password').value;

      let hasError = false;

      if (!identity) {
        showFieldError('login-identity', 'Usuário ou e-mail é obrigatório.');
        hasError = true;
      }

      if (!password) {
        showFieldError('login-password', 'A senha é obrigatória.');
        hasError = true;
      }

      if (hasError) return;

      const users = getUsers();
      // Look up user by username or email
      const user = users.find(u => u.username === identity || u.email === identity);

      if (!user || user.password !== password) {
        showToast('Acesso negado', 'Usuário/e-mail ou senha incorretos.', 'error');
        showFieldError('login-identity', 'Verifique suas credenciais.');
        showFieldError('login-password', 'Verifique suas credenciais.');
        return;
      }

      // Successful login
      setActiveSession(user);
      loginForm.reset();
      showToast('Bem-vindo!', `Olá, ${user.name}! Login realizado com sucesso.`, 'success');
      onAuthSuccess(user);
    });
  }

  // Handle Logout
  const performLogout = (e) => {
    if (e) e.preventDefault();
    setActiveSession(null);
    showToast('Sessão encerrada', 'Você saiu do sistema com segurança.', 'info');
    onLogout();
  };

  if (logoutBtn) {
    logoutBtn.addEventListener('click', performLogout);
  }

  if (mobileLogoutBtn) {
    mobileLogoutBtn.addEventListener('click', performLogout);
  }
}

// Validation Helpers
function validateEmail(email) {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(email);
}

function showFieldError(inputId, message) {
  const inputEl = document.getElementById(inputId);
  if (inputEl) {
    const group = inputEl.closest('.form-group');
    if (group) {
      group.classList.add('has-error');
      const errorEl = group.querySelector('.form-error-msg');
      if (errorEl) {
        errorEl.textContent = message;
      }
    }
  }
}

function clearErrors(formEl) {
  if (!formEl) return;
  formEl.querySelectorAll('.form-group').forEach(group => {
    group.classList.remove('has-error');
    const errorEl = group.querySelector('.form-error-msg');
    if (errorEl) {
      errorEl.textContent = '';
    }
  });
}
