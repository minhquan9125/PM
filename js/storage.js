// Storage utilities - all localStorage operations
const LS_BOOKS = 'BOOKS';
const LS_WISHLIST = 'WISHLIST';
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

function getCart() { return JSON.parse(localStorage.getItem(LS_CART) || "[]"); }
function saveCart(c) { localStorage.setItem(LS_CART, JSON.stringify(c)); updateCartCount(); }

function getOrders() { return JSON.parse(localStorage.getItem(LS_ORDERS) || "[]"); }
function saveOrders(o) { localStorage.setItem(LS_ORDERS, JSON.stringify(o)); }

function getBooks() { return JSON.parse(localStorage.getItem(LS_BOOKS) || '[]'); }
function saveBooks(b) { localStorage.setItem(LS_BOOKS, JSON.stringify(b)); }

function getWishlist() { return JSON.parse(localStorage.getItem(LS_WISHLIST) || '{}'); }
function saveWishlist(w) { localStorage.setItem(LS_WISHLIST, JSON.stringify(w)); }

function getBookById(id) { return getBooks().find(b=>b.id===id); }

function initBooksOnStore() {
    if (!localStorage.getItem(LS_BOOKS)) {
        saveBooks(defaultBooks);
    }
}

function cleanupInvalidCartItems() {
    const validBookIds = new Set(getBooks().map(b => b.id));
    let cart = getCart();
    const cleaned = cart.filter(item => validBookIds.has(item.bookId));
    if (cleaned.length !== cart.length) {
        saveCart(cleaned);
    }
}
