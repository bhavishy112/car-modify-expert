/**
 * Integration Example: Add WheelManager to customize-parts.js
 * 
 * This file shows how to integrate the WheelManager into your existing
 * customize-parts.html page.
 */

// ========================================
// STEP 1: Initialize WheelManager
// ========================================

let wheelManager; // Global wheel manager instance

// Add to your existing initialization code
async function initializeCustomization() {
    try {
        // ... existing viewer initialization ...
        
        // Initialize WheelManager after car model loads
        console.log('Initializing WheelManager...');
        wheelManager = new WheelManager(viewer);
        await wheelManager.initialize();
        console.log('✅ WheelManager ready');
        
    } catch (error) {
        console.error('Initialization error:', error);
    }
}

// ========================================
// STEP 2: Add Wheel Category to Parts Data
// ========================================

const partsData = {
    wheels: {
        name: 'Wheels',
        icon: '🛞',
        items: [
            {
                id: 'default',
                name: 'Stock M5 CS',
                price: 0,
                icon: '🏁',
                description: '20" Forged Alloy'
            },
            {
                id: 'sport',
                name: 'Sport Package',
                price: 2500,
                icon: '⚡',
                description: '21" Carbon Fiber',
                modelPath: 'models/wheels/sport-wheels.glb'
            },
            {
                id: 'luxury',
                name: 'Luxury Edition',
                price: 3200,
                icon: '💎',
                description: '20" Chrome Finish',
                modelPath: 'models/wheels/luxury-wheels.glb'
            },
            {
                id: 'racing',
                name: 'Racing Package',
                price: 4000,
                icon: '🏎️',
                description: '19" Lightweight',
                modelPath: 'models/wheels/racing-wheels.glb'
            }
        ]
    },
    // ... other categories (spoilers, exhaust, etc.)
};

// ========================================
// STEP 3: Handle Wheel Selection
// ========================================

async function selectPart(category, partId, partData) {
    try {
        console.log(`Selecting ${category}: ${partId}`);
        
        if (category === 'wheels') {
            // Use WheelManager for wheel changes
            await handleWheelChange(partId, partData);
        } else {
            // Use existing PartsManager for other parts
            // ... your existing part change logic ...
        }
        
        // Update UI
        updateActivePartUI(category, partId);
        
        // Update price
        updateTotalPrice();
        
    } catch (error) {
        console.error('Part selection error:', error);
        showErrorMessage(`Failed to change ${category}: ${error.message}`);
    }
}

// ========================================
// STEP 4: Wheel Change Handler
// ========================================

async function handleWheelChange(wheelId, wheelData) {
    try {
        // Show loading indicator
        showLoadingIndicator('Changing wheels...');
        
        // Load wheel set if not already loaded
        if (wheelData.modelPath) {
            const availableSets = wheelManager.getAvailableWheelSets();
            if (!availableSets.includes(wheelId)) {
                console.log(`Loading wheel set: ${wheelId}`);
                await wheelManager.loadWheelSet(wheelId, wheelData.modelPath);
            }
        }
        
        // Swap to selected wheel set
        await wheelManager.swapWheelSet(wheelId);
        
        console.log(`✅ Wheels changed to: ${wheelData.name}`);
        
        // Hide loading indicator
        hideLoadingIndicator();
        
        // Show success message (optional)
        showSuccessMessage(`Wheels changed to ${wheelData.name}`);
        
    } catch (error) {
        hideLoadingIndicator();
        throw error;
    }
}

// ========================================
// STEP 5: UI Helper Functions
// ========================================

function showLoadingIndicator(message) {
    // Add loading overlay or spinner
    const overlay = document.createElement('div');
    overlay.id = 'loading-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 1.2rem;
        z-index: 9999;
    `;
    overlay.textContent = message;
    document.body.appendChild(overlay);
}

function hideLoadingIndicator() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.remove();
    }
}

function showSuccessMessage(message) {
    // Optional: Show success toast
    console.log('✅', message);
}

function showErrorMessage(message) {
    // Show error toast or alert
    alert(message);
}

function updateActivePartUI(category, partId) {
    // Remove active class from all parts in category
    document.querySelectorAll(`.part-item-card[data-category="${category}"]`).forEach(card => {
        card.classList.remove('active');
    });
    
    // Add active class to selected part
    const selectedCard = document.querySelector(
        `.part-item-card[data-category="${category}"][data-part-id="${partId}"]`
    );
    if (selectedCard) {
        selectedCard.classList.add('active');
    }
}

// ========================================
// STEP 6: Price Calculation
// ========================================

function updateTotalPrice() {
    let total = 0;
    
    // Get selected parts from all categories
    Object.keys(partsData).forEach(category => {
        const selectedPartId = getSelectedPart(category);
        if (selectedPartId) {
            const part = partsData[category].items.find(item => item.id === selectedPartId);
            if (part) {
                total += part.price;
            }
        }
    });
    
    // Update price display
    const priceElement = document.getElementById('total-price');
    if (priceElement) {
        priceElement.textContent = `$${total.toLocaleString()}`;
    }
}

function getSelectedPart(category) {
    const activeCard = document.querySelector(
        `.part-item-card[data-category="${category}"].active`
    );
    return activeCard ? activeCard.dataset.partId : null;
}

// ========================================
// STEP 7: Cleanup on Page Unload
// ========================================

window.addEventListener('beforeunload', () => {
    if (wheelManager) {
        wheelManager.dispose();
    }
});

// ========================================
// USAGE EXAMPLE
// ========================================

/*
HTML Structure:

<div class="part-item-card" 
     data-category="wheels" 
     data-part-id="sport"
     onclick="selectPart('wheels', 'sport', partsData.wheels.items[1])">
    <div class="part-icon">⚡</div>
    <div class="part-name">Sport Package</div>
    <div class="part-price">$2,500</div>
</div>
*/
