/**
 * PREMIUM COLORS CONFIGURATION
 * 
 * ⚠️ WARNING: DO NOT MODIFY THIS FILE!
 * These are the official premium metallic colors for all cars.
 * 
 * This file is LOCKED and should remain unchanged.
 * Any new car models should use these exact colors.
 */

const PREMIUM_COLORS = [
  { 
    name: 'Frozen Metallic Blue', 
    hexCode: '#4A6F8F', 
    price: 850,
    description: 'Cool metallic blue with frost finish'
  },
  { 
    name: 'Midnight Sapphire Blue', 
    hexCode: '#0E2A47', 
    price: 920,
    description: 'Deep sapphire blue with metallic flakes'
  },
  { 
    name: 'Graphite Shadow Grey', 
    hexCode: '#4B4F54', 
    price: 890,
    description: 'Dark graphite grey with shadow effect'
  },
  { 
    name: 'Champagne Silver Pearl', 
    hexCode: '#C7BEB0', 
    price: 870,
    description: 'Elegant champagne silver with pearl finish'
  },
  { 
    name: 'Emerald Performance Green', 
    hexCode: '#0F4D3F', 
    price: 950,
    description: 'Racing green with emerald metallic'
  },
  { 
    name: 'Obsidian Black Crystal', 
    hexCode: '#111214', 
    price: 1000,
    description: 'Premium black with crystal depth'
  },
  { 
    name: 'Crimson Velocity Red', 
    hexCode: '#8E1B1B', 
    price: 940,
    description: 'Performance red with crimson metallic'
  },
  { 
    name: 'Molten Copper Metallic', 
    hexCode: '#9C4A1A', 
    price: 880,
    description: 'Warm copper with molten finish'
  },
  { 
    name: 'Pearl Glacier White', 
    hexCode: '#EDEFF2', 
    price: 800,
    description: 'Pure white with pearl shimmer'
  },
  { 
    name: 'Midnight Graphite Blue-Grey', 
    hexCode: '#2F3B46', 
    price: 910,
    description: 'Unique blue-grey blend with graphite metallic'
  }
];

// Freeze the array to prevent modifications
Object.freeze(PREMIUM_COLORS);

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PREMIUM_COLORS;
}
