// Global cart array
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Product data
const products = {
    'Кристальная Элегантность': { price: 45.00, emoji: '💎' },
    'Гармония Природы': { price: 38.00, emoji: '🌿' },
    'Звездная Мечта': { price: 52.00, emoji: '✨' },
    'Цветочное Очарование': { price: 42.00, emoji: '🌸' }
};

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, cart items:', cart);
    initializeApp();
});

function initializeApp() {
    updateCartCount();
    setupEventListeners();
    
    // Check if we're on cart page
    if (document.getElementById('cartItems')) {
        console.log('Initializing cart page...');
        initializeCartPage();
    }
}

function setupEventListeners() {
    // Add to cart buttons
    const addToCartButtons = document.querySelectorAll('.btn-add-to-cart');
    console.log('Found add to cart buttons:', addToCartButtons.length);
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productName = this.getAttribute('data-product');
            console.log('Adding to cart:', productName);
            addToCart(productName);
        });
    });

    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('a[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Mobile menu toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }

    // Contact form
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Спасибо за ваше сообщение! Мы свяжемся с вами в ближайшее время.');
            this.reset();
        });
    }
}

// Cart functions
function addToCart(productName) {
    console.log('Adding product to cart:', productName);
    cart.push({ name: productName });
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    // Show success message
    const button = event.target;
    const originalText = button.textContent;
    button.textContent = 'Добавлено!';
    button.style.background = 'linear-gradient(45deg, #27ae60, #2ecc71)';
    
    setTimeout(() => {
        button.textContent = originalText;
        button.style.background = 'linear-gradient(45deg, #667eea, #764ba2)';
    }, 1500);
}

function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        cartCount.textContent = cart.length;
        console.log('Updated cart count:', cart.length);
    }
}

// Cart page functions
function initializeCartPage() {
    console.log('Cart page initialized, cart items:', cart);
    updateCartDisplay();
    updateCartCount();
}

function updateCartDisplay() {
    const cartItemsContainer = document.getElementById('cartItems');
    const cartSummary = document.getElementById('cartSummary');
    
    console.log('Updating cart display, cart items:', cart);
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-bag"></i>
                <h3>Ваша корзина пуста</h3>
                <p>Похоже, вы еще не добавили браслеты в корзину.</p>
                <a href="index.html#products" class="continue-shopping">Продолжить покупки</a>
            </div>
        `;
        cartSummary.style.display = 'none';
        return;
    }
    
    cartSummary.style.display = 'block';
    
    // Group items by name and count quantities
    const groupedItems = {};
    cart.forEach(item => {
        console.log('Processing cart item:', item);
        if (groupedItems[item.name]) {
            groupedItems[item.name].quantity += 1;
        } else {
            groupedItems[item.name] = { ...item, quantity: 1 };
        }
    });
    
    console.log('Grouped items:', groupedItems);
    
    cartItemsContainer.innerHTML = Object.values(groupedItems).map(item => {
        console.log('Rendering item:', item, 'Product data:', products[item.name]);
        return `
            <div class="cart-item" data-name="${item.name}">
                <div class="item-image">${products[item.name]?.emoji || '💎'}</div>
                <div class="item-details">
                    <h3>${item.name}</h3>
                    <div class="item-price">${(products[item.name]?.price || 0).toFixed(2)} AZN</div>
                </div>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateQuantity('${item.name}', -1)">-</button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity('${item.name}', 1)">+</button>
                </div>
                <button class="remove-btn" onclick="removeItem('${item.name}')">Удалить</button>
            </div>
        `;
    }).join('');
    
    updateSummary();
}

function updateQuantity(itemName, change) {
    if (change > 0) {
        // Add item
        cart.push({ name: itemName });
    } else {
        // Remove one instance of item
        const index = cart.findIndex(item => item.name === itemName);
        if (index > -1) {
            cart.splice(index, 1);
        }
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
    updateCartCount();
}

function removeItem(itemName) {
    cart = cart.filter(item => item.name !== itemName);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
    updateCartCount();
    showMessage('Товар удален из корзины', 'success');
}

function updateSummary() {
    const subtotal = cart.reduce((total, item) => total + products[item.name].price, 0);
    const shipping = subtotal > 0 ? 5.99 : 0;
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + shipping + tax;
    
    document.getElementById('subtotal').textContent = `${subtotal.toFixed(2)} AZN`;
    document.getElementById('shipping').textContent = `${shipping.toFixed(2)} AZN`;
    document.getElementById('tax').textContent = `${tax.toFixed(2)} AZN`;
    document.getElementById('total').textContent = `${total.toFixed(2)} AZN`;
}

function showMessage(message, type = 'success') {
    const messageContainer = document.getElementById('messageContainer');
    const messageClass = type === 'success' ? 'success-message' : 'error-message';
    
    messageContainer.innerHTML = `<div class="${messageClass}">${message}</div>`;
    
    setTimeout(() => {
        messageContainer.innerHTML = '';
    }, 3000);
}

function proceedToCheckout() {
    if (cart.length === 0) {
        showMessage('Ваша корзина пуста', 'error');
        return;
    }
    
    const checkoutBtn = document.getElementById('checkoutBtn');
    checkoutBtn.classList.add('loading');
    checkoutBtn.textContent = 'Обработка...';
    
    // Simulate checkout process
    setTimeout(() => {
        showMessage('Спасибо за ваш заказ! Вы получите подтверждение по электронной почте в ближайшее время.', 'success');
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartDisplay();
        updateCartCount();
        
        checkoutBtn.classList.remove('loading');
        checkoutBtn.textContent = 'Оформить Заказ';
    }, 2000);
}

// Make functions globally available
window.updateQuantity = updateQuantity;
window.removeItem = removeItem;
window.proceedToCheckout = proceedToCheckout;

// Add test functions for debugging
window.clearCart = function() {
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
    updateCartCount();
    console.log('Cart cleared');
};

window.addTestProducts = function() {
    cart = [
        { name: 'Кристальная Элегантность' },
        { name: 'Гармония Природы' },
        { name: 'Звездная Мечта' }
    ];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
    updateCartCount();
    console.log('Test products added to cart');
};

// Floating elements animation
function createFloatingElement() {
    const floatingContainer = document.querySelector('.floating-elements');
    if (!floatingContainer) return;
    
    const element = document.createElement('div');
    element.className = 'floating-element';
    element.style.left = Math.random() * 100 + '%';
    element.style.top = Math.random() * 100 + '%';
    element.style.animationDelay = Math.random() * 6 + 's';
    element.innerHTML = ['💎', '✨', '🌟', '💍', '🔮', '💫'][Math.floor(Math.random() * 6)];
    
    floatingContainer.appendChild(element);
    
    setTimeout(() => {
        element.remove();
    }, 8000);
}

// Start floating elements animation if on home page
if (document.querySelector('.floating-elements')) {
    setInterval(createFloatingElement, 2000);
} 