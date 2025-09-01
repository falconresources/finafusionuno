/**
 * Utility Functions for Falcon Fusion
 * Common helper functions and game utilities
 */

/**
 * Shuffle an array using Fisher-Yates algorithm
 * @param {Array} array - Array to shuffle
 * @returns {Array} - Shuffled array
 */
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

/**
 * Generate a random number between min and max (inclusive)
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} - Random number
 */
function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Delay execution for a specified time
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise} - Promise that resolves after delay
 */
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Debounce function calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} - Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function calls
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} - Throttled function
 */
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Get card display symbol based on card type and value
 * @param {Object} card - Card object
 * @returns {string} - Display symbol
 */
function getCardSymbol(card) {
    const symbols = {
        skip: '⏭️',
        reverse: '🔄',
        draw2: '+2',
        wild: '🌈',
        wild_draw4: '🌈+4'
    };

    if (card.type === 'number') {
        return card.value.toString();
    }
    
    return symbols[card.value] || card.value;
}

/**
 * Get human-readable card name
 * @param {Object} card - Card object
 * @returns {string} - Card name
 */
function getCardName(card) {
    if (card.type === 'number') {
        return `${capitalizeFirst(card.color)} ${card.value}`;
    } else if (card.type === 'special') {
        const specialNames = {
            skip: 'Skip',
            reverse: 'Reverse',
            draw2: 'Draw 2'
        };
        return `${capitalizeFirst(card.color)} ${specialNames[card.value] || card.value}`;
    } else if (card.type === 'wild') {
        const wildNames = {
            wild: 'Wild',
            wild_draw4: 'Wild Draw 4'
        };
        return wildNames[card.value] || card.value;
    }
    
    return 'Unknown Card';
}

/**
 * Capitalize first letter of a string
 * @param {string} str - String to capitalize
 * @returns {string} - Capitalized string
 */
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format time as MM:SS
 * @param {number} seconds - Seconds to format
 * @returns {string} - Formatted time
 */
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

/**
 * Calculate game statistics
 * @param {Object} gameData - Game data object
 * @returns {Object} - Statistics object
 */
function calculateGameStats(gameData) {
    return {
        duration: gameData.endTime - gameData.startTime,
        totalCardsPlayed: gameData.cardsPlayed,
        totalBangs: gameData.playerBangs + gameData.cpuBangs,
        rouletteAttempts: gameData.rouletteAttempts,
        rouletteSuccesses: gameData.rouletteSuccesses,
        specialCardsPlayed: gameData.specialCardsPlayed,
        cardsDrawn: gameData.cardsDrawn
    };
}

/**
 * Local storage utilities
 */
const Storage = {
    /**
     * Save game statistics to local storage
     * @param {Object} stats - Statistics to save
     */
    saveStats(stats) {
        try {
            const existingStats = this.getStats();
            const updatedStats = {
                gamesPlayed: (existingStats.gamesPlayed || 0) + 1,
                totalWins: existingStats.totalWins || 0,
                totalLosses: existingStats.totalLosses || 0,
                totalBangs: (existingStats.totalBangs || 0) + stats.totalBangs,
                totalRouletteAttempts: (existingStats.totalRouletteAttempts || 0) + stats.rouletteAttempts,
                bestTime: existingStats.bestTime ? Math.min(existingStats.bestTime, stats.duration) : stats.duration,
                lastPlayed: Date.now()
            };
            
            if (stats.winner === 'player') {
                updatedStats.totalWins++;
            } else {
                updatedStats.totalLosses++;
            }
            
            localStorage.setItem('falconFusionStats', JSON.stringify(updatedStats));
        } catch (error) {
            console.warn('Failed to save stats:', error);
        }
    },

    /**
     * Get game statistics from local storage
     * @returns {Object} - Statistics object
     */
    getStats() {
        try {
            const stats = localStorage.getItem('falconFusionStats');
            return stats ? JSON.parse(stats) : {};
        } catch (error) {
            console.warn('Failed to load stats:', error);
            return {};
        }
    },

    /**
     * Save game settings
     * @param {Object} settings - Settings to save
     */
    saveSettings(settings) {
        try {
            localStorage.setItem('falconFusionSettings', JSON.stringify(settings));
        } catch (error) {
            console.warn('Failed to save settings:', error);
        }
    },

    /**
     * Get game settings
     * @returns {Object} - Settings object
     */
    getSettings() {
        try {
            const settings = localStorage.getItem('falconFusionSettings');
            return settings ? JSON.parse(settings) : {
                soundEnabled: true,
                volume: 0.7,
                animationsEnabled: true,
                theme: 'default'
            };
        } catch (error) {
            console.warn('Failed to load settings:', error);
            return {
                soundEnabled: true,
                volume: 0.7,
                animationsEnabled: true,
                theme: 'default'
            };
        }
    },

    /**
     * Clear all stored data
     */
    clearAll() {
        try {
            localStorage.removeItem('falconFusionStats');
            localStorage.removeItem('falconFusionSettings');
        } catch (error) {
            console.warn('Failed to clear storage:', error);
        }
    }
};

