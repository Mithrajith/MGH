// Plant data storage - now loaded from Flask API
let plantsData = [];

// Shopping cart
let cart = JSON.parse(localStorage.getItem('plantCart')) || [];

// Current page detection
const currentPage = window.location.pathname.split('/').pop() || '';

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    loadPlantsFromAPI();
    
    if (currentPage === '' || currentPage === '/') {
        initializeHomePage();
    } else if (currentPage === 'species') {
        initializeSpeciesPage();
    } else if (currentPage === 'buying') {
        initializeBuyingPage();
    } else if (currentPage === 'admin') {
        initializeAdminPage();
    }
});

// Load plants from Flask API
async function loadPlantsFromAPI() {
    try {
        const response = await fetch('/api/plants');
        if (response.ok) {
            plantsData = await response.json();
            // Reinitialize page content if needed
            if (currentPage === '' || currentPage === '/') {
                displayPlants(plantsData);
            }
        }
    } catch (error) {
        console.error('Error loading plants:', error);
    }
}

// Home Page Functions
function initializeHomePage() {
    displayPlants(plantsData);
    setupFilters();
}

function displayPlants(plants) {
    const container = document.getElementById('plants-container');
    const noResults = document.getElementById('no-results');
    
    if (!container) return;
    
    if (plants.length === 0) {
        container.style.display = 'none';
        noResults.style.display = 'block';
        return;
    }
    
    container.style.display = 'grid';
    noResults.style.display = 'none';
    
    container.innerHTML = plants.map(plant => `
        <div class="plant-card" data-category="${plant.category}" data-price="${plant.price}">
            <div class="plant-image">
                <div class="plant-emoji">${plant.emoji}</div>
            </div>
            <div class="plant-info">
                <h3 class="plant-name">${plant.name}</h3>
                <p class="plant-description">${plant.description}</p>
                <p class="plant-price">$${plant.price.toFixed(2)}</p>
                <div class="plant-actions">
                    <button class="btn btn-primary" onclick="addToCart(${plant.id})">Add to Cart</button>
                    <a href="/species?plant=${plant.id}" class="btn btn-secondary">Learn More</a>
                </div>
            </div>
        </div>
    `).join('');
}

function setupFilters() {
    const searchInput = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');
    const priceFilter = document.getElementById('price-filter');
    
    if (searchInput) {
        searchInput.addEventListener('input', filterPlants);
    }
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterPlants);
    }
    if (priceFilter) {
        priceFilter.addEventListener('change', filterPlants);
    }
}

function filterPlants() {
    const searchTerm = document.getElementById('search-input')?.value.toLowerCase() || '';
    const category = document.getElementById('category-filter')?.value || 'all';
    const priceRange = document.getElementById('price-filter')?.value || 'all';
    
    let filtered = plantsData.filter(plant => {
        const matchesSearch = plant.name.toLowerCase().includes(searchTerm) || 
                            plant.description.toLowerCase().includes(searchTerm);
        const matchesCategory = category === 'all' || plant.category === category;
        
        let matchesPrice = true;
        if (priceRange !== 'all') {
            const [min, max] = priceRange.split('-').map(p => parseFloat(p));
            if (priceRange.includes('+')) {
                matchesPrice = plant.price >= min;
            } else {
                matchesPrice = plant.price >= min && plant.price <= max;
            }
        }
        
        return matchesSearch && matchesCategory && matchesPrice;
    });
    
    displayPlants(filtered);
}

function scrollToPlants() {
    document.getElementById('plants-section')?.scrollIntoView({ behavior: 'smooth' });
}

// Cart Functions
function addToCart(plantId) {
    const plant = plantsData.find(p => p.id === plantId);
    if (!plant) return;
    
    const existingItem = cart.find(item => item.id === plantId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: plant.id,
            name: plant.name,
            price: plant.price,
            emoji: plant.emoji,
            quantity: 1
        });
    }
    
    saveCart();
    updateCartCount();
    showNotification(`${plant.name} added to cart!`);
}

function removeFromCart(plantId) {
    cart = cart.filter(item => item.id !== plantId);
    saveCart();
    updateCartCount();
    if (currentPage.includes('buying')) {
        displayCart();
    }
}

function updateQuantity(plantId, change) {
    const item = cart.find(item => item.id === plantId);
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(plantId);
    } else {
        saveCart();
        updateCartCount();
        displayCart();
    }
}

function saveCart() {
    localStorage.setItem('plantCart', JSON.stringify(cart));
}

function updateCartCount() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const countElements = document.querySelectorAll('#cart-count');
    countElements.forEach(element => {
        element.textContent = count;
    });
}

// Buying Page Functions
function initializeBuyingPage() {
    displayCart();
    setupCheckoutForm();
}

function displayCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    const emptyCart = document.getElementById('empty-cart');
    const checkoutSection = document.getElementById('checkout-section');
    
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '';
        emptyCart.style.display = 'block';
        checkoutSection.style.display = 'none';
        return;
    }
    
    emptyCart.style.display = 'none';
    checkoutSection.style.display = 'grid';
    
    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-image">
                <div class="plant-emoji">${item.emoji}</div>
            </div>
            <div class="cart-item-info">
                <h4 class="cart-item-name">${item.name}</h4>
                <p class="cart-item-price">$${item.price.toFixed(2)}</p>
            </div>
            <div class="quantity-controls">
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
                <span class="quantity-display">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
        </div>
    `).join('');
    
    updateOrderSummary();
}

function updateOrderSummary() {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shipping = subtotal > 0 ? 9.99 : 0;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;
    
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('shipping').textContent = `$${shipping.toFixed(2)}`;
    document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}

function setupCheckoutForm() {
    const form = document.getElementById('checkout-form');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        processOrder();
    });
}

function processOrder() {
    // Generate order number
    const orderNumber = 'GT' + Date.now().toString().slice(-6);
    
    // Clear cart
    cart = [];
    saveCart();
    updateCartCount();
    
    // Show confirmation modal
    document.getElementById('order-number').textContent = orderNumber;
    showOrderModal();
}

function showOrderModal() {
    const modal = document.getElementById('order-modal');
    modal.style.display = 'flex';
}

function closeOrderModal() {
    const modal = document.getElementById('order-modal');
    modal.style.display = 'none';
    window.location.href = '/';
}

// Species Page Functions
function initializeSpeciesPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const plantId = urlParams.get('plant');
    
    if (plantId) {
        showPlantDetails(parseInt(plantId));
    } else {
        showPlantGuide();
    }
    
    setupSpeciesFilters();
}

function showPlantGuide() {
    document.getElementById('plant-details').style.display = 'none';
    document.getElementById('plant-guide').style.display = 'block';
    displaySpeciesGrid();
}

function showPlantDetails(plantId) {
    const plant = plantsData.find(p => p.id === plantId);
    if (!plant) {
        showPlantGuide();
        return;
    }
    
    document.getElementById('plant-guide').style.display = 'none';
    document.getElementById('plant-details').style.display = 'block';
    
    // Populate plant details
    document.getElementById('plant-emoji').textContent = plant.emoji;
    document.getElementById('plant-name-detail').textContent = plant.name;
    document.getElementById('plant-scientific-name').textContent = plant.scientificName;
    
    // Populate care information
    document.getElementById('watering-info').textContent = plant.care.watering;
    document.getElementById('light-info').textContent = plant.care.light;
    document.getElementById('temperature-info').textContent = plant.care.temperature;
    document.getElementById('humidity-info').textContent = plant.care.humidity;
    document.getElementById('fertilizing-info').textContent = plant.care.fertilizing;
    document.getElementById('pruning-info').textContent = plant.care.pruning;
    
    // Populate tips
    const tipsList = document.getElementById('plant-tips-list');
    tipsList.innerHTML = plant.tips.map(tip => `<li>${tip}</li>`).join('');
}

function displaySpeciesGrid() {
    const grid = document.getElementById('species-grid');
    if (!grid) return;
    
    grid.innerHTML = plantsData.map(plant => `
        <div class="species-card" onclick="showPlantDetails(${plant.id})">
            <div class="species-emoji">${plant.emoji}</div>
            <h3 class="species-name">${plant.name}</h3>
            <p class="species-category">${getCategoryName(plant.category)}</p>
        </div>
    `).join('');
}

function setupSpeciesFilters() {
    const searchInput = document.getElementById('guide-search-input');
    const categoryFilter = document.getElementById('guide-category-filter');
    
    if (searchInput) {
        searchInput.addEventListener('input', filterSpecies);
    }
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterSpecies);
    }
}

function filterSpecies() {
    const searchTerm = document.getElementById('guide-search-input')?.value.toLowerCase() || '';
    const category = document.getElementById('guide-category-filter')?.value || 'all';
    
    let filtered = plantsData.filter(plant => {
        const matchesSearch = plant.name.toLowerCase().includes(searchTerm) || 
                            plant.scientificName.toLowerCase().includes(searchTerm);
        const matchesCategory = category === 'all' || plant.category === category;
        
        return matchesSearch && matchesCategory;
    });
    
    const grid = document.getElementById('species-grid');
    if (!grid) return;
    
    grid.innerHTML = filtered.map(plant => `
        <div class="species-card" onclick="showPlantDetails(${plant.id})">
            <div class="species-emoji">${plant.emoji}</div>
            <h3 class="species-name">${plant.name}</h3>
            <p class="species-category">${getCategoryName(plant.category)}</p>
        </div>
    `).join('');
}

function getCategoryName(category) {
    const categories = {
        'indoor': 'Indoor Plants',
        'outdoor': 'Outdoor Plants',
        'succulent': 'Succulents',
        'flowering': 'Flowering Plants',
        'tree': 'Trees'
    };
    return categories[category] || category;
}

// Admin Page Functions
function initializeAdminPage() {
    showTab('add-plant');
    setupAdminForm();
    refreshPlantsList();
}

function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active from all buttons
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
}

function setupAdminForm() {
    const form = document.getElementById('add-plant-form');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        addNewPlant();
    });
    
    const editForm = document.getElementById('edit-plant-form');
    if (editForm) {
        editForm.addEventListener('submit', function(e) {
            e.preventDefault();
            updatePlant();
        });
    }
}

async function addNewPlant() {
    const newPlant = {
        name: document.getElementById('plant-name').value,
        scientificName: document.getElementById('plant-scientific').value || '',
        price: parseFloat(document.getElementById('plant-price').value),
        category: document.getElementById('plant-category').value,
        description: document.getElementById('plant-description').value || '',
        emoji: document.getElementById('plant-emoji').value || '🌱',
        size: document.getElementById('plant-size').value || '',
        care: {
            watering: document.getElementById('watering').value || '',
            light: document.getElementById('light').value || '',
            temperature: document.getElementById('temperature').value || '',
            humidity: document.getElementById('humidity').value || '',
            fertilizing: document.getElementById('fertilizing').value || '',
            pruning: document.getElementById('pruning').value || ''
        },
        tips: document.getElementById('care-tips').value.split(',').map(tip => tip.trim()).filter(tip => tip)
    };
    
    try {
        const response = await fetch('/api/plants', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(newPlant)
        });
        
        if (response.ok) {
            const result = await response.json();
            plantsData.push(result.plant);
            
            // Reset form
            document.getElementById('add-plant-form').reset();
            
            // Show success message
            showAdminModal('Plant Added!', `${result.plant.name} has been successfully added to the store.`);
            
            refreshPlantsList();
        }
    } catch (error) {
        console.error('Error adding plant:', error);
        showAdminModal('Error', 'Failed to add plant. Please try again.');
    }
}

function refreshPlantsList() {
    const container = document.getElementById('admin-plants-list');
    if (!container) return;
    
    container.innerHTML = plantsData.map(plant => `
        <div class="admin-plant-item">
            <div class="admin-plant-emoji">${plant.emoji}</div>
            <div class="admin-plant-info">
                <h4>${plant.name}</h4>
                <p>$${plant.price.toFixed(2)} - ${getCategoryName(plant.category)}</p>
            </div>
            <div class="admin-plant-actions">
                <button class="btn btn-secondary" onclick="editPlant(${plant.id})">Edit</button>
                <button class="btn" style="background: rgba(231, 76, 60, 0.1); color: #e74c3c;" onclick="deletePlant(${plant.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function editPlant(plantId) {
    const plant = plantsData.find(p => p.id === plantId);
    if (!plant) return;
    
    // Populate edit form
    document.getElementById('edit-plant-id').value = plant.id;
    document.getElementById('edit-plant-name').value = plant.name;
    document.getElementById('edit-plant-price').value = plant.price;
    document.getElementById('edit-plant-description').value = plant.description;
    
    // Show edit modal
    document.getElementById('edit-plant-modal').style.display = 'flex';
}

