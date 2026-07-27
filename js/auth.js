/* ==========================================================================
   ShopZone - Authentication Script (auth.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initLoginForm();
  initSignupForm();
  initPasswordToggles();
  initLogoutHandler();
});

/* --- Login Form Handling --- */
function initLoginForm() {
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value.trim();

      if (!email || !password) {
        showAuthError('Please enter both email/phone and password.');
        return;
      }

      // Retrieve registered user from localStorage or accept standard dummy credentials
      const savedUser = JSON.parse(localStorage.getItem('shopzone_registered_user') || 'null');
      
      let userObj;
      if (savedUser && savedUser.email === email && savedUser.password === password) {
        userObj = savedUser;
      } else {
        // Allow general login as demo user if non-empty password
        userObj = {
          name: email.split('@')[0] || 'Valued Customer',
          email: email,
          joinedDate: new Date().toISOString()
        };
      }

      window.ShopZone.user = userObj;
      localStorage.setItem('shopzone_user', JSON.stringify(userObj));

      showToast('Logged in successfully! Redirecting...', 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    });
  }
}

/* --- Signup Form Handling --- */
function initSignupForm() {
  const signupForm = document.getElementById('signup-form');
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('signup-name').value.trim();
      const email = document.getElementById('signup-email').value.trim();
      const password = document.getElementById('signup-password').value.trim();
      const passwordConfirm = document.getElementById('signup-password-confirm').value.trim();

      if (!name || !email || !password) {
        showAuthError('Please fill in all required fields.');
        return;
      }

      if (password.length < 6) {
        showAuthError('Password must be at least 6 characters long.');
        return;
      }

      if (password !== passwordConfirm) {
        showAuthError('Passwords do not match.');
        return;
      }

      const newUser = {
        name,
        email,
        password,
        joinedDate: new Date().toISOString()
      };

      localStorage.setItem('shopzone_registered_user', JSON.stringify(newUser));
      localStorage.setItem('shopzone_user', JSON.stringify(newUser));
      window.ShopZone.user = newUser;

      showToast('Account created successfully! Welcome to ShopZone.', 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    });
  }
}

/* --- Password Visibility Toggle --- */
function initPasswordToggles() {
  const toggleBtns = document.querySelectorAll('.password-toggle-btn');
  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (input) {
        if (input.type === 'password') {
          input.type = 'text';
          btn.textContent = 'Hide';
        } else {
          input.type = 'password';
          btn.textContent = 'Show';
        }
      }
    });
  });
}

/* --- Auth Error Messenger --- */
function showAuthError(msg) {
  const errBox = document.getElementById('auth-error-box');
  if (errBox) {
    errBox.textContent = msg;
    errBox.style.display = 'block';
  } else {
    showToast(msg, 'error');
  }
}

/* --- Logout Handler --- */
function initLogoutHandler() {
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('shopzone_user');
      window.ShopZone.user = null;
      showToast('You have been signed out.', 'info');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 800);
    });
  }
}