/**
 * Animation utilities
 */
const AnimationUtils = {
    /**
     * Animate card movement
     * @param {HTMLElement} element - Element to animate
     * @param {Object} options - Animation options
     */
    animateCard(element, options = {}) {
        const {
            type = 'play',
            duration = 600,
            onComplete = null
        } = options;

        element.classList.add(`card-${type}`);
        
        setTimeout(() => {
            element.classList.remove(`card-${type}`);
            if (onComplete) onComplete();
        }, duration);
    },

    /**
     * Animate number changes (for counters)
     * @param {HTMLElement} element - Element containing the number
     * @param {number} newValue - New value to animate to
     * @param {number} duration - Animation duration in ms
     */
    animateNumber(element, newValue, duration = 500) {
        const startValue = parseInt(element.textContent) || 0;
        const startTime = Date.now();
        
        const updateNumber = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function (ease-out)
            const easedProgress = 1 - Math.pow(1 - progress, 3);
            
            const currentValue = Math.round(startValue + (newValue - startValue) * easedProgress);
            element.textContent = currentValue;
            
            if (progress < 1) {
                requestAnimationFrame(updateNumber);
            }
        };
        
        requestAnimationFrame(updateNumber);
    },

    /**
     * Shake element animation
     * @param {HTMLElement} element - Element to shake
     * @param {number} intensity - Shake intensity (1-10)
     */
    shakeElement(element, intensity = 5) {
        const animation = element.animate([
            { transform: 'translateX(0)' },
            { transform: `translateX(-${intensity}px)` },
            { transform: `translateX(${intensity}px)` },
            { transform: 'translateX(0)' }
        ], {
            duration: 300,
            iterations: 3,
            easing: 'ease-in-out'
        });
        
        return animation;
    },

    /**
     * Pulse element animation
     * @param {HTMLElement} element - Element to pulse
     * @param {number} scale - Scale factor
     */
    pulseElement(element, scale = 1.1) {
        const animation = element.animate([
            { transform: 'scale(1)' },
            { transform: `scale(${scale})` },
            { transform: 'scale(1)' }
        ], {
            duration: 400,
            easing: 'ease-in-out'
        });
        
        return animation;
    }
};

/**
 * Accessibility utilities
 */
const A11yUtils = {
    /**
     * Announce message to screen readers
     * @param {string} message - Message to announce
     * @param {string} priority - Priority level ('polite' or 'assertive')
     */
    announce(message, priority = 'polite') {
        const announcer = document.createElement('div');
        announcer.setAttribute('aria-live', priority);
        announcer.setAttribute('aria-atomic', 'true');
        announcer.className = 'sr-only';
        announcer.textContent = message;
        
        document.body.appendChild(announcer);
        
        // Clean up after announcement
        setTimeout(() => {
            document.body.removeChild(announcer);
        }, 1000);
    },

    /**
     * Set focus to element
     * @param {HTMLElement} element - Element to focus
     */
    focusElement(element) {
        if (element && typeof element.focus === 'function') {
            element.focus();
        }
    },

    /**
     * Check if user prefers reduced motion
     * @returns {boolean} - True if reduced motion preferred
     */
    prefersReducedMotion() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
};