async function updatePlant() {
    const plantId = parseInt(document.getElementById('edit-plant-id').value);
    const updatedData = {
        name: document.getElementById('edit-plant-name').value,
        price: parseFloat(document.getElementById('edit-plant-price').value),
        description: document.getElementById('edit-plant-description').value
    };
    
    try {
        const response = await fetch(`/api/plants/${plantId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updatedData)
        });
        
        if (response.ok) {
            const result = await response.json();
            // Update local data
            const plantIndex = plantsData.findIndex(p => p.id === plantId);
            if (plantIndex !== -1) {
                plantsData[plantIndex] = result.plant;
            }
            
            closeEditModal();
            refreshPlantsList();
            showAdminModal('Plant Updated!', `${result.plant.name} has been successfully updated.`);
        }
    } catch (error) {
        console.error('Error updating plant:', error);
        showAdminModal('Error', 'Failed to update plant. Please try again.');
    }
}

async function deletePlant(plantId) {
    if (!confirm('Are you sure you want to delete this plant?')) return;
    
    try {
        const response = await fetch(`/api/plants/${plantId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            const plant = plantsData.find(p => p.id === plantId);
            plantsData = plantsData.filter(p => p.id !== plantId);
            refreshPlantsList();
            showAdminModal('Plant Deleted!', `${plant.name} has been removed from the store.`);
        }
    } catch (error) {
        console.error('Error deleting plant:', error);
        showAdminModal('Error', 'Failed to delete plant. Please try again.');
    }
}

function closeEditModal() {
    document.getElementById('edit-plant-modal').style.display = 'none';
}

function savePlantsData() {
    // No longer needed - data is saved via Flask API
}

function loadPlantsData() {
    // Plants are now loaded via Flask API in loadPlantsFromAPI()
}

function showAdminModal(title, message) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-message').textContent = message;
    document.getElementById('admin-modal').style.display = 'flex';
}

function closeAdminModal() {
    document.getElementById('admin-modal').style.display = 'none';
}

// Utility Functions
function showNotification(message) {
    // Create and show a temporary notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(39, 174, 96, 0.95);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        backdrop-filter: blur(10px);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Load saved plants data on initialization - now handled by loadPlantsFromAPI()

// Handle admin route
if (window.location.pathname.includes('/admin')) {
    // Already on admin page, no redirect needed
}

// Add CSS for notification animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);