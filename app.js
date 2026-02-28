// Mock Data for Products
const products = [
    { id: 1, name: "Premium Aashirvaad Whole Wheat Atta 10kg", category: "Atta", price: 1050, image: "images/atta.png" },
    { id: 2, name: "Sunridge Chakki Atta 5kg", category: "Atta", price: 550, image: "images/atta.png" },
    { id: 3, name: "Guard Basmati Rice 5kg", category: "Chawal", price: 1850, image: "images/chawal.png" },
    { id: 4, name: "Super Kernel Basmati Extra Long 10kg", category: "Chawal", price: 3600, image: "images/chawal.png" },
    { id: 5, name: "Coca Cola Family Pack 1.5L", category: "Drinks", price: 180, image: "images/drinks.png" },
    { id: 6, name: "Nestle Pure Life Water 1.5L", category: "Drinks", price: 65, image: "images/drinks.png" },
    { id: 7, name: "Lays Classic Salted Family Pack", category: "Snacks", price: 100, image: "images/snacks.png" },
    { id: 8, name: "Oreo Original Biscuits", category: "Snacks", price: 50, image: "images/snacks.png" },
    { id: 9, name: "Prems Fresh Milk 1L", category: "Daily", price: 210, image: "images/daily.png" },
    { id: 10, name: "Farm Fresh Eggs 1 Dozen", category: "Daily", price: 300, image: "images/daily.png" },
];

let cart = [];

// DOM Elements
const productsGrid = document.getElementById('productsGrid');
const cartBadge = document.getElementById('cartBadge');
const cartBadgeBottom = document.getElementById('cartBadgeBottom');
const cartOverlay = document.getElementById('cartOverlay');
const cartSidebar = document.getElementById('cartSidebar');
const cartItemsContainer = document.getElementById('cartItems');
const cartSubtotalEl = document.getElementById('cartSubtotal');
const cartTotalEl = document.getElementById('cartTotal');
const checkoutModal = document.getElementById('checkoutModal');
const confirmationModal = document.getElementById('confirmationModal');
const trackingModal = document.getElementById('trackingModal');

// Map Setup
let map;
let marker;

// Init Function
function init() {
    renderProducts(products);
    updateCartIcon();
    setupSearch();
}