/**
 * Game state validation utilities
 */
const ValidationUtils = {
    /**
     * Validate card object
     * @param {Object} card - Card to validate
     * @returns {boolean} - True if valid
     */
    isValidCard(card) {
        if (!card || typeof card !== 'object') return false;
        
        const requiredProps = ['type', 'color', 'value'];
        return requiredProps.every(prop => card.hasOwnProperty(prop));
    },

    /**
     * Validate game state
     * @param {Object} gameState - Game state to validate
     * @returns {Object} - Validation result with errors
     */
    validateGameState(gameState) {
        const errors = [];
        
        if (!gameState) {
            errors.push('Game state is null or undefined');
            return { valid: false, errors };
        }
        
        // Check required properties
        const requiredProps = [
            'playerHand', 'cpuHand', 'deck', 'discardPile',
            'currentPlayer', 'playerBangs', 'cpuBangs', 'gameOver'
        ];
        
        requiredProps.forEach(prop => {
            if (!gameState.hasOwnProperty(prop)) {
                errors.push(`Missing required property: ${prop}`);
            }
        });
        
        // Validate arrays
        if (gameState.playerHand && !Array.isArray(gameState.playerHand)) {
            errors.push('playerHand must be an array');
        }
        
        if (gameState.cpuHand && !Array.isArray(gameState.cpuHand)) {
            errors.push('cpuHand must be an array');
        }
        
        if (gameState.deck && !Array.isArray(gameState.deck)) {
            errors.push('deck must be an array');
        }
        
        // Validate bang counters
        if (typeof gameState.playerBangs !== 'number' || gameState.playerBangs < 0) {
            errors.push('playerBangs must be a non-negative number');
        }
        
        if (typeof gameState.cpuBangs !== 'number' || gameState.cpuBangs < 0) {
            errors.push('cpuBangs must be a non-negative number');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
};

/**
 * Performance monitoring utilities
 */
const PerformanceUtils = {
    timers: new Map(),

    /**
     * Start a performance timer
     * @param {string} name - Timer name
     */
    startTimer(name) {
        this.timers.set(name, performance.now());
    },

    /**
     * End a performance timer and return duration
     * @param {string} name - Timer name
     * @returns {number} - Duration in milliseconds
     */
    endTimer(name) {
        const start = this.timers.get(name);
        if (start === undefined) {
            console.warn(`Timer ${name} was not started`);
            return 0;
        }
        
        const duration = performance.now() - start;
        this.timers.delete(name);
        return duration;
    },

    /**
     * Log performance metrics
     * @param {string} operation - Operation name
     * @param {number} duration - Duration in milliseconds
     */
    logPerformance(operation, duration) {
        if (duration > 16) { // More than one frame at 60fps
            console.warn(`Performance warning: ${operation} took ${duration.toFixed(2)}ms`);
        }
    }
};

/**
 * Error handling utilities
 */
const ErrorUtils = {
    /**
     * Safe function execution with error handling
     * @param {Function} func - Function to execute
     * @param {string} context - Context for error logging
     * @param {*} fallback - Fallback return value
     * @returns {*} - Function result or fallback
     */
    safeExecute(func, context, fallback = null) {
        try {
            return func();
        } catch (error) {
            console.error(`Error in ${context}:`, error);
            return fallback;
        }
    },

    /**
     * Log game error with context
     * @param {Error} error - Error object
     * @param {string} context - Error context
     * @param {Object} gameState - Current game state (optional)
     */
    logGameError(error, context, gameState = null) {
        console.error(`Falcon Fusion Error [${context}]:`, error);
        
        if (gameState) {
            console.log('Game State at Error:', {
                playerCards: gameState.playerHand?.length,
                cpuCards: gameState.cpuHand?.length,
                currentPlayer: gameState.currentPlayer,
                gameOver: gameState.gameOver,
                playerBangs: gameState.playerBangs,
                cpuBangs: gameState.cpuBangs
            });
        }
    }
};

/**
 * DOM utilities
 */
const DOMUtils = {
    /**
     * Create card element with proper styling
     * @param {Object} card - Card object
     * @param {Object} options - Creation options
     * @returns {HTMLElement} - Card element
     */
    createCardElement(card, options = {}) {
        const {
            isClickable = false,
            showBack = false,
            size = 'normal' // 'small', 'normal', 'large'
        } = options;

        const cardElement = document.createElement('div');
        
        // Set size class
        const sizeClass = size !== 'normal' ? ` card-${size}` : '';
        cardElement.className = `card${sizeClass}`;
        
        if (showBack) {
            cardElement.classList.add('card-back');
            cardElement.innerHTML = '<div class="card-back-symbol">🂠</div>';
        } else {
            cardElement.classList.add(card.color);
            
            const symbol = getCardSymbol(card);
            const colorName = card.color === 'wild' ? 'WILD' : card.color.toUpperCase();
            
            cardElement.innerHTML = `
                <div class="card-symbol">${symbol}</div>
                <div class="card-color">${colorName}</div>
            `;
        }
        
        if (isClickable) {
            cardElement.setAttribute('role', 'button');
            cardElement.setAttribute('tabindex', '0');
            cardElement.setAttribute('aria-label', `Play ${getCardName(card)}`);
        }
        
        return cardElement;
    },

    /**
     * Update element text with animation
     * @param {HTMLElement} element - Element to update
     * @param {string} newText - New text content
     * @param {boolean} animate - Whether to animate the change
     */
    updateTextWithAnimation(element, newText, animate = true) {
        if (!animate) {
            element.textContent = newText;
            return;
        }
        
        element.style.transition = 'opacity 0.2s ease';
        element.style.opacity = '0';
        
        setTimeout(() => {
            element.textContent = newText;
            element.style.opacity = '1';
        }, 200);
    },

    /**
     * Add temporary class with auto-removal
     * @param {HTMLElement} element - Element to modify
     * @param {string} className - Class to add
     * @param {number} duration - Duration in milliseconds
     */
    addTemporaryClass(element, className, duration = 1000) {
        element.classList.add(className);
        setTimeout(() => {
            element.classList.remove(className);
        }, duration);
    },

    /**
     * Smooth scroll to element
     * @param {HTMLElement} element - Element to scroll to
     * @param {Object} options - Scroll options
     */
    scrollToElement(element, options = {}) {
        const { behavior = 'smooth', block = 'center' } = options;
        
        element.scrollIntoView({
            behavior,
            block,
            inline: 'nearest'
        });
    }
};

/**
 * Game constants
 */
const GAME_CONSTANTS = {
    COLORS: ['red', 'blue', 'green', 'yellow'],
    NUMBERS: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    SPECIAL_CARDS: ['skip', 'reverse', 'draw2'],
    WILD_CARDS: ['wild', 'wild_draw4'],
    MAX_BANGS: 3,
    INITIAL_HAND_SIZE: 7,
    ROULETTE_CHANCE: 0.5, // 50% chance of bang
    
    // CPU AI difficulty settings
    CPU_DIFFICULTY: {
        EASY: { thinkTime: 2000, mistakeChance: 0.3 },
        NORMAL: { thinkTime: 1500, mistakeChance: 0.1 },
        HARD: { thinkTime: 1000, mistakeChance: 0.05 }
    },
    
    // Animation durations
    ANIMATION_DURATIONS: {
        CARD_PLAY: 600,
        CARD_DRAW: 300,
        ROULETTE_SPIN: 2000,
        MODAL_FADE: 300,
        LOADING: 2000
    }
};

// Export utilities to global scope for use in other scripts
window.Utils = {
    shuffleArray,
    randomBetween,
    delay,
    debounce,
    throttle,
    getCardSymbol,
    getCardName,
    capitalizeFirst,
    formatTime,
    calculateGameStats
};

window.Storage = Storage;
window.AnimationUtils = AnimationUtils;
window.A11yUtils = A11yUtils;
window.ValidationUtils = ValidationUtils;
window.PerformanceUtils = PerformanceUtils;
window.DOMUtils = DOMUtils;
window.GAME_CONSTANTS = GAME_CONSTANTS;
