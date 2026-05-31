/**
 * Reset Password — reset.js
 * Handles: token validation, password strength, confirmation match, mock API
 */

(function () {
  'use strict';

  /* ── Simulated token store (in a real app, validated server-side) ── */
  const VALID_TOKENS = new Set(['demo-token-abc123', 'test-reset-token']);

  /* ── Read token from URL ── */
  const params  = new URLSearchParams(location.search);
  const token   = params.get('token') || '';

  /* ── DOM refs ── */
  const stepInvalid   = document.getElementById('step-invalid');
  const stepReset     = document.getElementById('step-reset');
  const stepSuccess   = document.getElementById('step-success');
  const resetForm     = document.getElementById('reset-form');
  const newPwInput    = document.getElementById('new-password');
  const confirmInput  = document.getElementById('confirm-password');
  const newPwError    = document.getElementById('new-password-error');
  const confirmError  = document.getElementById('confirm-password-error');
  const resetBtn      = document.getElementById('reset-btn');
  const strengthFill  = document.getElementById('strength-fill');
  const strengthLabel = document.getElementById('strength-label');

  /* ── Validate token ── */
  function init() {
    // Accept 'demo-token-abc123' OR 'test-reset-token' from the URL, or show
    // the invalid screen. Visit: reset-password.html?token=demo-token-abc123
    const valid = token && VALID_TOKENS.has(token);
    if (valid) {
      stepReset.classList.remove('hidden');
    } else {
      stepInvalid.classList.remove('hidden');
    }
  }

  /* ── Password strength ── */
  const strengthLevels = [
    { label: 'Too weak',   color: 'var(--error)' },
    { label: 'Weak',       color: 'var(--error)' },
    { label: 'Fair',       color: 'var(--warn)'  },
    { label: 'Good',       color: '#a3e635'       },
    { label: 'Strong',     color: 'var(--success)' },
  ];

  function scorePassword(pw) {
    let s = 0;
    if (pw.length >= 8)  s++;
    if (pw.length >= 12) s++;
    if (/[A-Z]/.test(pw)) s++;
    if (/[0-9]/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    return Math.min(s, 4);
  }

  function updateStrength(pw) {
    if (!pw) {
      strengthFill.style.width = '0';
      strengthFill.removeAttribute('data-level');
      strengthLabel.textContent = 'Enter a password';
      return;
    }
    const level = scorePassword(pw);
    const pct   = ((level) / 4) * 100;
    strengthFill.style.width    = pct + '%';
    strengthFill.dataset.level  = level;
    strengthLabel.textContent   = strengthLevels[level].label;
  }

  /* ── Helpers ── */
  function showError(el, msg) {
    el.textContent = msg;
    el.previousElementSibling?.querySelector('input')?.classList.toggle('invalid', !!msg);
  }

  function setLoading(on) {
    resetBtn.disabled = on;
    resetBtn.querySelector('.btn-text').hidden   = on;
    resetBtn.querySelector('.btn-loader').hidden = !on;
  }

  /* ── Mock API ── */
  function mockResetPassword(token, newPassword) {
    return new Promise((resolve) => setTimeout(() => resolve({ ok: true }), 1200));
  }

  /* ── Toggle password visibility ── */
  document.querySelectorAll('.toggle-pw').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input   = document.getElementById(btn.dataset.target);
      const isText  = input.type === 'text';
      input.type    = isText ? 'password' : 'text';
      btn.querySelector('.eye-open').hidden = !isText;
      btn.querySelector('.eye-shut').hidden =  isText;
    });
  });

  /* ── Live strength meter ── */
  newPwInput.addEventListener('input', () => {
    updateStrength(newPwInput.value);
    newPwError.textContent = '';
    newPwInput.classList.remove('invalid');
  });

  confirmInput.addEventListener('input', () => {
    confirmError.textContent = '';
    confirmInput.classList.remove('invalid');
  });

  /* ── Submit ── */
  resetForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Clear previous errors
    newPwError.textContent    = '';
    confirmError.textContent  = '';
    newPwInput.classList.remove('invalid');
    confirmInput.classList.remove('invalid');

    const pw      = newPwInput.value;
    const confirm = confirmInput.value;
    let valid     = true;

    if (!pw) {
      newPwError.textContent = 'Please enter a new password.';
      newPwInput.classList.add('invalid');
      valid = false;
    } else if (pw.length < 8) {
      newPwError.textContent = 'Password must be at least 8 characters.';
      newPwInput.classList.add('invalid');
      valid = false;
    } else if (scorePassword(pw) < 2) {
      newPwError.textContent = 'Password is too weak. Add numbers or symbols.';
      newPwInput.classList.add('invalid');
      valid = false;
    }

    if (!confirm) {
      confirmError.textContent = 'Please confirm your password.';
      confirmInput.classList.add('invalid');
      valid = false;
    } else if (pw !== confirm) {
      confirmError.textContent = 'Passwords don\'t match.';
      confirmInput.classList.add('invalid');
      valid = false;
    }

    if (!valid) return;

    setLoading(true);
    try {
      await mockResetPassword(token, pw);
      stepReset.classList.add('hidden');
      stepSuccess.classList.remove('hidden');
    } catch {
      newPwError.textContent = 'Something went wrong. Please try again.';
    } finally {
      setLoading(false);
    }
  });

  /* ── Boot ── */
  init();
})();
