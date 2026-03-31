/* ===================================================
   script.js — Interactive Registration / Login
   =================================================== */

// ─── Storage ───────────────────────────────────────
const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');

// ─── DOM References ────────────────────────────────
const registerPanel = document.getElementById('register-panel');
const loginPanel    = document.getElementById('login-panel');
const successPanel  = document.getElementById('success-panel');
const loginSuccessPanel = document.getElementById('login-success-panel');

const registerForm = document.getElementById('register-form');
const loginForm    = document.getElementById('login-form');

// ─── Panel Switching ───────────────────────────────
function switchPanel(hideEl, showEl) {
    hideEl.classList.add('panel-exit');
    setTimeout(() => {
        hideEl.classList.add('hidden');
        hideEl.classList.remove('panel-exit');
        showEl.classList.remove('hidden');
        showEl.style.animation = 'none';
        showEl.offsetHeight; // reflow
        showEl.style.animation = '';
    }, 380);
}

function showLogin(e) {
    e && e.preventDefault();
    switchPanel(registerPanel, loginPanel);
}

function showRegister(e) {
    e && e.preventDefault();
    switchPanel(loginPanel, registerPanel);
}

function goToLoginFromSuccess() {
    switchPanel(successPanel, loginPanel);
}

// ─── Validation Helpers ────────────────────────────
function showError(inputId, errorId, msg) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(errorId);
    input.classList.add('error');
    input.classList.remove('success-input');
    error.textContent = msg;
    error.classList.add('visible');
}

function clearError(inputId, errorId) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(errorId);
    input.classList.remove('error');
    error.classList.remove('visible');
}

