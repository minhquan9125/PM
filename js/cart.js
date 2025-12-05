// Cart management - add, remove, checkout, orders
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

        const qtyCell = tr.querySelector('.qty-cell');
        const minus = document.createElement('button'); minus.type = 'button'; minus.innerText = '-';
        const span = document.createElement('span'); span.style.margin = '0 8px'; span.innerText = item.quantity;
        const plus = document.createElement('button'); plus.type = 'button'; plus.innerText = '+';
        minus.addEventListener('click', () => changeQty(b.id, -1));
        plus.addEventListener('click', () => changeQty(b.id, 1));
        qtyCell.appendChild(minus);
        qtyCell.appendChild(span);
        qtyCell.appendChild(plus);

        const delCell = tr.querySelector('td:last-child');
        const delBtn = document.createElement('button'); delBtn.type = 'button'; delBtn.className = 'btn-danger'; delBtn.innerText = 'Xóa';
        delBtn.addEventListener('click', () => removeItem(b.id));
        delCell.appendChild(delBtn);

        tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    box.innerHTML = '';
    box.appendChild(table);

    if (u) {
        document.getElementById('checkoutName').value = u.name || u.username || '';
        document.getElementById('checkoutPhone').value = u.phone || '';
        document.getElementById('checkoutAddress').value = u.address || '';
    }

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

function clearCart() {
    const u = getCurrentUser(); if (!u) { showToast('Bạn phải đăng nhập'); return; }
    if (!confirm('Bạn có muốn xóa toàn bộ giỏ hàng?')) return;
    const cart = getCart().filter(x => x.username !== u.username);
    saveCart(cart);
    renderCart();
}

async function authorizePayment(total) {
    return new Promise((resolve, reject) => {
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

    const name = (document.getElementById('checkoutName') || {}).value || '';
    const phone = (document.getElementById('checkoutPhone') || {}).value || '';
    const address = (document.getElementById('checkoutAddress') || {}).value || '';
    if (!name || name.length < 3) { showToast('Vui lòng nhập họ tên hợp lệ'); return; }
    const phoneRegex = /^\d{7,12}$/;
    if (!phone || !phoneRegex.test(phone)) { showToast('Số điện thoại phải chỉ chứa các chữ số, từ 7 đến 12 số'); return; }
    if (!address || address.length < 6) { showToast('Vui lòng nhập địa chỉ nhận hàng'); return; }

    const orderItems = cart.map(item => ({ bookId: item.bookId, quantity: item.quantity }));
    let total = 0;
    orderItems.forEach(it => { const b = getBooks().find(x=>x.id===it.bookId); total += b.price * it.quantity; });

    authorizePayment(total).then(res => {
        const orders = getOrders();
        const orderId = 'ORD' + Date.now().toString(36);
        orders.push({ id: orderId, username: u.username, items: orderItems, total, status: 'Processing', date: new Date().toISOString(), customer: { name, phone, address }, history: [{ status: 'Processing', at: new Date().toISOString() }], isPaid: true });
        saveOrders(orders);

        let allCart = getCart().filter(i => i.username !== u.username);
        saveCart(allCart);

        showToast('Thanh toán thành công. Đơn hàng đang xử lý.');
        renderCart();
        renderProfile();
        renderOrderConfirmation(orderId);
        showSection('orderConfirmationSection');
        startOrderStatusSimulation(orderId);
    }).catch(err => { showToast(err.message || 'Thanh toán thất bại'); });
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
