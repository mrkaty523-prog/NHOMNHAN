// product-detail.js – Urban Ride
console.log('product-detail.js loaded');

// Lấy dữ liệu sản phẩm từ localStorage (đã được lưu từ main.js)
let currentProduct = null;
let allProducts = [];

// Hàm format giá
function formatPrice(price) {
    return Number(price).toLocaleString('vi-VN');
}
window.formatPrice = formatPrice;

// Tải dữ liệu sản phẩm từ main.js (nếu có thể)
// Hoặc dùng dữ liệu mặc định (fallback)
function getAllProducts() {
    // Nếu window.ALL_PRODUCTS đã được định nghĩa từ main.js, dùng nó
    if (window.ALL_PRODUCTS && Array.isArray(window.ALL_PRODUCTS)) {
        return window.ALL_PRODUCTS;
    }
    // Fallback: tạo dữ liệu mẫu (chỉ để demo)
    return [
        { id:'m1', tendv:'Honda Wave RSX', anh:'./ảnh/manual1.jpg', tt1:'110cc, 8.2 mã lực, tiết kiệm xăng.', gia:'22000000', category:'Xe số', size:'110cc', serves:'2', type:'manual' },
        { id:'s1', tendv:'Honda Vision', anh:'./ảnh/scooter1.jpg', tt1:'110cc, tiết kiệm, nhẹ nhàng.', gia:'27000000', category:'Tay ga', size:'110cc', serves:'2', type:'scooter' },
        { id:'sp1', tendv:'Yamaha R15', anh:'./ảnh/sport1.jpg', tt1:'155cc, VVA, 19 mã lực.', gia:'65000000', category:'Xe thể thao', size:'155cc', serves:'2', type:'sport' },
        { id:'b1', tendv:'Ducati Scrambler', anh:'./ảnh/big1.jpg', tt1:'803cc, L-Twin, 73 mã lực.', gia:'285000000', category:'PKL', size:'803cc', serves:'2', type:'bigbike' },
        { id:'e1', tendv:'VinFast Feliz S', anh:'./ảnh/electric1.jpg', tt1:'Điện, 72V, 40Ah, tầm 100km.', gia:'28000000', category:'Xe điện', size:'Điện', serves:'2', type:'electric' },
    ];
}

// Render chi tiết sản phẩm
function renderDetail(product) {
    const container = document.getElementById('productDetailContent');
    if (!container) return;

    // Cập nhật breadcrumb
    document.getElementById('breadcrumbName').textContent = product.tendv;

    container.innerHTML = `
        <div class="detail-image">
            <img src="${product.anh}" alt="${product.tendv}" onerror="this.src='./ảnh/default.jpg'" />
            <div class="badge">${product.category}</div>
        </div>
        <div class="detail-info">
            <span class="detail-category">${product.category}</span>
            <h1>${product.tendv}</h1>
            <div class="detail-price">${formatPrice(product.gia)} VNĐ</div>
            <div class="detail-meta">
                <span><i class="fas fa-weight"></i> ${product.size || 'N/A'}</span>
                <span><i class="fas fa-users"></i> ${product.serves || '2'} người</span>
                <span><i class="fas fa-tag"></i> ${product.type || 'Xe'}</span>
            </div>
            <p class="detail-desc">${product.tt1 || 'Mô tả chi tiết đang được cập nhật...'}</p>
            <div class="detail-actions">
                <button class="btn-primary" id="btnAddToCart"><i class="fas fa-cart-plus"></i> Thêm giỏ</button>
                <button class="btn-outline-dark" id="btnBuyNow"><i class="fas fa-bolt"></i> Mua ngay</button>
            </div>
        </div>
    `;

    // Gán sự kiện cho nút
    document.getElementById('btnAddToCart').addEventListener('click', function() {
        addToCartFromDetail(product, this);
    });
    document.getElementById('btnBuyNow').addEventListener('click', function() {
        buyNowFromDetail(product);
    });
}

