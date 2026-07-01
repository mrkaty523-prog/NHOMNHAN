// main.js – Urban Ride
console.log('Urban Ride main.js loaded');

// ---------- DỮ LIỆU XE MÁY ----------
const MANUAL = [
    { id:'m1', tendv:'Honda Wave RSX', anh:'./anh/x1.jpg', tt1:'110cc, 8.2 mã lực, tiết kiệm xăng.', gia:'22000000', category:'Xe số', size:'110cc', serves:'2', type:'manual' },
    { id:'m2', tendv:'Yamaha Sirius', anh:'./anh/x2.jpg', tt1:'115cc, phun xăng điện tử, 9.3 mã lực.', gia:'19500000', category:'Xe số', size:'115cc', serves:'2', type:'manual' },
    { id:'m3', tendv:'Suzuki Axelo', anh:'./anh/x3.jpg', tt1:'125cc, phanh đĩa, mạnh mẽ.', gia:'23500000', category:'Xe số', size:'125cc', serves:'2', type:'manual' },
    { id:'m4', tendv:'Honda Wave Alpha', anh:'./anh/x4.jpg', tt1:'110cc, bền bỉ, giá rẻ.', gia:'18000000', category:'Xe số', size:'110cc', serves:'2', type:'manual' },
    { id:'m5', tendv:'Yamaha Exciter', anh:'./anh/x5.jpg', tt1:'150cc, 17.7 mã lực, thể thao.', gia:'39000000', category:'Xe số', size:'150cc', serves:'2', type:'manual' },

];
const SCOOTER = [
    { id:'s1', tendv:'Honda Vision', anh:'./anh/x7.jpg', tt1:'110cc, tiết kiệm, nhẹ nhàng.', gia:'27000000', category:'Tay ga', size:'110cc', serves:'2', type:'scooter' },
    { id:'s2', tendv:'Yamaha Grande', anh:'./anh/x8.jpg', tt1:'125cc, sang trọng, 11.3 mã lực.', gia:'30500000', category:'Tay ga', size:'125cc', serves:'2', type:'scooter' },
    { id:'s3', tendv:'Honda SH 150i', anh:'./anh/x9.jpg', tt1:'150cc, cao cấp, 16 mã lực.', gia:'68000000', category:'Tay ga', size:'150cc', serves:'2', type:'scooter' },
    { id:'s4', tendv:'Vespa Primavera', anh:'./anh/x10.jpg', tt1:'125cc, phong cách Ý, 11 mã lực.', gia:'55000000', category:'Tay ga', size:'125cc', serves:'2', type:'scooter' },
];
const SPORT = [
    { id:'sp1', tendv:'Yamaha R15', anh:'./anh/x11.jpg', tt1:'155cc, VVA, 19 mã lực.', gia:'65000000', category:'Xe thể thao', size:'155cc', serves:'2', type:'sport' },
    { id:'sp2', tendv:'Honda CBR150R', anh:'./anh/x12.jpg', tt1:'150cc, 17.9 mã lực, khung thể thao.', gia:'72000000', category:'Xe thể thao', size:'150cc', serves:'2', type:'sport' },
];
const BIGBIKE = [
    { id:'b1', tendv:'Ducati Scrambler', anh:'./anh/x13.jpg', tt1:'803cc, L-Twin, 73 mã lực.', gia:'285000000', category:'PKL', size:'803cc', serves:'2', type:'bigbike' },
    { id:'b2', tendv:'Kawasaki Z650', anh:'./anh/x14.jpg', tt1:'649cc, 68 mã lực, naked.', gia:'230000000', category:'PKL', size:'649cc', serves:'2', type:'bigbike' },
];
const ELECTRIC = [
    { id:'e1', tendv:'VinFast Feliz S', anh:'./anh/x15.jpg', tt1:'Điện, 72V, 40Ah, tầm 100km.', gia:'28000000', category:'Xe điện', size:'Điện', serves:'2', type:'electric' },
    { id:'e2', tendv:'Yamaha Neo\'s', anh:'./anh/x16.jpg', tt1:'Điện, 2.4kW, tầm 50km.', gia:'42000000', category:'Xe điện', size:'Điện', serves:'2', type:'electric' },
];

const ALL = [...MANUAL, ...SCOOTER, ...SPORT, ...BIGBIKE, ...ELECTRIC];

// ---------- STATE ----------
let currentCategory = 'all';
let currentPage = 1;
const PER_PAGE = 9;
let filtered = [...ALL];
let isSearching = false;

// ---------- RENDER ----------
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    const start = (currentPage - 1) * PER_PAGE;
    const items = filtered.slice(start, start + PER_PAGE);
    grid.innerHTML = '';
    if (!items.length) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--gray);">
            <i class="fas fa-search" style="font-size:40px;display:block;margin-bottom:12px;"></i>
            Không tìm thấy xe phù hợp
        </div>`;
        return;
    }
    items.forEach(p => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${p.anh}" alt="${p.tendv}" onerror="this.src='./ảnh/default.jpg'" />
            <div class="info">
                <div class="name">${p.tendv}</div>
                <div class="price">${formatPrice(p.gia)} VNĐ</div>
                <div class="actions">
                    <button class="btn-add" data-id="${p.id}"><i class="fas fa-cart-plus"></i> Thêm</button>
                    <button class="btn-view" data-id="${p.id}"><i class="fas fa-eye"></i></button>
                </div>
            </div>
        `;
        card.addEventListener('click', (e) => {
            if (e.target.closest('button')) return;
            localStorage.setItem('selectedProduct', JSON.stringify(p));
            window.location.href = 'product-detail.html';
        });
        card.querySelector('.btn-add').addEventListener('click', (e) => {
            e.stopPropagation();
            addToCart(p, e.target);
        });
        card.querySelector('.btn-view').addEventListener('click', (e) => {
            e.stopPropagation();
            localStorage.setItem('selectedProduct', JSON.stringify(p));
            window.location.href = 'product-detail.html';
        });
        grid.appendChild(card);
    });
    renderPagination();
}

