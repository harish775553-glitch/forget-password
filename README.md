# Forgot Password UI

A polished, fully functional **Forgot Password** flow built with vanilla HTML, CSS, and JavaScript — zero dependencies, no build step required.

---

## Pages

| File | Purpose |
|------|---------|
| `login.html` | Login page with "Forgot password?" link |
| `index.html` | Step 1 – Enter email → Step 2 – Email sent confirmation |
| `reset-password.html` | Token validation → Set new password → Success |

---

## Features

- **Email validation** with inline error messages  
- **Mock async API** (simulates network delay + rare server error)  
- **60-second resend cooldown** with live countdown  
- **Token-gated reset page** — shows expired/invalid screen for bad tokens  
- **Password strength meter** (4-level: Weak → Strong)  
- **Password visibility toggle** on both fields  
- **Confirmation match validation**  
- Fully responsive, dark theme, animated background  

---

## Demo / Testing

### Forgot password flow
1. Open `login.html` in a browser
2. Click **Forgot password?**
3. Enter any valid-format email and click **Send reset link**
4. You'll see the confirmation step with a 60-second resend timer

### Reset password flow (valid token)
Open this URL in your browser:
```
reset-password.html?token=demo-token-abc123
```
or
```
reset-password.html?token=test-reset-token
```

### Reset password flow (invalid/expired token)
```
reset-password.html
reset-password.html?token=bad-token
```

---

## Integration Guide

### 1. Email submission (`index.html` / `js/app.js`)
Replace `mockSendResetEmail()` with a real API call:
```js
async function sendResetEmail(email) {
  const res = await fetch('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!res.ok) throw new Error('Request failed');
  return res.json();
}
```

### 2. Token validation (`reset-password.html` / `js/reset.js`)
Replace the `VALID_TOKENS` set with a server-side check:
```js
async function validateToken(token) {
  const res = await fetch(`/api/auth/validate-reset-token?token=${token}`);
  return res.ok; // true = valid, false = expired/invalid
}
```
Call this in `init()` and show the appropriate step.

### 3. Password reset (`js/reset.js`)
Replace `mockResetPassword()`:
```js
async function resetPassword(token, newPassword) {
  const res = await fetch('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, password: newPassword }),
  });
  if (!res.ok) throw new Error('Reset failed');
  return res.json();
}
```

---

## File Structure

```
forgot-password/
├── index.html            # Forgot password (email entry + sent confirmation)
├── reset-password.html   # Set new password (token-gated)
├── login.html            # Login page (demo entry point)
├── css/
│   └── style.css         # All styles (design tokens + components)
├── js/
│   ├── app.js            # Forgot password logic
│   └── reset.js          # Reset password logic
└── README.md
```
