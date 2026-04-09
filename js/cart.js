/**
 * Bella Vita - Shopping Cart Manager
 */

const CartManager = {
    cartKey: 'bellavita_cart',

    getCart() {
        try {
            const cart = localStorage.getItem(this.cartKey);
            return cart ? JSON.parse(cart) : [];
        } catch (e) {
            console.error('Error reading cart:', e);
            return [];
        }
    },

    saveCart(cart) {
        localStorage.setItem(this.cartKey, JSON.stringify(cart));
        this.updateCartUI();
    },

    addToCart(offer) {
        const cart = this.getCart();
        const exists = cart.find(item => item.id === offer.id);
        
        if (exists) {
            exists.quantity = (exists.quantity || 1) + 1;
        } else {
            cart.push({
                id: offer.id,
                title: offer.title,
                price: offer.price,
                image_url: offer.image_url,
                branch_name: offer.branch_name,
                description: offer.description || offer.subtitle || '',
                quantity: 1
            });
        }

        this.saveCart(cart);
        
        if (window.showToast) {
            showToast('تم إضافة العرض للسلة بنجاح ✨');
        } else {
            console.log('Item added to cart');
        }
    },

    updateQuantity(id, delta) {
        let cart = this.getCart();
        const item = cart.find(i => i.id == id);
        if (item) {
            item.quantity = (item.quantity || 1) + delta;
            if (item.quantity < 1) {
                this.removeFromCart(id);
                return;
            }
            this.saveCart(cart);
        }
    },

    removeFromCart(id) {
        let cart = this.getCart();
        cart = cart.filter(item => item.id != id);
        this.saveCart(cart);
    },

    clearCart() {
        localStorage.removeItem(this.cartKey);
        this.updateCartUI();
    },

    getCartTotal() {
        return this.getCart().reduce((total, item) => total + (parseFloat(item.price) * (item.quantity || 1)), 0);
    },

    getItemCount() {
        return this.getCart().reduce((total, item) => total + (item.quantity || 1), 0);
    },

    updateCartUI() {
        const count = this.getItemCount();
        const badges = document.querySelectorAll('.cart-count-badge');
        badges.forEach(badge => {
            if (badge.innerText != count && count > 0) {
                badge.classList.remove('animate-pop');
                void badge.offsetWidth; // trigger reflow
                badge.classList.add('animate-pop');
            }
            
            badge.innerText = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
            
            if (count > 0) {
                badge.classList.add('has-items');
            } else {
                badge.classList.remove('has-items');
            }
        });

        // Update Cart Modal if open
        this.renderCartItems();
    },

    renderCartItems() {
        const container = document.getElementById('cart-items-list');
        if (!container) return;

        const cart = this.getCart();
        const checkoutBtn = document.getElementById('cart-checkout-btn');
        const emptyMsg = document.getElementById('cart-empty-msg');
        const totalPriceEl = document.getElementById('cart-total-price');

        if (cart.length === 0) {
            container.innerHTML = '';
            if (emptyMsg) emptyMsg.style.display = 'block';
            if (checkoutBtn) checkoutBtn.style.display = 'none';
            if (totalPriceEl) totalPriceEl.innerText = '0';
            return;
        }

        if (emptyMsg) emptyMsg.style.display = 'none';
        if (checkoutBtn) checkoutBtn.style.display = 'flex';
        
        container.innerHTML = cart.map(item => `
            <div class="cart-item" style="display:flex; align-items:center; gap:15px; padding:15px; background:rgba(255,255,255,0.03); border-radius:12px; margin-bottom:10px; border:1px solid rgba(255,255,255,0.05);">
                <img src="${item.image_url || 'https://via.placeholder.com/80'}" alt="${item.title}" style="width:60px; height:60px; border-radius:8px; object-fit:cover;">
                <div class="cart-item-info">
                    <h4 style="margin:0; font-size:1rem; color:var(--gold);">${item.title}</h4>
                    <p style="margin:5px 0 0 0; font-size:0.9rem; opacity:0.8;">${item.price} ج.م ${item.quantity > 1 ? `× ${item.quantity}` : ''}</p>
                </div>
                <div style="display:flex; align-items:center; gap:8px; margin-right:auto; background:rgba(255,255,255,0.05); padding:5px 10px; border-radius:20px;">
                     <button class="qty-btn" onclick="CartManager.updateQuantity(${item.id}, -1)" style="background:none; border:none; color:#fff; cursor:pointer; font-size:1.1rem; padding:0 5px;">-</button>
                     <span style="min-width:20px; text-align:center; font-weight:bold;">${item.quantity || 1}</span>
                     <button class="qty-btn" onclick="CartManager.updateQuantity(${item.id}, 1)" style="background:none; border:none; color:#fff; cursor:pointer; font-size:1.1rem; padding:0 5px;">+</button>
                </div>
                <button class="remove-item" onclick="CartManager.removeFromCart(${item.id})" style="background:#ff4d4d; border:none; border-radius:50%; width:32px; height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; transition:0.3s;">
                    <svg viewBox="0 0 448 512" width="14" height="14" fill="white"><path d="M135.2 17.7C140.6 6.8 151.7 0 163.8 0H284.2c12.1 0 23.2 6.8 28.6 17.7L320 32h96c17.7 0 32 14.3 32 32s-14.3 32-32 32H32C14.3 96 0 81.7 0 64S14.3 32 32 32h96l7.2-14.3zM32 128H416V448c0 35.3-28.7 64-64 64H96c-35.3 0-64-28.7-64-64V128zm96 64c-8.8 0-16 7.2-16 16V400c0 8.8 7.2 16 16 16s16-7.2 16-16V208c0-8.8-7.2-16-16-16zm96 0c-8.8 0-16 7.2-16 16V400c0 8.8 7.2 16 16 16s16-7.2 16-16V208c0-8.8-7.2-16-16-16zm96 0c-8.8 0-16 7.2-16 16V400c0 8.8 7.2 16 16 16s16-7.2 16-16V208c0-8.8-7.2-16-16-16z"/></svg>
                </button>
            </div>
        `).join('');

        if (totalPriceEl) {
            totalPriceEl.innerText = this.getCartTotal().toLocaleString();
        }
    },

    toggleCart() {
        const modal = document.getElementById('cart-modal');
        if (!modal) return;
        
        const isShowing = modal.classList.contains('show');
        if (isShowing) {
            modal.classList.remove('show');
            document.body.style.overflow = '';
        } else {
            this.renderCartItems();
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
        }
    }
};

// Initialize UI on load
document.addEventListener('DOMContentLoaded', () => {
    CartManager.updateCartUI();
});