function renderPagination() {
    const total = Math.ceil(filtered.length / PER_PAGE);
    const wrap = document.getElementById('paginationWrap');
    if (total <= 1) { wrap.innerHTML = ''; return; }
    let html = `<button onclick="changePage(${currentPage-1})" ${currentPage===1?'disabled':''}><i class="fas fa-chevron-left"></i></button>`;
    for (let i=1; i<=total; i++) {
        html += `<button onclick="changePage(${i})" class="${i===currentPage?'active':''}">${i}</button>`;
    }
    html += `<button onclick="changePage(${currentPage+1})" ${currentPage===total?'disabled':''}><i class="fas fa-chevron-right"></i></button>`;
    wrap.innerHTML = html;
}

function changePage(p) {
    const total = Math.ceil(filtered.length / PER_PAGE);
    if (p<1 || p>total) return;
    currentPage = p;
    renderProducts();
    window.scrollTo({ top: document.querySelector('.products-section').offsetTop - 80, behavior: 'smooth' });
}
window.changePage = changePage;

// ---------- LỌC ----------
function filterProducts(cat) {
    currentCategory = cat;
    currentPage = 1;
    isSearching = false;
    document.getElementById('searchResults').style.display = 'none';
    document.querySelectorAll('.category-card').forEach(el => el.classList.remove('active'));
    document.querySelector(`.category-card[onclick*="'${cat}'"]`)?.classList.add('active');

    switch(cat) {
        case 'all': filtered = [...ALL]; break;
        case 'manual': filtered = [...MANUAL]; break;
        case 'scooter': filtered = [...SCOOTER]; break;
        case 'sport': filtered = [...SPORT]; break;
        case 'bigbike': filtered = [...BIGBIKE]; break;
        case 'electric': filtered = [...ELECTRIC]; break;
        default: filtered = [...ALL];
    }
    document.getElementById('categoryTitle').textContent = 
        document.querySelector(`.category-card[onclick*="'${cat}'"] span`)?.textContent || 'Tất cả xe';
    renderProducts();
    window.scrollTo({ top: document.querySelector('.products-section').offsetTop - 80, behavior: 'smooth' });
}
window.filterProducts = filterProducts;

// ---------- TÌM KIẾM ----------
function performSearch() {
    const q = document.getElementById('searchInput').value.trim().toLowerCase();
    const resultsDiv = document.getElementById('searchResults');
    if (!q) {
        isSearching = false;
        resultsDiv.style.display = 'none';
        filterProducts(currentCategory);
        return;
    }
    isSearching = true;
    filtered = ALL.filter(p => 
        p.tendv.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.tt1 && p.tt1.toLowerCase().includes(q))
    );
    resultsDiv.style.display = 'block';
    document.getElementById('searchResultCount').textContent = `Tìm thấy ${filtered.length} xe cho "${q}"`;
    currentPage = 1;
    renderProducts();
}
window.performSearch = performSearch;
window.searchProducts = function(e) {
    if (e.key === 'Enter') performSearch();
    else {
        clearTimeout(window._searchTimer);
        window._searchTimer = setTimeout(performSearch, 400);
    }
};

// ---------- GIỎ HÀNG ----------
function addToCart(product, btn) {
    if (!localStorage.getItem('currentUser')) {
        alert('Đăng nhập để thêm giỏ hàng!');
        window.location.href = 'login.html';
        return;
    }
    if (window.cartManager && typeof window.cartManager.addToCart === 'function') {
        window.cartManager.addToCart(product, 1);
    } else {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const exist = cart.find(i => i.id === product.id);
        if (exist) exist.quantity += 1;
        else cart.push({ id:product.id, name:product.tendv, image:product.anh, price:parseInt(product.gia), quantity:1 });
        localStorage.setItem('cart', JSON.stringify(cart));
    }
    if (window.cartManager?.updateCartCount) window.cartManager.updateCartCount();
    else updateBadge();
    btn.innerHTML = '<i class="fas fa-check"></i> Đã thêm';
    setTimeout(() => btn.innerHTML = '<i class="fas fa-cart-plus"></i> Thêm', 1200);
}

function updateBadge() {
    try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const total = cart.reduce((s,i) => s + (i.quantity||0), 0);
        const badge = document.getElementById('cartBadge');
        if (badge) {
            badge.textContent = total > 99 ? '99+' : total;
            badge.style.display = total > 0 ? 'flex' : 'none';
        }
    } catch(e) {}
}
window.updateBadge = updateBadge;

function formatPrice(p) { return Number(p).toLocaleString('vi-VN'); }
window.formatPrice = formatPrice;

// ---------- KHỞI TẠO ----------
document.addEventListener('DOMContentLoaded', function() {
    if (!localStorage.getItem('cart')) localStorage.setItem('cart', JSON.stringify([]));
    filterProducts('all');
    updateBadge();
});