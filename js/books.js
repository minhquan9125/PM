// Books management - search, sort, filter, display
function renderBooks() {
    const box = document.getElementById('booksContainer');
    box.innerHTML = '';

    const search = document.getElementById('searchInput').value.trim().toLowerCase();
    const sort = document.getElementById('sortSelect').value;
    const authorFilter = (document.getElementById('authorFilter') || {}).value || '';
    const genreFilter = (document.getElementById('genreFilter') || {}).value || '';

    let list = getBooks().slice();

    if (search) {
        list = list.filter(b => b.title.toLowerCase().includes(search) || (b.author||'').toLowerCase().includes(search) || (b.isbn||'').toLowerCase().includes(search));
    }
    if (authorFilter) list = list.filter(b => (b.author || '') === authorFilter);
    if (genreFilter) list = list.filter(b => (b.genre || '') === genreFilter);

    if (sort === 'price_asc') list.sort((a,b)=>a.price-b.price);
    else if (sort === 'price_desc') list.sort((a,b)=>b.price-a.price);
    else if (sort === 'alpha') list.sort((a,b)=>a.title.localeCompare(b.title));

    list.forEach(b => {
        const card = document.createElement('div');
        card.className = 'book-item';
        const imgEl = document.createElement('img');
        imgEl.alt = b.title;
        setImageWithFallback(imgEl, b.img || `img/book${b.id}`);
        card.appendChild(imgEl);
        card.innerHTML += `
            <div class="book-title">${b.title}</div>
            <div class="book-author">${b.author}</div>
            <div class="book-price">${formatCurrency(b.price)}</div>
        `;

        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.justifyContent = 'space-between';
        row.style.gap = '8px';

        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.innerText = 'Thêm giỏ';
        addBtn.addEventListener('click', () => addToCart(b.id));

        row.appendChild(addBtn);
        const favBtn = document.createElement('button');
        favBtn.type = 'button';
        favBtn.innerText = '♡';
        favBtn.title = 'Thích';
        favBtn.className = 'fav-btn';
        const u = getCurrentUser();
        if (u) {
            const favs = (getWishlist()[u.username] || []);
            if (favs.includes(b.id)) { favBtn.innerText = '❤'; favBtn.classList.add('fav'); }
        }
        favBtn.addEventListener('click', () => toggleFavorite(b.id, favBtn));
        row.appendChild(favBtn);
        card.appendChild(row);
        box.appendChild(card);
    });
}

function showAutocomplete(q) {
    const el = document.getElementById('autocomplete');
    if (!el) return;
    const query = (q || '').trim().toLowerCase();
    if (!query) { el.classList.add('hidden'); el.innerHTML = ''; return; }
    const matched = [];
    getBooks().forEach(b => {
        if (b.title.toLowerCase().includes(query)) matched.push({ type: 'title', value: b.title });
        if (b.author && b.author.toLowerCase().includes(query)) matched.push({ type: 'author', value: b.author });
        if (b.isbn && b.isbn.includes(query)) matched.push({ type: 'isbn', value: b.isbn });
    });
    const seen = new Set();
    const items = [];
    matched.forEach(m => { if (!seen.has(m.value)) { seen.add(m.value); items.push(m); } });
    if (!items.length) { el.classList.add('hidden'); el.innerHTML = ''; return; }
    el.innerHTML = '';
    items.slice(0, 6).forEach(it => {
        const row = document.createElement('div'); row.className = 'autocomplete-item'; row.innerText = `${it.value}`;
        row.addEventListener('click', () => { document.getElementById('searchInput').value = it.value; el.classList.add('hidden'); renderBooks(); });
        el.appendChild(row);
    });
    el.classList.remove('hidden');
}

function populateFilters() {
    const booksList = getBooks();
    const authors = Array.from(new Set(booksList.map(b => b.author).filter(Boolean))).sort();
    const genres = Array.from(new Set(booksList.map(b => b.genre || '').filter(Boolean))).sort();
    const authorSel = document.getElementById('authorFilter');
    const genreSel = document.getElementById('genreFilter');
    if (authorSel) {
        authorSel.innerHTML = '<option value="">Tất cả tác giả</option>' + authors.map(a=>`<option value="${a}">${a}</option>`).join('');
    }
    if (genreSel) {
        genreSel.innerHTML = '<option value="">Tất cả thể loại</option>' + genres.map(g=>`<option value="${g}">${g}</option>`).join('');
    }
}

