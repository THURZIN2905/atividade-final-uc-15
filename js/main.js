const App = {
    state: {
        products: [],
        cart: JSON.parse(localStorage.getItem('futmarck_cart')) || [],
        categories: ['homem', 'mulher', 'criancas', 'lancamentos']
    },

    init() {
        this.loadProducts();
        this.setupEventListeners();
        this.renderIntro();
        this.updateCartCount();
        this.handleNavigation();
    },

    loadProducts() {
        // Banco de Dados Premium com Imagens Reais da Nike
        const baseProducts = [
            { id: 1, name: 'Nike Phantom GX II Elite FG', price: 1899.90, category: 'homem', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80' },
            { id: 2, name: 'Nike Mercurial Superfly 9 Elite', price: 2299.90, category: 'homem', img: 'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?auto=format&fit=crop&w=600&q=80' },
            { id: 3, name: 'Nike Tiempo Legend 10 Elite', price: 1699.90, category: 'homem', img: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80' },
            { id: 4, name: 'Nike Phantom Luna II Elite', price: 2099.90, category: 'mulher', img: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80' },
            { id: 5, name: 'Nike Mercurial Vapor 15 Academy', price: 799.90, category: 'homem', img: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=600&q=80' },
            { id: 6, name: 'Nike Jr. Mercurial Superfly 9', price: 599.90, category: 'criancas', img: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=600&q=80' }
        ];

        // Gerar 60 produtos com variação para preencher o site
        this.state.products = Array.from({ length: 60 }, (_, i) => ({
            ...baseProducts[i % baseProducts.length],
            id: i + 1,
            name: `${baseProducts[i % baseProducts.length].name} v${i + 1}`,
            price: baseProducts[i % baseProducts.length].price + (i * 2) // Variar preço para filtros
        }));

        const customProducts = JSON.parse(localStorage.getItem('futmarck_custom_products')) || [];
        this.state.products = [...customProducts, ...this.state.products];
    },

    renderIntro() {
        const intro = document.getElementById('intro');
        if (!intro) return;

        // Verificar se a intro já foi exibida nesta sessão
        if (sessionStorage.getItem('futmarck_intro_shown')) {
            intro.style.display = 'none';
            return;
        }

        setTimeout(() => {
            intro.style.opacity = '0';
            intro.style.visibility = 'hidden';
            sessionStorage.setItem('futmarck_intro_shown', 'true');
            setTimeout(() => intro.remove(), 800);
        }, 2800);
    },

    setupEventListeners() {
        // Cart Toggle
        const cartBtn = document.getElementById('cart-btn');
        const cartSidebar = document.getElementById('cart-sidebar');
        const overlay = document.getElementById('overlay');
        const closeCart = document.getElementById('close-cart');

        const toggleCart = () => {
            cartSidebar.classList.toggle('active');
            overlay.classList.toggle('active');
            if (cartSidebar.classList.contains('active')) this.renderCart();
        };

        if (cartBtn) cartBtn.addEventListener('click', toggleCart);
        if (closeCart) closeCart.addEventListener('click', toggleCart);
        if (overlay) overlay.addEventListener('click', toggleCart);

        // Hamburger Menu Toggle
        const menuToggle = document.getElementById('menu-toggle');
        const mobileNav = document.getElementById('mobile-nav');

        if (menuToggle) {
            menuToggle.addEventListener('click', () => {
                mobileNav.classList.toggle('active');
                menuToggle.classList.toggle('active');
                const spans = menuToggle.querySelectorAll('span');
                if (menuToggle.classList.contains('active')) {
                    spans[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
                    spans[1].style.opacity = '0';
                    spans[2].style.transform = 'rotate(-45deg) translate(5px, -6px)';
                } else {
                    spans[0].style.transform = 'none';
                    spans[1].style.opacity = '1';
                    spans[2].style.transform = 'none';
                }
            });
        }

        // Filter Mobile Toggle
        const filterBtn = document.getElementById('filter-btn-mobile');
        const closeFilter = document.getElementById('close-filter');
        const filterSidebar = document.querySelector('.filters-sidebar');

        if (filterBtn) {
            filterBtn.addEventListener('click', () => {
                filterSidebar.classList.add('active');
                overlay.classList.add('active');
            });
        }

        if (closeFilter) {
            closeFilter.addEventListener('click', () => {
                filterSidebar.classList.remove('active');
                overlay.classList.remove('active');
            });
        }

        // Accessibility: Keyboard support
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (cartSidebar?.classList.contains('active')) toggleCart();
                if (mobileNav?.classList.contains('active')) menuToggle.click();
            }
        });
    },

    renderProducts(filter = 'all') {
        const grid = document.getElementById('products-grid');
        if (!grid) return;

        const filtered = filter === 'all' 
            ? this.state.products 
            : this.state.products.filter(p => p.category === filter);

        grid.innerHTML = filtered.map(product => `
            <article class="product-card" aria-label="${product.name}">
                <a href="html/product-details.html?id=${product.id}" class="img-wrapper">
                    <img src="${product.img}" alt="${product.name}" loading="lazy">
                </a>
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p>${product.category.toUpperCase()}</p>
                    <p class="product-price">R$ ${product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    <button class="btn btn-outline" style="width:100%; margin-top:10px" onclick="App.addToCart(${product.id})">
                        Adicionar ao Carrinho
                    </button>
                </div>
            </article>
        `).join('');

        const countEl = document.getElementById('product-count');
        if (countEl) countEl.innerText = `${filtered.length} Produtos`;
    },

    addToCart(id) {
        const product = this.state.products.find(p => p.id === id);
        if (!product) return;

        const existing = this.state.cart.find(item => item.id === id);
        if (existing) {
            existing.quantity += 1;
        } else {
            this.state.cart.push({ ...product, quantity: 1 });
        }

        this.saveCart();
        this.updateCartCount();
        alert(`${product.name} adicionado!`);
    },

    saveCart() {
        localStorage.setItem('futmarck_cart', JSON.stringify(this.state.cart));
    },

    updateCartCount() {
        const count = this.state.cart.reduce((acc, item) => acc + item.quantity, 0);
        const el = document.getElementById('cart-count');
        if (el) el.innerText = count;
    },

    renderCart() {
        const container = document.getElementById('cart-items');
        const paypalContainer = document.getElementById('paypal-button-container');
        if (!container) return;

        if (this.state.cart.length === 0) {
            container.innerHTML = '<p style="text-align:center; margin-top:40px; color:#757575">Seu carrinho está vazio.</p>';
            document.getElementById('cart-total').innerText = 'R$ 0,00';
            if (paypalContainer) paypalContainer.style.display = 'none';
            return;
        }

        container.innerHTML = this.state.cart.map((item, index) => `
            <div class="cart-item" style="display:flex; gap:15px; margin-bottom:20px; border-bottom:1px solid #eee; padding-bottom:15px">
                <img src="${item.img}" style="width:80px; height:80px; object-fit:cover; background:#f5f5f5">
                <div style="flex:1">
                    <h4 style="font-size:14px">${item.name}</h4>
                    <p style="font-size:12px; color:#757575">Qtd: ${item.quantity}</p>
                    <p style="font-weight:600">R$ ${(item.price * item.quantity).toFixed(2)}</p>
                    <button onclick="App.removeFromCart(${index})" style="background:none; border:none; color:red; cursor:pointer; font-size:11px; text-decoration:underline">Remover</button>
                </div>
            </div>
        `).join('');

        const total = this.state.cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        document.getElementById('cart-total').innerText = `R$ ${total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
        
        if (paypalContainer) {
            paypalContainer.style.display = 'block';
            this.initPayPal(total);
        }
    },

    initPayPal(total) {
        const container = document.getElementById('paypal-button-container');
        if (!container || container.innerHTML !== '') return;

        paypal.Buttons({
            createOrder: (data, actions) => {
                return actions.order.create({
                    purchase_units: [{
                        amount: { value: total.toFixed(2) }
                    }]
                });
            },
            onApprove: (data, actions) => {
                return actions.order.capture().then(details => {
                    alert('Pagamento aprovado por ' + details.payer.name.given_name);
                    this.state.cart = [];
                    this.saveCart();
                    this.updateCartCount();
                    window.location.reload();
                });
            }
        }).render('#paypal-button-container');
    },

    removeFromCart(index) {
        this.state.cart.splice(index, 1);
        this.saveCart();
        this.updateCartCount();
        this.renderCart();
    },

    handleNavigation() {
        const params = new URLSearchParams(window.location.search);
        const cat = params.get('cat') || 'all';
        this.renderProducts(cat);
        this.setupFilters();

        // Admin Secret Key
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.code === 'KeyX') {
                window.location.href = 'html/admin-dashboard.html';
            }
        });
    },

    setupFilters() {
        const filters = document.querySelectorAll('.filter-checkbox');
        filters.forEach(f => {
            f.addEventListener('change', () => this.applyFilters());
        });
    },

    applyFilters() {
        const selectedCategories = Array.from(document.querySelectorAll('.cat-filter:checked')).map(cb => cb.value);
        const selectedPrices = Array.from(document.querySelectorAll('.price-filter:checked')).map(cb => cb.value);
        
        let filtered = this.state.products;

        if (selectedCategories.length > 0) {
            filtered = filtered.filter(p => selectedCategories.includes(p.category));
        }

        if (selectedPrices.length > 0) {
            filtered = filtered.filter(p => {
                return selectedPrices.some(range => {
                    const [min, max] = range.split('-').map(Number);
                    if (max) return p.price >= min && p.price <= max;
                    return p.price >= min;
                });
            });
        }

        this.renderFilteredProducts(filtered);
    },

    renderFilteredProducts(products) {
        const grid = document.getElementById('products-grid');
        if (!grid) return;

        grid.innerHTML = products.map(product => `
            <article class="product-card">
                <a href="html/product-details.html?id=${product.id}" class="img-wrapper">
                    <img src="${product.img}" alt="${product.name}" loading="lazy">
                </a>
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p>${product.category.toUpperCase()}</p>
                    <p class="product-price">R$ ${product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    <button class="btn btn-outline" style="width:100%; margin-top:10px" onclick="App.addToCart(${product.id})">
                        Adicionar ao Carrinho
                    </button>
                </div>
            </article>
        `).join('');

        const countEl = document.getElementById('product-count');
        if (countEl) countEl.innerText = `${products.length} Produtos`;
    },

    handleGoogleLogin(response) {
        const data = this.decodeJwt(response.credential);
        alert(`Bem-vindo, ${data.name}!`);
        localStorage.setItem('user', JSON.stringify(data));
        window.location.reload();
    },

    decodeJwt(token) {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(window.atob(base64));
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());
