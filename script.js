/*
Improved script.js
 - Clean, modular code
 - Search, sort, add to cart, cart quantity, checkout, orders
 - Auth (register/login/logout) with localStorage persistence
 - Toast notifications and better validation
 - Accessibility friendly
*/

(() => {
    'use strict';

    // ================== DEFAULT BOOKS ==================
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

    // ================== LOCAL BOOKS & WISHLIST STORAGE ==================
    const LS_BOOKS = 'BOOKS';
    const LS_WISHLIST = 'WISHLIST';

    // ================== LOCAL STORAGE ==================
    const LS_USERS = "USERS";
    const LS_CURRENT = "CURRENT_USER";
    const LS_CART = "CART";
    const LS_ORDERS = "ORDERS";

    function getUsers() { return JSON.parse(localStorage.getItem(LS_USERS) || "[]"); }
    function saveUsers(u) { localStorage.setItem(LS_USERS, JSON.stringify(u)); }

    function getCurrentUser() { return JSON.parse(localStorage.getItem(LS_CURRENT)); }
    function setCurrentUser(u) {
        if (u) localStorage.setItem(LS_CURRENT, JSON.stringify(u));
        else localStorage.removeItem(LS_CURRENT);
        updateAuthUI();
    }

    function getBookById(id) { return getBooks().find(b=>b.id===id); }

    function initBooksOnStore() {
        if (!localStorage.getItem(LS_BOOKS)) {
            saveBooks(defaultBooks);
        }
    }

    function getCart() { return JSON.parse(localStorage.getItem(LS_CART) || "[]"); }
    function saveCart(c) { localStorage.setItem(LS_CART, JSON.stringify(c)); updateCartCount(); }

    function getOrders() { return JSON.parse(localStorage.getItem(LS_ORDERS) || "[]"); }
    function saveOrders(o) { localStorage.setItem(LS_ORDERS, JSON.stringify(o)); }

    function getBooks() { return JSON.parse(localStorage.getItem(LS_BOOKS) || '[]'); }
    function saveBooks(b) { localStorage.setItem(LS_BOOKS, JSON.stringify(b)); }

    function getWishlist() { return JSON.parse(localStorage.getItem(LS_WISHLIST) || '{}'); }
    function saveWishlist(w) { localStorage.setItem(LS_WISHLIST, JSON.stringify(w)); }

    // ================== HELPERS ==================
    function formatCurrency(n) { return n.toLocaleString('vi-VN') + ' đ'; }

    function showToast(message, timeout = 2000) {
        const t = document.getElementById('toast');
        if (!t) { alert(message); return; }
        t.textContent = message;
        t.classList.add('show');
        clearTimeout(t._timeout);
        t._timeout = setTimeout(() => t.classList.remove('show'), timeout);
    }

    function debounce(fn, wait=300) {
        let t;
        return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); }
    }

    // ================== IMAGES: multiple extension fallback ==================
    function setImageWithFallback(imgEl, pathOrBase) {
        const placeholder = 'https://via.placeholder.com/200x180?text=Book';
        let candidates = [];
        if (Array.isArray(pathOrBase)) candidates = pathOrBase.slice();
        else if (typeof pathOrBase === 'string') {
            // if path includes extension, keep only it as candidate
            const hasExt = /\.\w+$/.test(pathOrBase);
            if (hasExt) {
                // prefer common extensions if they exist by probing base
                const base = pathOrBase.replace(/\.[^.]+$/, '');
                candidates = [base + '.jpg', base + '.png', base + '.svg', pathOrBase];
            } else {
                const base = pathOrBase;
                candidates = [base + '.jpg', base + '.png', base + '.svg'];
            }
        }
        candidates.push(placeholder);

        let i = 0;
        imgEl.onerror = function() {
            i++;
            if (i < candidates.length) imgEl.src = candidates[i];
            else imgEl.src = placeholder;
        };
        // start with the first candidate
        imgEl.src = candidates[0];
    }

    // Remove cart items referencing books that no longer exist
    function cleanupInvalidCartItems() {
        const validBookIds = new Set(getBooks().map(b => b.id));
        let cart = getCart();
        const cleaned = cart.filter(item => validBookIds.has(item.bookId));
        if (cleaned.length !== cart.length) {
            saveCart(cleaned);
        }
    }

    // ================== NAVIGATION ==================
    function showSection(id) {
        document.querySelectorAll('section').forEach(s => s.classList.add('hidden'));
        const sec = document.getElementById(id);
        if (!sec) return;
        sec.classList.remove('hidden');

        // Render based on section
        if (id === 'booksSection') renderBooks();
        if (id === 'cartSection') renderCart();
        if (id === 'profileSection') renderProfile();
        if (id === 'favoritesSection') renderFavorites();
        if (id === 'adminSection') renderAdminBooksList();
    }

    // ================== RENDER SÁCH ==================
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

        // produce HTML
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
            // Favorite toggle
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

        // ================== AUTOCOMPLETE & FILTERS ==================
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
            // dedupe on value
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

    // ================== HOME / FEATURED ==================
    function renderHomeFeatured() {
        const container = document.getElementById('featuredBooks');
        if (!container) return;
        container.innerHTML = '';

        const featured = getBooks().slice(0, 4); // show first 4 as featured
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

    // Render hero gallery thumbnails and bind events
    function renderHeroGallery() {
        const main = document.getElementById('heroMainImage');
        const thumbs = document.querySelectorAll('.hero-thumb');
        if (!main || !thumbs.length) return;

        // default main image: first book
        const defaultBook = books[0];
        setImageWithFallback(main, defaultBook.img || `img/book${defaultBook.id}`);
        main.alt = defaultBook.title || 'Hero image';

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
            // keyboard support
            t.addEventListener('keypress', (e) => { if (e.key === 'Enter') t.click(); });
        });
    }

    // ================== CART ==================
    function addToCart(id) {
        const u = getCurrentUser();
        if (!u) { showToast('Bạn phải đăng nhập'); showSection('loginSection'); return; }

        let cart = getCart();
        let item = cart.find(x => x.bookId === id && x.username === u.username);

        if (item) item.quantity++;
        else cart.push({ username: u.username, bookId: id, quantity: 1 });

        saveCart(cart);
        showToast('Đã thêm vào giỏ');
        renderCart();
    }

    function renderCart() {
        const u = getCurrentUser();
        const box = document.getElementById('cartContainer');
        const totalDiv = document.getElementById('cartTotal');

        if (!u) { box.innerHTML = '<p>Hãy đăng nhập để xem giỏ hàng</p>'; totalDiv.innerHTML = ''; return; }

        let cart = getCart().filter(i => i.username === u.username);

        if (!cart.length) {
            box.innerHTML = '<p>Giỏ hàng trống</p>';
            totalDiv.innerHTML = '';
            return;
        }

        let table = document.createElement('table');
        let thead = document.createElement('thead');
        thead.innerHTML = '<tr><th>STT</th><th>Tên</th><th>Giá</th><th>SL</th><th>Tổng</th><th>Xóa</th></tr>';
        table.appendChild(thead);
        let tbody = document.createElement('tbody');

        let total = 0;
        cart.forEach((item, i) => {
            let b = getBooks().find(x => x.id === item.bookId);
            let tr = document.createElement('tr');

            let money = b.price * item.quantity;
            total += money;

            tr.innerHTML = `
                <td>${i+1}</td>
                <td>${b.title}</td>
                <td>${formatCurrency(b.price)}</td>
                <td class="qty-cell"></td>
                <td>${formatCurrency(money)}</td>
                <td></td>
            `;

            // quantity controls
            const qtyCell = tr.querySelector('.qty-cell');
            const minus = document.createElement('button'); minus.type = 'button'; minus.innerText = '-';
            const span = document.createElement('span'); span.style.margin = '0 8px'; span.innerText = item.quantity;
            const plus = document.createElement('button'); plus.type = 'button'; plus.innerText = '+';
            minus.addEventListener('click', () => changeQty(b.id, -1));
            plus.addEventListener('click', () => changeQty(b.id, 1));
            qtyCell.appendChild(minus);
            qtyCell.appendChild(span);
            qtyCell.appendChild(plus);

            // delete
            const delCell = tr.querySelector('td:last-child');
            const delBtn = document.createElement('button'); delBtn.type = 'button'; delBtn.className = 'btn-danger'; delBtn.innerText = 'Xóa';
            delBtn.addEventListener('click', () => removeItem(b.id));
            delCell.appendChild(delBtn);

            tbody.appendChild(tr);
        });

        table.appendChild(tbody);
        box.innerHTML = '';
        box.appendChild(table);

        // Prefill checkout form if user data exists
        if (u) {
            document.getElementById('checkoutName').value = u.name || u.username || '';
            document.getElementById('checkoutPhone').value = u.phone || '';
            document.getElementById('checkoutAddress').value = u.address || '';
        }

        // checkout
        totalDiv.innerHTML = `<b>Tổng: ${formatCurrency(total)}</b> <button id='checkoutBtn' type='button'>Thanh toán</button>`;
        document.getElementById('checkoutBtn').addEventListener('click', () => checkout());
    }

    function changeQty(id, delta) {
        const u = getCurrentUser();
        if (!u) { showToast('Bạn phải đăng nhập'); return; }
        let cart = getCart();
        let item = cart.find(x => x.bookId === id && x.username === u.username);
        if (!item) return;
        item.quantity += delta;
        if (item.quantity <= 0) cart = cart.filter(x => !(x.bookId === id && x.username === u.username));
        saveCart(cart);
        renderCart();
    }

    function removeItem(id) {
        const u = getCurrentUser();
        if (!u) { showToast('Bạn phải đăng nhập'); return; }
        if (!confirm('Bạn có chắc muốn xóa cuốn này khỏi giỏ hàng?')) return;
        let cart = getCart().filter(i => !(i.bookId === id && i.username === u.username));
        saveCart(cart);
        showToast('Đã xóa');
        renderCart();
    }

    function updateCartCount() {
        const u = getCurrentUser();
        let count = 0;
        if (u) {
            count = getCart().filter(c => c.username === u.username).reduce((s, i) => s + i.quantity, 0);
        }
        const el = document.getElementById('cartCount');
        if (el) el.innerText = count;
    }

    // ================== CHECKOUT & ORDERS ==================
    function authorizePayment(total) {
        return new Promise((resolve, reject) => {
            // simple mock: 90% success
            setTimeout(() => {
                if (Math.random() < 0.9) resolve({ authorized: true, token: Math.random().toString(36).slice(2) });
                else reject(new Error('Giao dịch không thành công'));
            }, 1000);
        });
    }
    function checkout() {
        const u = getCurrentUser();
        if (!u) { showToast('Bạn phải đăng nhập'); showSection('loginSection'); return; }

        let cart = getCart().filter(i => i.username === u.username);
        if (!cart.length) { showToast('Giỏ hàng trống'); return; }

        // validate contact fields
        const name = (document.getElementById('checkoutName') || {}).value || '';
        const phone = (document.getElementById('checkoutPhone') || {}).value || '';
        const address = (document.getElementById('checkoutAddress') || {}).value || '';
        if (!name || name.length < 3) { showToast('Vui lòng nhập họ tên hợp lệ'); return; }
        const phoneRegex = /^[\d\s()+-]{7,20}$/;
        if (!phone || !phoneRegex.test(phone)) { showToast('Vui lòng nhập số điện thoại hợp lệ'); return; }
        if (!address || address.length < 6) { showToast('Vui lòng nhập địa chỉ nhận hàng'); return; }

        // Save contact info to profile optionally
        const saveContact = document.getElementById('saveContactInfo') ? document.getElementById('saveContactInfo').checked : false;

        // build order
        const orderItems = cart.map(item => ({ bookId: item.bookId, quantity: item.quantity }));
        let total = 0;
        orderItems.forEach(it => { const b = getBooks().find(x=>x.id===it.bookId); total += b.price * it.quantity; });

        // Simulate payment auth and create order with initial status
        authorizePayment(total).then(res => {
            const orders = getOrders();
            const orderId = 'ORD' + Date.now().toString(36);
            orders.push({ id: orderId, username: u.username, items: orderItems, total, status: 'Processing', date: new Date().toISOString(), customer: { name, phone, address }, history: [{ status: 'Processing', at: new Date().toISOString() }] });
            saveOrders(orders);

            // clear user cart
            let allCart = getCart().filter(i => i.username !== u.username);
            saveCart(allCart);

            showToast('Thanh toán thành công. Đơn hàng đang xử lý.');
            renderCart();
            renderProfile();
            renderOrderConfirmation(orderId);
            showSection('orderConfirmationSection');
            startOrderStatusSimulation(orderId);
        }).catch(err => { showToast(err.message || 'Thanh toán thất bại'); });

        // If user previously confirmed contact (via button), their profile is already updated.
        // Otherwise, do not auto-save contact info to profile during checkout.
    }

    function renderOrderConfirmation(orderId) {
        const o = getOrders().find(x => x.id === orderId);
        if (!o) {
            document.getElementById('orderConfirmationContainer').innerHTML = '<p>Không tìm thấy đơn hàng</p>'; return;
        }
        let html = `<p>Đơn ${o.id} - Trạng thái: ${o.status}</p><p>Ngày: ${new Date(o.date).toLocaleString()}</p><h4>Thông tin giao hàng</h4>`;
        html += `<p>Người nhận: ${o.customer.name}</p><p>Địa chỉ: ${o.customer.address}</p><p>Liên hệ: ${o.customer.phone}</p>`;
        html += '<h4>Các sản phẩm</h4><ul>';
        o.items.forEach(it => { const b = getBookById(it.bookId); html += `<li>${b ? b.title : 'Unknown'} x ${it.quantity} - ${formatCurrency((b ? b.price : 0) * it.quantity)}</li>`; });
        html += `</ul><p><b>Tổng: ${formatCurrency(o.total)}</b></p>`;
        html += '<p>Cảm ơn bạn đã mua hàng! Mã đơn hàng đã gửi qua email (nếu có).</p>';
        document.getElementById('orderConfirmationContainer').innerHTML = html;
        // wire up buttons
        const backBtn = document.getElementById('backHomeBtn'); if (backBtn) backBtn.addEventListener('click', () => showSection('booksSection'));
        const downloadBtn = document.getElementById('downloadInvoiceBtn'); if (downloadBtn) downloadBtn.addEventListener('click', () => {
            const invoice = `Invoice for ${o.id}\n\nCustomer: ${o.customer.name}\nTotal: ${o.total}\nDate: ${o.date}`;
            const blob = new Blob([invoice], { type: 'text/plain' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `invoice_${o.id}.txt`; a.click(); URL.revokeObjectURL(url);
        });
    }

    function renderOrdersForUser(username) {
        const orders = getOrders().filter(o => o.username === username);
        if (!orders.length) return '<p>Chưa có đơn hàng</p>';

        let html = '<table><thead><tr><th>#</th><th>Ngày</th><th>Số mặt hàng</th><th>Tổng</th></tr></thead><tbody>';
        orders.forEach((o,i)=>{
            const count = o.items.reduce((s,x)=>s+x.quantity,0);
            const date = new Date(o.date).toLocaleString();
            html += `<tr class='order-row' data-id='${o.id}'><td>${i+1}</td><td>${date}</td><td>${count}</td><td>${formatCurrency(o.total)}</td></tr>`;
        });
        html += '</tbody></table>';
        return html;
    }

    function showOrderDetails(orderId) {
        const all = getOrders();
        const o = all.find(x => x.id === orderId);
        if (!o) return;
        const container = document.getElementById('ordersContainer');
        let html = `<div><h3>Đơn ${o.id}</h3><p>Trạng thái: ${o.status}</p><p>Ngày: ${new Date(o.date).toLocaleString()}</p><p>Tổng: ${formatCurrency(o.total)}</p>`;
        html += '<h4>Các món</h4><ul>';
        o.items.forEach(it=>{ const b = getBookById(it.bookId); html += `<li>${b?b.title:'Unknown'} x ${it.quantity}</li>`; });
        html += '</ul>';
        html += '<h4>Lịch sử</h4><ul>';
        (o.history || []).forEach(h => { html += `<li>${h.status} - ${new Date(h.at).toLocaleString()}</li>`; });
        html += '</ul>';
        if (o.status === 'Processing') html += `<button id='cancelOrderBtn' type='button'>Hủy đơn</button>`;
        html += `<button id='backOrdersBtn' type='button'>Quay lại</button></div>`;
        container.innerHTML = html;
        const backBtn = document.getElementById('backOrdersBtn'); if (backBtn) backBtn.addEventListener('click', () => { document.getElementById('ordersContainer').innerHTML = renderOrdersForUser(getCurrentUser().username); });
        const cancelBtn = document.getElementById('cancelOrderBtn'); if (cancelBtn) cancelBtn.addEventListener('click', () => { cancelOrder(orderId); });
    }

    // ================== FAVORITES ==================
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

    function clearCart() {
        const u = getCurrentUser(); if (!u) { showToast('Bạn phải đăng nhập'); return; }
        if (!confirm('Bạn có muốn xóa toàn bộ giỏ hàng?')) return;
        const cart = getCart().filter(x => x.username !== u.username);
        saveCart(cart);
        renderCart();
    }

    // ADMIN functions
    function renderAdminBooksList() {
        const box = document.getElementById('adminBooksList');
        const list = getBooks();
        box.innerHTML = '';
        const table = document.createElement('table');
        table.innerHTML = '<thead><tr><th>ID</th><th>Tiêu đề</th><th>Tác giả</th><th>Giá</th><th>Hành động</th></tr></thead>';
        const tbody = document.createElement('tbody');
        list.forEach(b=>{
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${b.id}</td><td>${b.title}</td><td>${b.author}</td><td>${formatCurrency(b.price)}</td><td></td>`;
            const td = tr.querySelector('td:last-child');
            const edit = document.createElement('button'); edit.type='button'; edit.innerText='Sửa'; edit.addEventListener('click', ()=>fillAdminForm(b));
            const del = document.createElement('button'); del.type='button'; del.className='btn-danger'; del.innerText='Xóa'; del.addEventListener('click', ()=>deleteBook(b.id));
            td.appendChild(edit); td.appendChild(del);
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        box.appendChild(table);
    }

    function fillAdminForm(book) {
        document.getElementById('bookIdInput').value = book.id;
        document.getElementById('bookTitleInput').value = book.title;
        document.getElementById('bookAuthorInput').value = book.author || '';
        document.getElementById('bookPriceInput').value = book.price || '';
        document.getElementById('bookISBNInput').value = book.isbn || '';
        document.getElementById('bookGenreInput').value = book.genre || '';
        document.getElementById('bookImgInput').value = book.img || '';
    }

    function deleteBook(bookId) {
        if (!confirm('Bạn có muốn xóa cuốn sách?')) return;
        const list = getBooks().filter(b=>b.id!==bookId);
        saveBooks(list);
        // cleanup cart and wishlist
        cleanupInvalidCartItems();
        const wishlist = getWishlist();
        Object.keys(wishlist).forEach(u=>{ wishlist[u] = wishlist[u].filter(id=>id!==bookId); });
        saveWishlist(wishlist);
        renderBooks(); renderAdminBooksList(); renderFavorites();
        showToast('Xóa sách thành công');
    }

    function saveAdminBook(e) {
        e && e.preventDefault();
        const idStr = document.getElementById('bookIdInput').value;
        const title = document.getElementById('bookTitleInput').value.trim();
        if (!title) { showToast('Vui lòng nhập tiêu đề'); return; }
        const author = document.getElementById('bookAuthorInput').value.trim();
        const price = parseFloat(document.getElementById('bookPriceInput').value) || 0;
        const isbn = document.getElementById('bookISBNInput').value.trim();
        const genre = document.getElementById('bookGenreInput').value.trim();
        const img = document.getElementById('bookImgInput').value.trim();
        const list = getBooks();
        if (idStr) {
            const id = parseInt(idStr, 10);
            const idx = list.findIndex(b=>b.id===id);
            if (idx>=0) {
                list[idx] = { ...list[idx], title, author, price, isbn, genre, img };
                saveBooks(list);
                showToast('Cập nhật sách thành công');
            }
        } else {
            const newId = (list.reduce((s,b)=>Math.max(s,b.id), 0) || 0) + 1;
            list.push({ id: newId, title, author, price, isbn, genre, img });
            saveBooks(list);
            showToast('Thêm sách mới thành công');
            document.getElementById('adminBookForm').reset();
        }
        renderBooks(); renderAdminBooksList(); renderHomeFeatured(); renderHeroGallery(); populateFilters();
    }

    // ORDER simulation
    const orderTimers = new Map();
    function startOrderStatusSimulation(orderId) {
        const steps = ['Processing','Preparing','Shipped','Delivered'];
        const ordersArr = getOrders();
        const ordIdx = ordersArr.findIndex(o=>o.id===orderId);
        if (ordIdx < 0) return;
        let stepIndex = 0;
        function advance() {
            const all = getOrders();
            const idx = all.findIndex(x=>x.id===orderId);
            if (idx<0) return;
            stepIndex++;
            if (stepIndex >= steps.length) {
                clearInterval(orderTimers.get(orderId));
                orderTimers.delete(orderId);
                return;
            }
            const newStatus = steps[stepIndex];
            all[idx].status = newStatus;
            all[idx].history = all[idx].history || [];
            all[idx].history.push({ status: newStatus, at: new Date().toISOString() });
            saveOrders(all);
            const u = getCurrentUser();
            if (u && u.username === all[idx].username) {
                showToast(`Đơn ${orderId} đã chuyển sang: ${newStatus}`);
                try { if (Notification && Notification.permission === 'granted') new Notification(`Đơn ${orderId}`, { body: `Trạng thái: ${newStatus}`}); } catch (err) {}
            }
        }
        const timer = setInterval(advance, 5000 + Math.random()*5000);
        orderTimers.set(orderId, timer);
    }

    function cancelOrder(orderId) {
        if (!confirm('Bạn có muốn hủy đơn?')) return;
        const all = getOrders();
        const idx = all.findIndex(x => x.id === orderId);
        if (idx<0) return; if (all[idx].status !== 'Processing') { showToast('Đơn không thể hủy ở trạng thái này'); return; }
        all[idx].status = 'Cancelled'; all[idx].history.push({ status: 'Cancelled', at: new Date().toISOString() });
        saveOrders(all);
        clearInterval(orderTimers.get(orderId)); orderTimers.delete(orderId);
        showToast('Đơn đã bị hủy');
        renderProfile();
    }

    // ================== AUTH ==================
    // Hash password using SubtleCrypto -> hex
    async function hashPassword(password) {
        if (!password) return '';
        const enc = new TextEncoder();
        const data = enc.encode(password);
        try {
            const hashBuffer = await crypto.subtle.digest('SHA-256', data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        } catch (e) {
            // fallback: return plain (not ideal) — but should not happen in modern browsers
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
        if (/[^A-Za-z0-9]/.test(pw)) score++; // extra bonus, but meter max is 4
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
        // clear form
        uEl.value=''; pEl.value=''; pcEl.value=''; eEl.value=''; setPasswordStrength('');
    }

    async function handleLogin() {
        const errEl = document.getElementById('loginError');
        errEl.textContent = '';
        const u = (document.getElementById('loginUsername') || {}).value.trim();
        const p = (document.getElementById('loginPassword') || {}).value || '';
        const users = getUsers();
        // compute hash of entered password
        const pHash = await hashPassword(p);

        // accept either stored passwordHash or legacy plain password
        const user = users.find(x => x.username === u && (x.passwordHash === pHash || x.password === p));
        if (!user) { errEl.textContent = 'Sai tên hoặc mật khẩu'; return; }

        // set current user without exposing password properties
        const safeUser = { username: user.username, email: user.email, role: user.role, name: user.name, phone: user.phone, address: user.address };
        setCurrentUser(safeUser);
        showToast('Đăng nhập thành công');
        showSection('homeSection');
        updateCartCount();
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
        const adminMenu = document.getElementById('adminMenu');
        if (!authMenu || !userMenu) return;
        authMenu.classList.toggle('hidden', !!u);
        if (registerMenu) registerMenu.classList.toggle('hidden', !!u);
        userMenu.classList.toggle('hidden', !u);
        if (favoritesMenu) favoritesMenu.classList.toggle('hidden', !u);
        if (adminMenu) adminMenu.classList.toggle('hidden', !(u && u.role === 'admin'));
        if (u) {
            userMenu.innerText = u.username;
            try { if (window.Notification && Notification.permission === 'default') { Notification.requestPermission(); } } catch (err) {}
        }
    }

    // ================== PROFILE ==================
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
        // make order rows clickable
        document.querySelectorAll('#ordersContainer .order-row').forEach(row => {
            row.addEventListener('click', () => { showOrderDetails(row.dataset.id); });
            row.style.cursor = 'pointer';
        });
    }

    // ================== BIND & INIT ==================
    let contactConfirmed = false; // set true when user clicks confirm contact
    function bindEvents() {
        // search + sort
        const sortSelect = document.getElementById('sortSelect');
        // search input handler will be attached further down (autocomplete + debounced render)
        if (sortSelect) sortSelect.addEventListener('change', () => renderBooks());
        const authorFilterEl = document.getElementById('authorFilter');
        const genreFilterEl = document.getElementById('genreFilter');
        if (authorFilterEl) authorFilterEl.addEventListener('change', () => renderBooks());
        if (genreFilterEl) genreFilterEl.addEventListener('change', () => renderBooks());

        // Apply button for search/sort
        const applyBtn = document.getElementById('applyBtn');
        if (applyBtn) applyBtn.addEventListener('click', () => renderBooks());

        // auth form actions: use form submit handlers and small UX helpers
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

        // Make sure all <a role="link" ...> are focusable and keyboard-usable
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
            const phoneRegex = /^[\d\s()+-]{7,20}$/;
            if (!phone || !phoneRegex.test(phone)) { showToast('Vui lòng nhập số điện thoại hợp lệ'); return; }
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

        // Admin: book management
        const adminForm = document.getElementById('adminBookForm');
        if (adminForm) adminForm.addEventListener('submit', saveAdminBook);
        const newBookBtn = document.getElementById('newBookBtn');
        if (newBookBtn) newBookBtn.addEventListener('click', () => { document.getElementById('adminBookForm').reset(); document.getElementById('bookIdInput').value = ''; });

        // Autocomplete container: populate suggestions
        const auto = document.getElementById('autocomplete');
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', debounce(function(){ showAutocomplete(this.value); renderBooks(); }, 150));
        }
            // hide autocomplete on click outside
            document.addEventListener('click', (e) => {
                const ac = document.getElementById('autocomplete');
                if (!ac) return;
                if (!ac.contains(e.target) && e.target !== searchInput) { ac.classList.add('hidden'); }
            });
    }

    function init() {
        bindEvents();

        // initial section
        showSection('homeSection');

        // Ensure books are present, render initial UI
        initBooksOnStore();
        // ensure an admin user for demo if none
        const users = getUsers();
        if (!users.find(u => u.username === 'admin')) {
            users.push({ username: 'admin', password: 'admin', email: 'admin@example.com', role: 'admin' });
            saveUsers(users);
        }
        populateFilters();
        renderBooks();
        updateAuthUI();
        updateCartCount();

        // If logged in, show profile username
        const u = getCurrentUser();
        if (u) renderProfile();
        // Render featured on home
        renderHomeFeatured();
        // Render hero gallery
        renderHeroGallery();
        // cleanup cart items that reference removed books
        cleanupInvalidCartItems();
        // restore order status timers for in-progress orders
        getOrders().forEach(o => { if (['Processing','Preparing','Shipped'].includes(o.status)) startOrderStatusSimulation(o.id); });
    }

    // Start on DOM ready
    document.addEventListener('DOMContentLoaded', init);

    // Expose a few functions for older inline HTML handlers (keeps backward compatibility)
    window.showSection = showSection;
    window.renderBooks = renderBooks;
    window.addToCart = addToCart;
    window.handleRegister = handleRegister;
    window.handleLogin = handleLogin;
    window.handleLogout = handleLogout;

})();


