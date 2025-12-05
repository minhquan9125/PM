// Default books data
const defaultBooks = [
    { id: 1, title: "Think & Grow Rich", price: 100000, author: "Napoleon Hill", img: "img/Book1.jpg" },
    { id: 2, title: "Quẳng gánh lo đi và vui sống", price: 120000, author: "Dale Carnegie", img: "img/Book2.jpg" },
    { id: 3, title: "Who Moved My Cheese?", price: 90000, author: "Spencer Johnson", img: "img/Book3.jpg" },
    { id: 4, title: "Success Through A Positive Mental Attitude", price: 150000, author: "Napoleon Hill ", img: "img/Book4.jpg" },
    { id: 5, title: "The Lexus and the Olive Tree", price: 80000, author: "Thomas L. Friedman", img: "img/Book5.jpg" },
    { id: 7, title: "The Road Ahead", price: 95000, author: "Bill Gates", img: "img/Book7.jpg" },
    { id: 8, title: "Đắc Nhân Tâm", price: 160000, author: "Dale Carnegie", img: "img/Book8.jpg" },
    { id: 9, title: "Newton", price: 120000, author: "Lương Mỹ Thuận", img: "img/Book9.jpg" },
];

// Initialization and event binding
let contactConfirmed = false;

function bindEvents() {
    // search + sort
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) sortSelect.addEventListener('change', () => renderBooks());
    const authorFilterEl = document.getElementById('authorFilter');
    const genreFilterEl = document.getElementById('genreFilter');
    if (authorFilterEl) authorFilterEl.addEventListener('change', () => renderBooks());
    if (genreFilterEl) genreFilterEl.addEventListener('change', () => renderBooks());

    const applyBtn = document.getElementById('applyBtn');
    if (applyBtn) applyBtn.addEventListener('click', () => renderBooks());

    // auth form actions
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');
    if (registerForm) registerForm.addEventListener('submit', (e) => { e.preventDefault(); handleRegister(); });
    if (loginForm) loginForm.addEventListener('submit', (e) => { e.preventDefault(); handleLogin(); });

    // show/hide password toggles
    document.querySelectorAll('.pw-toggle').forEach(btn => {
        btn.addEventListener('click', (ev) => {
            const targetId = btn.dataset.target;
            const inp = document.getElementById(targetId);
            if (!inp) return;
            if (inp.type === 'password') { inp.type = 'text'; btn.innerText = 'Ẩn'; btn.setAttribute('aria-pressed','true'); }
            else { inp.type = 'password'; btn.innerText = 'Hiện'; btn.setAttribute('aria-pressed','false'); }
        });
    });

    // password strength meter for register
    const regPw = document.getElementById('registerPassword');
    if (regPw) regPw.addEventListener('input', debounce(function(e){ setPasswordStrength(e.target.value); }, 150));

    // quick navigation between auth forms
    const gotoRegister = document.getElementById('gotoRegister');
    const gotoLogin = document.getElementById('gotoLogin');
    if (gotoRegister) gotoRegister.addEventListener('click', () => { showSection('registerSection'); document.getElementById('registerUsername').focus(); });
    if (gotoLogin) gotoLogin.addEventListener('click', () => { showSection('loginSection'); document.getElementById('loginUsername').focus(); });

    // logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

    // Make all <a role="link" ...> focusable and keyboard-usable
    document.querySelectorAll('a[role="link"]').forEach(a => {
        a.setAttribute('tabindex', '0');
        a.addEventListener('keypress', e => { if (e.key === 'Enter') a.click(); });
    });

    // Home hero actions
    const ctaBrowse = document.getElementById('ctaBrowse');
    if (ctaBrowse) ctaBrowse.addEventListener('click', () => showSection('booksSection'));
    const ctaCart = document.getElementById('ctaCart');
    if (ctaCart) ctaCart.addEventListener('click', () => showSection('cartSection'));
    const homeSearchBtn = document.getElementById('homeSearchBtn');
    if (homeSearchBtn) homeSearchBtn.addEventListener('click', () => {
        const q = document.getElementById('homeSearchInput').value || '';
        document.getElementById('searchInput').value = q;
        showSection('booksSection');
        renderBooks();
    });

    const homeSearchInput = document.getElementById('homeSearchInput');
    if (homeSearchInput) {
        homeSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') homeSearchBtn.click();
        });
    }

    // Confirm contact button
    const confirmContactBtn = document.getElementById('confirmContactBtn');
    if (confirmContactBtn) confirmContactBtn.addEventListener('click', () => {
        const u = getCurrentUser();
        const name = (document.getElementById('checkoutName') || {}).value.trim();
        const phone = (document.getElementById('checkoutPhone') || {}).value.trim();
        const address = (document.getElementById('checkoutAddress') || {}).value.trim();
        if (!name || name.length < 3) { showToast('Vui lòng nhập họ tên hợp lệ'); return; }
        const phoneRegex = /^\d{7,12}$/;
        if (!phone || !phoneRegex.test(phone)) { showToast('Số điện thoại phải chỉ chứa các chữ số, từ 7 đến 12 số'); return; }
        if (!address || address.length < 6) { showToast('Vui lòng nhập địa chỉ nhận hàng'); return; }
        if (!u) { showToast('Bạn cần đăng nhập để lưu thông tin'); showSection('loginSection'); return; }

        const users = getUsers();
        const idx = users.findIndex(x => x.username === u.username);
        if (idx >= 0) {
            users[idx] = { ...users[idx], name, phone, address };
            saveUsers(users);
            setCurrentUser(users[idx]);
            contactConfirmed = true;
            showToast('Thông tin đã được lưu');
        }
    });

    // Favorites export/import
    const exportBtn = document.getElementById('exportFavorites');
    const importBtn = document.getElementById('importFavoritesBtn');
    const importFile = document.getElementById('importFavoritesFile');
    if (exportBtn) exportBtn.addEventListener('click', exportFavorites);
    if (importBtn) importBtn.addEventListener('click', () => importFile && importFile.click());
    if (importFile) importFile.addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; if (f) importFavorites(f); importFile.value = ''; });

    // Clear cart
    const clearCartBtn = document.getElementById('clearCartBtn');
    if (clearCartBtn) clearCartBtn.addEventListener('click', clearCart);

    // Autocomplete container
    const auto = document.getElementById('autocomplete');
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(function(){ showAutocomplete(this.value); renderBooks(); }, 150));
    }
    document.addEventListener('click', (e) => {
        const ac = document.getElementById('autocomplete');
        if (!ac) return;
        if (!ac.contains(e.target) && e.target !== searchInput) { ac.classList.add('hidden'); }
    });
}

function init() {
    bindEvents();
    showSection('homeSection');
    initBooksOnStore();
    
    const users = getUsers();
    if (!users.find(u => u.username === 'admin')) {
        users.push({ username: 'admin', password: 'admin123', email: 'admin@example.com', role: 'admin' });
        saveUsers(users);
    }
    
    populateFilters();
    renderBooks();
    updateAuthUI();
    updateCartCount();

    const u = getCurrentUser();
    if (u) renderProfile();
    
    renderHomeFeatured();
    renderHeroGallery();
    cleanupInvalidCartItems();
    
    getOrders().forEach(o => { if (['Processing','Preparing','Shipped'].includes(o.status)) startOrderStatusSimulation(o.id); });
}

// Start on DOM ready
document.addEventListener('DOMContentLoaded', init);

// Expose functions for older inline HTML handlers
window.showSection = showSection;
window.renderBooks = renderBooks;
window.addToCart = addToCart;
window.handleRegister = handleRegister;
window.handleLogin = handleLogin;
window.handleLogout = handleLogout;
