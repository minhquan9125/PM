// Profile and UI rendering
function renderProfile() {
    const u = getCurrentUser();
    if (!u) return;

    document.getElementById('profileUsername').innerText = u.username;
    document.getElementById('profileEmail').innerText = u.email || '(chưa có)';
    document.getElementById('profileName').innerText = u.name || '(chưa có)';
    document.getElementById('profilePhone').innerText = u.phone || '(chưa có)';
    document.getElementById('profileAddress').innerText = u.address || '(chưa có)';

    const ordersHtml = renderOrdersForUser(u.username);
    document.getElementById('ordersContainer').innerHTML = ordersHtml;
    document.querySelectorAll('#ordersContainer .order-row').forEach(row => {
        row.addEventListener('click', () => { showOrderDetails(row.dataset.id); });
        row.style.cursor = 'pointer';
    });
}

// Navigation and section management
function showSection(id) {
    document.querySelectorAll('section').forEach(s => s.classList.add('hidden'));
    const sec = document.getElementById(id);
    if (!sec) return;
    sec.classList.remove('hidden');

    if (id === 'booksSection') renderBooks();
    if (id === 'cartSection') renderCart();
    if (id === 'profileSection') renderProfile();
    if (id === 'favoritesSection') renderFavorites();
}
