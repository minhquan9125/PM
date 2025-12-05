// Initialize sample orders if needed
function initializeSampleOrders() {
    const orders = getOrders();
    if (orders && orders.length > 0) return; // Already have orders
    
    const sampleOrders = [
        {
            id: 'ORD001',
            username: 'user1',
            customer: { name: 'Nguyễn Văn A', phone: '0901234567', address: '123 Đường Lê Lợi, Quận 1, TP.HCM' },
            items: [{ bookId: 1, quantity: 1 }, { bookId: 2, quantity: 2 }],
            total: 340000,
            status: 'Processing',
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            isPaid: true,
            history: [
                { status: 'Processing', at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }
            ]
        },
        {
            id: 'ORD002',
            username: 'user2',
            customer: { name: 'Trần Thị B', phone: '0912345678', address: '456 Đường Nguyễn Huệ, Quận 5, TP.HCM' },
            items: [{ bookId: 3, quantity: 1 }],
            total: 90000,
            status: 'Shipping',
            date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            isPaid: true,
            history: [
                { status: 'Processing', at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
                { status: 'Shipping', at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() }
            ]
        },
        {
            id: 'ORD003',
            username: 'user3',
            customer: { name: 'Lê Văn C', phone: '0923456789', address: '789 Đường Tôn Đức Thắng, Quận 7, TP.HCM' },
            items: [{ bookId: 4, quantity: 1 }, { bookId: 5, quantity: 1 }],
            total: 230000,
            status: 'Delivered',
            date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            isPaid: true,
            history: [
                { status: 'Processing', at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
                { status: 'Shipping', at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() },
                { status: 'Delivered', at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() }
            ]
        },
        {
            id: 'ORD004',
            username: 'user1',
            customer: { name: 'Nguyễn Văn A', phone: '0901234567', address: '123 Đường Lê Lợi, Quận 1, TP.HCM' },
            items: [{ bookId: 7, quantity: 2 }],
            total: 190000,
            status: 'Cancelled',
            date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
            isPaid: false,
            history: [
                { status: 'Processing', at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
                { status: 'Cancelled', at: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString() }
            ]
        }
    ];
    
    saveOrders(sampleOrders);
}

// Admin - book management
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

// Order management
function renderOrdersManagement() {
    const container = document.getElementById('ordersTableContainer');
    if (!container) return;
    
    const orders = getOrders();
    const filterStatus = document.getElementById('orderStatusFilter')?.value || '';
    
    let filteredOrders = orders;
    if (filterStatus) {
        filteredOrders = orders.filter(o => o.status === filterStatus);
    }
    
    if (!filteredOrders || filteredOrders.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding:20px; background:#f9f9f9; border-radius:4px;">Không có đơn hàng nào</p>';
        return;
    }
    
    let html = '<table style="width:100%; border-collapse:collapse; margin-bottom:20px;">';
    html += `<thead><tr style="background:#f5f5f5; border-bottom:2px solid #ddd;">
        <th style="padding:12px; text-align:left; font-weight:bold;">Mã Đơn</th>
        <th style="padding:12px; text-align:left; font-weight:bold;">Khách Hàng</th>
        <th style="padding:12px; text-align:left; font-weight:bold;">SĐT</th>
        <th style="padding:12px; text-align:left; font-weight:bold;">Địa chỉ</th>
        <th style="padding:12px; text-align:left; font-weight:bold;">Tổng Tiền</th>
        <th style="padding:12px; text-align:left; font-weight:bold;">Trạng Thái</th>
        <th style="padding:12px; text-align:center; font-weight:bold;">Hành Động</th>
    </tr></thead><tbody>`;
    
    filteredOrders.forEach((order, idx) => {
        const statusColor = getStatusColor(order.status);
        const customerName = order.customer?.name || order.username || 'N/A';
        const customerPhone = order.customer?.phone || 'N/A';
        const customerAddress = order.customer?.address || 'N/A';
        const formattedTotal = formatCurrency(order.total);
        const rowBg = idx % 2 === 0 ? '#fff' : '#f9f9f9';
        
        html += `<tr style="background:${rowBg}; border-bottom:1px solid #ddd;">
            <td style="padding:12px;">${order.id}</td>
            <td style="padding:12px;">${customerName}</td>
            <td style="padding:12px;">${customerPhone}</td>
            <td style="padding:12px; max-width:200px; word-wrap:break-word;">${customerAddress}</td>
            <td style="padding:12px;">${formattedTotal}</td>
            <td style="padding:12px;">
                <span style="background:${statusColor}; color:white; padding:6px 12px; border-radius:4px; font-size:12px; font-weight:bold; display:inline-block;">
                    ${order.status}
                </span>
            </td>
            <td style="padding:12px; text-align:center;">
                <button type="button" class="btn" style="background:#1e88e5; color:white; border:none; padding:6px 12px; border-radius:4px; cursor:pointer; font-size:12px;" onclick="showOrderDetail('${order.id}')">Xem Chi Tiết</button>
            </td>
        </tr>`;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

function getStatusColor(status) {
    const colors = {
        'Processing': '#ff9800',
        'Shipping': '#2196f3',
        'Delivered': '#4caf50',
        'Cancelled': '#f44336'
    };
    return colors[status] || '#999';
}

function showOrderDetail(orderId) {
    const orders = getOrders();
    const order = orders.find(o => o.id === orderId);
    
    if (!order) {
        showToast('Không tìm thấy đơn hàng');
        return;
    }
    
    const modal = document.getElementById('orderDetailModal');
    const detailContent = document.getElementById('orderDetailContent');
    const modalTitle = document.getElementById('modalOrderTitle');
    
    modalTitle.textContent = `Chi tiết đơn hàng ${order.id}`;
    
    // Build order items HTML
    let itemsHtml = '<table style="width:100%; border-collapse:collapse;"><thead><tr style="background:#f5f5f5; border-bottom:1px solid #ddd;"><th style="padding:10px; text-align:left;">Sách</th><th style="padding:10px; text-align:center;">Số Lượng</th><th style="padding:10px; text-align:right;">Giá</th><th style="padding:10px; text-align:right;">Tổng</th></tr></thead><tbody>';
    
    order.items.forEach(item => {
        const book = getBookById(item.bookId);
        const bookTitle = book ? book.title : 'Sách không tồn tại';
        const bookPrice = book ? book.price : 0;
        const itemTotal = bookPrice * item.quantity;
        itemsHtml += `<tr style="border-bottom:1px solid #eee;"><td style="padding:10px;">${bookTitle}</td><td style="padding:10px; text-align:center;">${item.quantity}</td><td style="padding:10px; text-align:right;">${formatCurrency(bookPrice)}</td><td style="padding:10px; text-align:right;">${formatCurrency(itemTotal)}</td></tr>`;
    });
    
    itemsHtml += '</tbody></table>';
    
    // Build history HTML
    let historyHtml = '<div style="background:#f9f9f9; padding:10px; border-radius:4px; margin-top:10px;">';
    if (order.history && order.history.length > 0) {
        historyHtml += '<strong>Lịch sử trạng thái:</strong><ul style="margin:10px 0; padding-left:20px;">';
        order.history.forEach(h => {
            const date = new Date(h.at).toLocaleString('vi-VN');
            historyHtml += `<li>${h.status} - ${date}</li>`;
        });
        historyHtml += '</ul>';
    } else {
        historyHtml += '<strong>Lịch sử trạng thái:</strong><p style="margin:5px 0;">Không có lịch sử</p>';
    }
    historyHtml += '</div>';
    
    detailContent.innerHTML = `
        <div style="margin-bottom:20px;">
            <h3 style="margin:10px 0 5px 0;">Thông tin khách hàng</h3>
            <table style="width:100%; border:none;">
                <tr><td style="padding:5px; width:150px; font-weight:bold;">Họ và tên:</td><td style="padding:5px;">${order.customer?.name || 'N/A'}</td></tr>
                <tr><td style="padding:5px; font-weight:bold;">Số điện thoại:</td><td style="padding:5px;">${order.customer?.phone || 'N/A'}</td></tr>
                <tr><td style="padding:5px; font-weight:bold;">Địa chỉ:</td><td style="padding:5px;">${order.customer?.address || 'N/A'}</td></tr>
            </table>
        </div>
        
        <div style="margin-bottom:20px;">
            <h3 style="margin:10px 0 5px 0;">Sách trong đơn hàng</h3>
            ${itemsHtml}
        </div>
        
        <div style="margin-bottom:20px;">
            <h3 style="margin:10px 0 5px 0;">Thông tin đơn hàng</h3>
            <table style="width:100%; border:none;">
                <tr><td style="padding:5px; width:150px; font-weight:bold;">Mã đơn:</td><td style="padding:5px;">${order.id}</td></tr>
                <tr><td style="padding:5px; font-weight:bold;">Ngày đặt:</td><td style="padding:5px;">${new Date(order.date).toLocaleString('vi-VN')}</td></tr>
                <tr><td style="padding:5px; font-weight:bold;">Tổng tiền:</td><td style="padding:5px; font-weight:bold; color:#d32f2f;">${formatCurrency(order.total)}</td></tr>
                <tr><td style="padding:5px; font-weight:bold;">Trạng thái hiện tại:</td><td style="padding:5px;"><span style="background:${getStatusColor(order.status)}; color:white; padding:4px 8px; border-radius:3px; font-size:12px; font-weight:bold;">${order.status}</span></td></tr>
            </table>
        </div>
        
        ${historyHtml}
    `;
    
    // Set up status change
    const statusSelect = document.getElementById('statusChangeSelect');
    statusSelect.value = '';
    statusSelect.onchange = null;
    statusSelect.addEventListener('change', () => {
        const newStatus = statusSelect.value;
        if (newStatus) {
            if (confirm(`Bạn có chắc muốn thay đổi trạng thái từ "${order.status}" sang "${newStatus}"?`)) {
                updateOrderStatus(orderId, newStatus);
                statusSelect.value = '';
                showOrderDetail(orderId);
            } else {
                statusSelect.value = '';
            }
        }
    });
    
    // Show modal
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
}

function updateOrderStatus(orderId, newStatus) {
    const orders = getOrders();
    const orderIdx = orders.findIndex(o => o.id === orderId);
    
    if (orderIdx < 0) {
        showToast('Không tìm thấy đơn hàng');
        return;
    }
    
    const order = orders[orderIdx];
    order.status = newStatus;
    
    if (!order.history) {
        order.history = [];
    }
    
    order.history.push({
        status: newStatus,
        at: new Date().toISOString()
    });
    
    saveOrders(orders);
    showToast(`Cập nhật trạng thái thành công: ${newStatus}`);
    renderOrdersManagement();
}

