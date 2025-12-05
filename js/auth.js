// Authentication - login, register, password hashing
async function hashPassword(password) {
    if (!password) return '';
    const enc = new TextEncoder();
    const data = enc.encode(password);
    try {
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
        return password;
    }
}

function passwordStrengthScore(pw) {
    let score = 0;
    if (!pw) return 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[a-z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return Math.min(score, 4);
}

function setPasswordStrength(pw) {
    const meter = document.getElementById('registerPasswordStrength');
    if (!meter) return;
    const score = passwordStrengthScore(pw);
    meter.value = score;
}

async function handleRegister() {
    const uEl = document.getElementById('registerUsername');
    const pEl = document.getElementById('registerPassword');
    const pcEl = document.getElementById('registerPasswordConfirm');
    const eEl = document.getElementById('registerEmail');
    const errEl = document.getElementById('registerError');

    errEl.textContent = '';

    const username = uEl.value.trim();
    const password = pEl.value || '';
    const passwordConfirm = pcEl.value || '';
    const email = eEl.value.trim();

    if (username.length < 3) { errEl.textContent = 'Tên đăng nhập ít nhất 3 ký tự'; return; }
    if (!email.includes('@')) { errEl.textContent = 'Email phải có ký tự @'; return; }
    const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!emailRegex.test(email)) { errEl.textContent = 'Email không hợp lệ'; return; }
    if (password.length < 8) { errEl.textContent = 'Mật khẩu phải có ít nhất 8 ký tự'; return; }
    if (!(/[A-Z]/.test(password) && /[a-z]/.test(password) && /[0-9]/.test(password))) { errEl.textContent = 'Mật khẩu cần chữ hoa, chữ thường và số'; return; }
    if (password !== passwordConfirm) { errEl.textContent = 'Mật khẩu xác nhận không khớp'; return; }

    const users = getUsers();
    if (users.find(x => x.username === username)) { errEl.textContent = 'Tên đăng nhập đã tồn tại'; return; }

    const pwHash = await hashPassword(password);
    users.push({ username, passwordHash: pwHash, email, role: (username === 'admin' ? 'admin' : 'user') });
    saveUsers(users);

    showToast('Đăng ký thành công');
    uEl.value=''; pEl.value=''; pcEl.value=''; eEl.value=''; setPasswordStrength('');
}

async function handleLogin() {
    const errEl = document.getElementById('loginError');
    errEl.textContent = '';
    const u = (document.getElementById('loginUsername') || {}).value.trim();
    const p = (document.getElementById('loginPassword') || {}).value || '';
    const users = getUsers();
    const pHash = await hashPassword(p);

    const user = users.find(x => x.username === u && (x.passwordHash === pHash || x.password === p));
    if (!user) { errEl.textContent = 'Sai tên hoặc mật khẩu'; return; }

    const safeUser = { username: user.username, email: user.email, role: user.role, name: user.name, phone: user.phone, address: user.address };
    setCurrentUser(safeUser);
    showToast('Đăng nhập thành công');
    // Auto-navigate to admin page if user is admin
    if (user.role === 'admin') {
        window.location.href = 'admin.html';
    } else {
        showSection('homeSection');
        updateCartCount();
    }
}

function handleLogout() {
    if (!confirm('Bạn có chắc muốn đăng xuất?')) return;
    setCurrentUser(null);
    showToast('Đã đăng xuất');
    showSection('homeSection');
    updateCartCount();
}

function updateAuthUI() {
    const u = getCurrentUser();
    const authMenu = document.getElementById('authMenu');
    const registerMenu = document.getElementById('registerMenu');
    const userMenu = document.getElementById('userMenu');
    const favoritesMenu = document.getElementById('favoritesMenu');
    if (!authMenu || !userMenu) return;
    authMenu.classList.toggle('hidden', !!u);
    if (registerMenu) registerMenu.classList.toggle('hidden', !!u);
    userMenu.classList.toggle('hidden', !u);
    if (favoritesMenu) favoritesMenu.classList.toggle('hidden', !u);
    if (u) {
        userMenu.innerText = u.username;
        try { if (window.Notification && Notification.permission === 'default') { Notification.requestPermission(); } } catch (err) {}
    }
}