// Thêm vào giỏ
function addToCartFromDetail(product, btn) {
    if (!product) return;
    if (!localStorage.getItem('currentUser')) {
        alert('Vui lòng đăng nhập để thêm giỏ hàng!');
        window.location.href = 'login.html';
        return;
    }

    // Sử dụng cartManager nếu có
    if (window.cartManager && typeof window.cartManager.addToCart === 'function') {
        window.cartManager.addToCart(product, 1);
    } else {
        // Fallback
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const exist = cart.find(item => item.id === product.id);
        if (exist) {
            exist.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                name: product.tendv,
                image: product.anh,
                price: parseInt(product.gia),
                quantity: 1,
                category: product.category || 'Xe'
            });
        }
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    // Cập nhật badge
    if (window.updateBadge) window.updateBadge();
    else if (window.cartManager?.updateCartCount) window.cartManager.updateCartCount();

    // Hiệu ứng nút
    if (btn) {
        btn.innerHTML = '<i class="fas fa-check"></i> Đã thêm';
        btn.style.background = '#28a745';
        setTimeout(() => {
            btn.innerHTML = '<i class="fas fa-cart-plus"></i> Thêm giỏ';
            btn.style.background = '';
        }, 1500);
    }
    alert('Đã thêm "' + product.tendv + '" vào giỏ hàng!');
}

// Mua ngay
function buyNowFromDetail(product) {
    addToCartFromDetail(product, null);
    setTimeout(() => {
        window.location.href = 'sop.html';
    }, 500);
}

// Hiển thị sản phẩm liên quan
function renderRelated(product) {
    const grid = document.getElementById('relatedGrid');
    if (!grid) return;

    // Lấy tất cả sản phẩm cùng loại (trừ sản phẩm hiện tại)
    const all = getAllProducts();
    const related = all
        .filter(p => p.type === product.type && p.id !== product.id)
        .slice(0, 4);

    if (related.length === 0) {
        grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--gray);">Không có xe cùng loại.</p>';
        return;
    }

    grid.innerHTML = related.map(p => `
        <div class="related-card" onclick="viewProduct('${p.id}')">
            <img src="${p.anh}" alt="${p.tendv}" onerror="this.src='./ảnh/default.jpg'" />
            <div class="info">
                <div class="name">${p.tendv}</div>
                <div class="price">${formatPrice(p.gia)} VNĐ</div>
            </div>
        </div>
    `).join('');
}

// Chuyển sang chi tiết sản phẩm khác
function viewProduct(id) {
    // Tìm sản phẩm trong danh sách
    const all = getAllProducts();
    const product = all.find(p => p.id === id);
    if (product) {
        localStorage.setItem('selectedProduct', JSON.stringify(product));
        window.location.href = 'product-detail.html';
    }
}
window.viewProduct = viewProduct;

// Khởi tạo trang
function initDetail() {
    // Lấy sản phẩm từ localStorage
    const stored = localStorage.getItem('selectedProduct');
    if (stored) {
        try {
            currentProduct = JSON.parse(stored);
        } catch (e) {
            currentProduct = null;
        }
    }

    // Nếu không có, dùng sản phẩm mặc định
    if (!currentProduct) {
        const all = getAllProducts();
        currentProduct = all[0] || {
            id: 'default',
            tendv: 'Xe mẫu',
            anh: './ảnh/default.jpg',
            tt1: 'Thông tin chi tiết đang cập nhật.',
            gia: '0',
            category: 'Xe',
            size: 'N/A',
            serves: '2',
            type: 'default'
        };
    }

    // Render chi tiết
    renderDetail(currentProduct);
    // Render sản phẩm liên quan
    renderRelated(currentProduct);
}

// Chạy khi DOM sẵn sàng
document.addEventListener('DOMContentLoaded', initDetail);

// Export để dùng trong HTML onclick
window.addToCartFromDetail = addToCartFromDetail;
window.buyNowFromDetail = buyNowFromDetail;