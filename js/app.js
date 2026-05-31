/**
 * Forgot Password — app.js
 * Handles: email validation, mock API call, resend cooldown
 */

(function () {
  'use strict';

  /* ── DOM refs ── */
  const stepEmail     = document.getElementById('step-email');
  const stepSent      = document.getElementById('step-sent');
  const emailForm     = document.getElementById('email-form');
  const emailInput    = document.getElementById('email');
  const emailError    = document.getElementById('email-error');
  const sendBtn       = document.getElementById('send-btn');
  const sendBtnText   = sendBtn.querySelector('.btn-text');
  const sendBtnLoader = sendBtn.querySelector('.btn-loader');
  const sentDisplay   = document.getElementById('sent-email-display');
  const resendBtn     = document.getElementById('resend-btn');
  const resendTimer   = document.getElementById('resend-timer');
  const countdown     = document.getElementById('countdown');

  /* ── Helpers ── */
  const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  function setLoading(on) {
    sendBtn.disabled       = on;
    sendBtnText.hidden     = on;
    sendBtnLoader.hidden   = !on;
  }

  function showError(msg) {
    emailError.textContent = msg;
    emailInput.classList.toggle('invalid', !!msg);
  }

  /* ── Mock API: simulates a network request ── */
  function mockSendResetEmail(email) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulate a rare server error (5% chance) so you can see error handling
        Math.random() < 0.05
          ? reject(new Error('Server error'))
          : resolve({ ok: true });
      }, 1400);
    });
  }

  /* ── Resend cooldown (60 s) ── */
  let cooldownInterval = null;

  function startCooldown() {
    let secs = 60;
    resendBtn.disabled   = true;
    resendTimer.hidden   = false;
    countdown.textContent = secs;

    cooldownInterval = setInterval(() => {
      secs -= 1;
      countdown.textContent = secs;
      if (secs <= 0) {
        clearInterval(cooldownInterval);
        resendBtn.disabled    = false;
        resendTimer.hidden    = true;
      }
    }, 1000);
  }

  /* ── Transition to "sent" step ── */
  function showSentStep(email) {
    sentDisplay.textContent = email;
    stepEmail.classList.add('hidden');
    stepSent.classList.remove('hidden');
    startCooldown();
  }

  /* ── Form submit ── */
  emailForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showError('');

    const val = emailInput.value.trim();
    if (!val) { showError('Please enter your email address.'); emailInput.focus(); return; }
    if (!isValidEmail(val)) { showError('That doesn\'t look like a valid email.'); emailInput.focus(); return; }

    setLoading(true);
    try {
      await mockSendResetEmail(val);
      showSentStep(val);
    } catch {
      showError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  });

  /* ── Clear error on input ── */
  emailInput.addEventListener('input', () => showError(''));

  /* ── Resend button ── */
  resendBtn.addEventListener('click', async () => {
    if (cooldownInterval) clearInterval(cooldownInterval);
    resendBtn.disabled = true;
    try {
      await mockSendResetEmail(sentDisplay.textContent);
      startCooldown();
    } catch {
      resendBtn.disabled = false;
    }
  });
})();