function markSuccess(inputId) {
    const input = document.getElementById(inputId);
    input.classList.remove('error');
    input.classList.add('success-input');
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ─── Password Strength ────────────────────────────
const regPassword     = document.getElementById('reg-password');
const strengthWrap    = document.getElementById('password-strength');
const strengthFill    = document.getElementById('strength-fill');
const strengthText    = document.getElementById('strength-text');

regPassword.addEventListener('input', () => {
    const val = regPassword.value;
    if (!val) {
        strengthWrap.classList.remove('visible');
        return;
    }
    strengthWrap.classList.add('visible');

    let score = 0;
    if (val.length >= 6) score++;
    if (val.length >= 10) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;

    const levels = [
        { width: '20%', color: '#ef4444', label: 'Weak'   },
        { width: '40%', color: '#f97316', label: 'Fair'   },
        { width: '60%', color: '#eab308', label: 'Good'   },
        { width: '80%', color: '#22c55e', label: 'Strong' },
        { width: '100%',color: '#10b981', label: 'Great!' }
    ];
    const lvl = levels[Math.min(score, 4)];
    strengthFill.style.width = lvl.width;
    strengthFill.style.background = lvl.color;
    strengthText.textContent = lvl.label;
    strengthText.style.color = lvl.color;
});

// ─── Toggle Password Visibility ────────────────────
function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    btn.innerHTML = isPassword
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
             <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
             <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
             <line x1="1" y1="1" x2="23" y2="23"/>
           </svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
             <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
             <circle cx="12" cy="12" r="3"/>
           </svg>`;
}

// ─── Register Submit ───────────────────────────────
registerForm.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    const name     = document.getElementById('reg-name').value.trim();
    const surname  = document.getElementById('reg-surname').value.trim();
    const age      = document.getElementById('reg-age').value.trim();
    const email    = document.getElementById('reg-email').value.trim();
    const password = regPassword.value;

    // Name
    if (!name) { showError('reg-name', 'name-error', 'First name is required'); valid = false; }
    else { clearError('reg-name', 'name-error'); markSuccess('reg-name'); }

    // Surname
    if (!surname) { showError('reg-surname', 'surname-error', 'Last name is required'); valid = false; }
    else { clearError('reg-surname', 'surname-error'); markSuccess('reg-surname'); }

    // Age
    if (!age || isNaN(age) || +age < 1 || +age > 120) { showError('reg-age', 'age-error', 'Enter a valid age'); valid = false; }
    else { clearError('reg-age', 'age-error'); markSuccess('reg-age'); }

    // Email
    if (!email)                 { showError('reg-email', 'email-error', 'Email is required');  valid = false; }
    else if (!isValidEmail(email)) { showError('reg-email', 'email-error', 'Enter a valid email'); valid = false; }
    else { clearError('reg-email', 'email-error'); markSuccess('reg-email'); }

    // Password
    if (!password)              { showError('reg-password', 'password-error', 'Password is required'); valid = false; }
    else if (password.length < 6) { showError('reg-password', 'password-error', 'Minimum 6 characters'); valid = false; }
    else { clearError('reg-password', 'password-error'); markSuccess('reg-password'); }

    if (!valid) return;

    // Check duplicate email
    if (users.find(u => u.email === email)) {
        showError('reg-email', 'email-error', 'This email is already registered');
        return;
    }

    // Simulate loading
    const btn = document.getElementById('register-btn');
    btn.classList.add('loading');

    setTimeout(() => {
        btn.classList.remove('loading');
        users.push({ name, surname, age, email, password });
        localStorage.setItem('registeredUsers', JSON.stringify(users));
        registerForm.reset();
        strengthWrap.classList.remove('visible');
        document.querySelectorAll('#register-form .success-input').forEach(el => el.classList.remove('success-input'));

        launchConfetti();
        switchPanel(registerPanel, successPanel);
    }, 1200);
});

// ─── Login Submit ──────────────────────────────────
loginForm.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    const email    = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    if (!email)                    { showError('login-email', 'login-email-error', 'Email is required');  valid = false; }
    else if (!isValidEmail(email)) { showError('login-email', 'login-email-error', 'Enter a valid email'); valid = false; }
    else { clearError('login-email', 'login-email-error'); }

    if (!password) { showError('login-password', 'login-password-error', 'Password is required'); valid = false; }
    else { clearError('login-password', 'login-password-error'); }

    if (!valid) return;

    const storedUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const user = storedUsers.find(u => u.email === email && u.password === password);

    if (!user) {
        showError('login-email', 'login-email-error', 'Invalid email or password');
        showError('login-password', 'login-password-error', ' ');
        return;
    }

    const btn = document.getElementById('login-btn');
    btn.classList.add('loading');

    setTimeout(() => {
        btn.classList.remove('loading');
        loginForm.reset();
        document.getElementById('welcome-msg').textContent =
            `Welcome back, ${user.name} ${user.surname}! You have successfully logged in.`;
        launchConfetti();
        switchPanel(loginPanel, loginSuccessPanel);
    }, 1000);
});

// ─── Live Validation on Input ──────────────────────
document.querySelectorAll('#register-form input, #login-form input').forEach(input => {
    input.addEventListener('input', () => {
        const wrapper = input.closest('.input-group');
        const errorSpan = wrapper ? wrapper.querySelector('.error-msg') : null;
        if (errorSpan && errorSpan.classList.contains('visible')) {
            input.classList.remove('error');
            errorSpan.classList.remove('visible');
        }
    });
});

// ─── Confetti Effect ───────────────────────────────
function launchConfetti() {
    const colors = ['#6366f1', '#a855f7', '#ec4899', '#22c55e', '#eab308', '#3b82f6', '#f97316'];
    for (let i = 0; i < 60; i++) {
        const piece = document.createElement('div');
        piece.classList.add('confetti-piece');
        piece.style.left = Math.random() * 100 + 'vw';
        piece.style.top = '-10px';
        piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        piece.style.width  = (4 + Math.random() * 6) + 'px';
        piece.style.height = (4 + Math.random() * 6) + 'px';
        piece.style.animationDuration = (1.5 + Math.random() * 2) + 's';
        piece.style.animationDelay = Math.random() * 0.6 + 's';
        document.body.appendChild(piece);
        setTimeout(() => piece.remove(), 4000);
    }
}

// ===================================================
// ─── ANIMATED BACKGROUND (Canvas + Cursor Effects) ─
// ===================================================

const canvas = document.getElementById('bg-canvas');
const ctx    = canvas.getContext('2d');
let mouse    = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let targetMouse = { x: mouse.x, y: mouse.y };

function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Track mouse
document.addEventListener('mousemove', e => {
    targetMouse.x = e.clientX;
    targetMouse.y = e.clientY;
});

// ─── Grid Nodes ────────────────────────────────────
class GridNode {
    constructor(x, y) {
        this.baseX = x;
        this.baseY = y;
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.radius = 1.5;
    }
    update(mouse) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 200;
        if (dist < maxDist) {
            const force = (maxDist - dist) / maxDist;
            const angle = Math.atan2(dy, dx);
            this.vx -= Math.cos(angle) * force * 1.5;
            this.vy -= Math.sin(angle) * force * 1.5;
        }
        // Spring back
        this.vx += (this.baseX - this.x) * 0.03;
        this.vy += (this.baseY - this.y) * 0.03;
        this.vx *= 0.9;
        this.vy *= 0.9;
        this.x += this.vx;
        this.y += this.vy;
    }
}

const spacing = 60;
const nodes = [];
for (let x = 0; x < window.innerWidth + spacing; x += spacing) {
    for (let y = 0; y < window.innerHeight + spacing; y += spacing) {
        nodes.push(new GridNode(x, y));
    }
}

// ─── Animation Loop ────────────────────────────────
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Smooth mouse interpolation
    mouse.x += (targetMouse.x - mouse.x) * 0.08;
    mouse.y += (targetMouse.y - mouse.y) * 0.08;

    // Update & draw nodes
    nodes.forEach(node => {
        node.update(mouse);
        const dx = mouse.x - node.x;
        const dy = mouse.y - node.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const opacity = Math.max(0, 1 - dist / 350) * 0.6;

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99, 102, 241, ${0.15 + opacity * 0.5})`;
        ctx.fill();
    });

    // Draw connections
    nodes.forEach((a, i) => {
        nodes.forEach((b, j) => {
            if (j <= i) return;
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < spacing * 1.5) {
                const mouseDistA = Math.sqrt((mouse.x - a.x) ** 2 + (mouse.y - a.y) ** 2);
                const mouseDistB = Math.sqrt((mouse.x - b.x) ** 2 + (mouse.y - b.y) ** 2);
                const minMouseDist = Math.min(mouseDistA, mouseDistB);
                const opacity = Math.max(0, 1 - minMouseDist / 300) * 0.3;

                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = `rgba(99, 102, 241, ${0.03 + opacity})`;
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }
        });
    });

    // Cursor glow
    const gradient = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 250);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.08)');
    gradient.addColorStop(0.5, 'rgba(168, 85, 247, 0.03)');
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    requestAnimationFrame(animate);
}
animate();

// ─── Orb Movement Following Cursor ─────────────────
const orbs = document.querySelectorAll('.orb');
document.addEventListener('mousemove', e => {
    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;
    orbs.forEach((orb, i) => {
        const factor = (i + 1) * 15;
        const offsetX = (x - 0.5) * factor;
        const offsetY = (y - 0.5) * factor;
        orb.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
    });
});

// ─── Floating Particles ────────────────────────────
const particleContainer = document.getElementById('particles');
function createParticle() {
    const p = document.createElement('div');
    p.classList.add('particle');
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDuration = (6 + Math.random() * 10) + 's';
    p.style.animationDelay = Math.random() * 5 + 's';
    p.style.width  = (1 + Math.random() * 3) + 'px';
    p.style.height = p.style.width;
    const colors = ['rgba(99, 102, 241, 0.5)', 'rgba(168, 85, 247, 0.4)', 'rgba(236, 72, 153, 0.3)'];
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    particleContainer.appendChild(p);
}
for (let i = 0; i < 40; i++) createParticle();
