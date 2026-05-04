// public/js/auth.js
document.addEventListener('DOMContentLoaded', () => {
  // Login form handler
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      
      try {
        const data = await apiRequest('/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });
        
        setToken(data.token);
        setUser(data.user);
        window.location.href = '/dashboard.html';
      } catch (error) {
        showError(error.message);
      }
    });
  }
  
  // Register form handler
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;
      
      if (password !== confirmPassword) {
        showError('Passwords do not match');
        return;
      }
      
      try {
        const data = await apiRequest('/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password })
        });
        
        setToken(data.token);
        setUser(data.user);
        window.location.href = '/dashboard.html';
      } catch (error) {
        showError(error.message);
      }
    });
  }
});

function showError(message) {
  const errorDiv = document.getElementById('errorMessage');
  if (errorDiv) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    setTimeout(() => {
      errorDiv.style.display = 'none';
    }, 3000);
  } else {
    alert(message);
  }
}