// Render Products
function renderProducts(items) {
    productsGrid.innerHTML = '';
    
    if (items.length === 0) {
        productsGrid.innerHTML = '<p class="text-muted text-center w-100 mt-2">No products found.</p>';
        return;
    }

    items.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-img">
            <span class="product-category">${product.category}</span>
            <h4 class="product-title">${product.name}</h4>
            <div class="product-price">Rs. ${product.price}</div>
            <button class="btn-add-cart" onclick="addToCart(${product.id})">
                <i class="fa-solid fa-plus"></i> Add to Cart
            </button>
        `;
        productsGrid.appendChild(card);
    });
}

// Search Functionality
function setupSearch() {
    const dSearch = document.getElementById('searchInputDesktop');
    const mSearch = document.getElementById('searchInputMobile');
    
    const performSearch = (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = products.filter(p => p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term));
        renderProducts(filtered);
    };

    if(dSearch) dSearch.addEventListener('input', performSearch);
    if(mSearch) mSearch.addEventListener('input', performSearch);
}

// Category Filtering
function filterCategory(category) {
    const filtered = products.filter(p => p.category === category);
    renderProducts(filtered);
    
    // Smooth scroll to products
    document.getElementById('products-section').scrollIntoView({ behavior: 'smooth' });
}

function scrollToProducts() {
    document.getElementById('products-section').scrollIntoView({ behavior: 'smooth' });
}

// Cart Functionality
function toggleCart() {
    cartOverlay.classList.toggle('active');
    cartSidebar.classList.toggle('active');
    if (cartSidebar.classList.contains('active')) {
        renderCart();
    }
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCartIcon();
    
    // Quick feedback animation could go here
    cartBadge.style.transform = 'scale(1.5)';
    setTimeout(() => cartBadge.style.transform = 'scale(1)', 200);
}

function updateCartIcon() {
    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadge.innerText = totalQty;
    if(cartBadgeBottom) cartBadgeBottom.innerText = totalQty;
}

function changeQuantity(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== productId);
        }
        renderCart();
        updateCartIcon();
    }
}

function renderCart() {
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <i class="fa-solid fa-basket-shopping"></i>
                <p>Your cart is empty</p>
            </div>
        `;
        cartSubtotalEl.innerText = 'Rs. 0';
        cartTotalEl.innerText = 'Rs. 0';
        return;
    }

    let subtotal = 0;
    
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-details">
                <h5 class="cart-item-title">${item.name}</h5>
                <div class="cart-item-price">Rs. ${item.price}</div>
            </div>
            <div class="cart-item-qty">
                <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">
                    <i class="fa-solid fa-minus"></i>
                </button>
                <span>${item.quantity}</span>
                <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">
                    <i class="fa-solid fa-plus"></i>
                </button>
            </div>
        `;
        cartItemsContainer.appendChild(itemEl);
    });

    const delivery = 50;
    cartSubtotalEl.innerText = `Rs. ${subtotal}`;
    cartTotalEl.innerText = `Rs. ${subtotal + delivery}`;
}

// Checkout and Map
function openCheckout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    toggleCart();
    checkoutModal.classList.add('active');
    
    // Initialize Map after opening modal so size calculates correctly
    setTimeout(() => {
        if (!map) {
            initMap();
        } else {
            map.invalidateSize();
        }
    }, 300);
}

function closeCheckout() {
    checkoutModal.classList.remove('active');
}

function initMap() {
    // Default approx center of Lahore/Karachi, let's just pick generic 31.52, 74.35 (Lahore)
    map = L.map('map').setView([31.5204, 74.3587], 13);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    marker = L.marker([31.5204, 74.3587], {draggable: true}).addTo(map);
    
    // Update hidden inputs on map click
    map.on('click', function(e) {
        marker.setLatLng(e.latlng);
        document.getElementById('custLat').value = e.latlng.lat;
        document.getElementById('custLng').value = e.latlng.lng;
    });

    marker.on('dragend', function(e) {
        const latlng = marker.getLatLng();
        document.getElementById('custLat').value = latlng.lat;
        document.getElementById('custLng').value = latlng.lng;
    });
}

function getCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                map.setView([lat, lng], 15);
                marker.setLatLng([lat, lng]);
                document.getElementById('custLat').value = lat;
                document.getElementById('custLng').value = lng;
            },
            (error) => {
                alert("Location access denied or unavailable.");
            }
        );
    } else {
        alert("Geolocation is not supported by your browser.");
    }
}

// Order Handling
document.getElementById('checkoutForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Simulate order processing
    closeCheckout();
    
    // Clear cart
    cart = [];
    updateCartIcon();
    
    // Generate Random Order ID
    const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    document.getElementById('orderIdText').innerText = `#${orderId}`;
    
    confirmationModal.classList.add('active');
});

function closeConfirmationModal() {
    confirmationModal.classList.remove('active');
}

function closeConfirmationAndTrack() {
    closeConfirmationModal();
    toggleTrackingModal();
}

// Order Tracking System
function toggleTrackingModal() {
    trackingModal.classList.toggle('active');
    document.getElementById('trackingStatus').classList.remove('active'); // reset on open
}

function trackOrder() {
    const id = document.getElementById('trackOrderId').value;
    if(id.trim() === '') {
        alert("Please enter a valid Order ID");
        return;
    }
    
    // Fake tracking logic
    const statusBox = document.getElementById('trackingStatus');
    statusBox.classList.add('active');
    
    // You could dynamically update active classes based on simulated status
}

// Init App
init();
