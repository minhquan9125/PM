// Utility helpers - toast, formatting, debounce, image loading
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

function setImageWithFallback(imgEl, pathOrBase) {
    const placeholder = 'https://via.placeholder.com/200x180?text=Book';
    let candidates = [];
    if (Array.isArray(pathOrBase)) candidates = pathOrBase.slice();
    else if (typeof pathOrBase === 'string') {
        const hasExt = /\.\w+$/.test(pathOrBase);
        if (hasExt) {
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
    imgEl.src = candidates[0];
}