function renderHomeFeatured() {
    const container = document.getElementById('featuredBooks');
    if (!container) return;
    container.innerHTML = '';

    const featured = getBooks().slice(0, 4);
    featured.forEach(b => {
        const el = document.createElement('div');
        el.className = 'book-item featured';
        el.innerHTML = `
            <div class="book-info-wrapper"></div>
            <div class="book-title">${b.title}</div>
            <div class="book-author">${b.author}</div>
            <div class="book-price">${formatCurrency(b.price)}</div>
            <button type="button" class="add-home" data-id="${b.id}">Thêm giỏ</button>
        `;
        const wrapper = el.querySelector('.book-info-wrapper');
        const imgEl = document.createElement('img');
        imgEl.alt = b.title;
        setImageWithFallback(imgEl, b.img || `img/book${b.id}`);
        wrapper.appendChild(imgEl);
        container.appendChild(el);
    });
    container.querySelectorAll('button.add-home').forEach(btn => {
        btn.addEventListener('click', (e) => addToCart(parseInt(e.target.dataset.id, 10)));
    });
}

function renderHeroGallery() {
    const main = document.getElementById('heroMainImage');
    const thumbs = document.querySelectorAll('.hero-thumb');
    if (!main || !thumbs.length) return;

    const defaultBook = getBooks()[0];
    if (defaultBook) {
        setImageWithFallback(main, defaultBook.img || `img/book${defaultBook.id}`);
        main.alt = defaultBook.title || 'Hero image';
    }

    thumbs.forEach((t, i) => {
        const id = parseInt(t.dataset.id, 10) || (i + 2);
        const book = getBooks().find(b => b.id === id);
        if (book) {
            setImageWithFallback(t, book.img || `img/book${book.id}`);
            t.alt = book.title;
            t.dataset.id = book.id;
        }
        t.addEventListener('click', () => {
            const bookId = parseInt(t.dataset.id, 10);
            const b = getBooks().find(x => x.id === bookId);
            if (b) {
                main.src = b.img;
                main.alt = b.title;
            }
        });
        t.addEventListener('keypress', (e) => { if (e.key === 'Enter') t.click(); });
    });
}

function toggleFavorite(bookId, btn) {
    const u = getCurrentUser();
    if (!u) { showToast('Bạn cần đăng nhập để đánh dấu yêu thích'); showSection('loginSection'); return; }
    const wishlist = getWishlist();
    const arr = wishlist[u.username] || [];
    const idx = arr.indexOf(bookId);
    if (idx >= 0) {
        arr.splice(idx, 1);
        if (btn) { btn.innerText = '♡'; btn.classList.remove('fav'); }
    } else {
        arr.push(bookId);
        if (btn) { btn.innerText = '❤'; btn.classList.add('fav'); }
    }
    wishlist[u.username] = arr;
    saveWishlist(wishlist);
    showToast('Cập nhật yêu thích');
    renderBooks();
}

function renderFavorites() {
    const container = document.getElementById('favoritesContainer');
    const u = getCurrentUser();
    if (!u) { container.innerHTML = '<p>Hãy đăng nhập để xem danh sách yêu thích</p>'; return; }
    const wishlist = getWishlist();
    const arr = wishlist[u.username] || [];
    if (!arr.length) { container.innerHTML = '<p>Chưa có sách yêu thích</p>'; return; }
    container.innerHTML = '';
    arr.forEach(id => {
        const b = getBookById(id);
        if (!b) return;
        const el = document.createElement('div'); el.className = 'book-item';
        const img = document.createElement('img'); setImageWithFallback(img, b.img || `img/book${b.id}`);
        el.appendChild(img);
        el.innerHTML += `<div class='book-title'>${b.title}</div><div class='book-author'>${b.author}</div>`;
        const btn = document.createElement('button'); btn.type='button'; btn.innerText='Thêm giỏ'; btn.addEventListener('click', ()=>addToCart(b.id));
        const rem = document.createElement('button'); rem.type='button'; rem.innerText='Bỏ yêu thích'; rem.addEventListener('click', ()=>{ toggleFavorite(b.id, null); renderFavorites(); renderBooks(); });
        el.appendChild(btn); el.appendChild(rem);
        container.appendChild(el);
    });
}

function exportFavorites() {
    const u = getCurrentUser(); if (!u) { showToast('Bạn cần đăng nhập'); return; }
    const json = JSON.stringify({ username: u.username, favorites: getWishlist()[u.username] || [] }, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `favorites_${u.username}.json`; a.click();
    URL.revokeObjectURL(url);
}

function importFavorites(file) {
    const u = getCurrentUser(); if (!u) { showToast('Bạn cần đăng nhập'); return; }
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            if (!Array.isArray(data.favorites)) { showToast('File không đúng định dạng'); return; }
            const wishlist = getWishlist();
            wishlist[u.username] = Array.from(new Set([...(wishlist[u.username]||[]), ...data.favorites]));
            saveWishlist(wishlist);
            showToast('Đã nhập danh sách yêu thích');
            renderFavorites(); renderBooks();
        } catch (err) { showToast('Lỗi khi đọc file'); }
    };
    reader.readAsText(file);
}
