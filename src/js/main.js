/**
 * Main initialization script for Falcon Fusion
 * Handles game startup, loading screen, and global event management
 */

let game = null;
let loadingScreen = null;

/**
 * Initialize the application
 */
async function initializeApp() {
    try {
        // Show loading screen
        showLoadingScreen();
        
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            await new Promise(resolve => {
                document.addEventListener('DOMContentLoaded', resolve);
            });
        }
        
        // Initialize audio system
        await initializeAudioSystem();
        
        // Load and apply settings
        await loadSettings();
        
        // Initialize game
        await initializeGame();
        
        // Set up global event listeners
        setupGlobalEventListeners();
        
        // Hide loading screen
        await hideLoadingScreen();
        
        console.log('🦅 Falcon Fusion initialized successfully!');
        
    } catch (error) {
        console.error('Failed to initialize Falcon Fusion:', error);
        showErrorMessage('Failed to initialize the game. Please refresh the page and try again.');
    }
}

/**
 * Show loading screen
 */
function showLoadingScreen() {
    loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.style.display = 'flex';
        
        // Start loading animation
        setTimeout(() => {
            const progress = document.querySelector('.loading-progress');
            if (progress) {
                progress.style.animation = 'loadProgress 2s ease-out forwards';
            }
        }, 100);
    }
}

/**
 * Hide loading screen with fade effect
 */
async function hideLoadingScreen() {
    if (loadingScreen) {
        await Utils.delay(500); // Ensure minimum loading time for UX
        
        loadingScreen.classList.add('fade-out');
        
        await Utils.delay(500); // Wait for fade animation
        
        loadingScreen.style.display = 'none';
        loadingScreen = null;
    }
}

/**
 * Initialize audio system
 */
async function initializeAudioSystem() {
    try {
        // Audio will be initialized on first user interaction
        // This is required by modern browsers for security
        console.log('Audio system ready for initialization on user interaction');
    } catch (error) {
        console.warn('Audio initialization failed:', error);
    }
}

/**
 * Handle application updates/refresh
 */
function handleAppUpdate() {
    // Check for service worker updates (if implemented)
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (confirm('A new version of Falcon Fusion is available! Reload to update?')) {
                window.location.reload();
            }
        });
    }
}

/**
 * Show error message to user
 * @param {string} message - Error message
 */
function showErrorMessage(message) {
    // Create error modal
    const errorModal = document.createElement('div');
    errorModal.className = 'modal error-modal';
    errorModal.innerHTML = `
        <div class="modal-content">
            <h2>⚠️ Error</h2>
            <p>${message}</p>
            <button class="control-button primary" onclick="location.reload()">
                🔄 Reload Game
            </button>
        </div>
    `;
    
    document.body.appendChild(errorModal);
    errorModal.classList.add('show');
}

/**
 * Load and apply user settings
 */
async function loadSettings() {
    const settings = Storage.getSettings();
    
    // Apply sound settings
    if (settings.soundEnabled === false) {
        // Will be applied when audio manager is initialized
    }
    
    // Apply animation settings
    if (settings.animationsEnabled === false) {
        document.body.classList.add('no-animations');
    }
    
    // Apply theme settings
    if (settings.theme && settings.theme !== 'default') {
        document.body.classList.add(`theme-${settings.theme}`);
    }
    
    console.log('Settings loaded:', settings);
}

/**
 * Initialize the main game
 */
async function initializeGame() {
    try {
        game = new FalconFusionGame();
        window.game = game; // Make available globally for debugging
        
        // Update sound button text based on settings
        const soundButton = document.getElementById('toggle-sound-btn');
        if (soundButton) {
            const audioEnabled = Storage.getSettings().soundEnabled !== false;
            soundButton.textContent = audioEnabled ? '🔊 Sound: ON' : '🔇 Sound: OFF';
        }
        
    } catch (error) {
        throw new Error(`Game initialization failed: ${error.message}`);
    }
}

/**
 * Set up global event listeners
 */
function setupGlobalEventListeners() {
    // Error handling
    window.addEventListener('error', (event) => {
        ErrorUtils.logGameError(event.error, 'Global Error', game?.getGameState());
    });
    
    // Unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
        console.error('Unhandled Promise Rejection:', event.reason);
        event.preventDefault();
    });
    
    // Visibility change (pause/resume game when tab is hidden/shown)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            // Game is hidden, pause any ongoing animations
            console.log('Game paused (tab hidden)');
        } else {
            // Game is visible again
            console.log('Game resumed (tab visible)');
            
            // Resume audio context if needed
            const audioManager = getAudioManager();
            if (audioManager) {
                audioManager.resumeAudio();
            }
        }
    });
    
    // Keyboard shortcuts (global)
    document.addEventListener('keydown', (event) => {
        // Global shortcuts that work regardless of game state
        if (event.ctrlKey || event.metaKey) {
            switch (event.key) {
                case 'r':
                case 'R':
                    // Prevent page reload, offer new game instead
                    event.preventDefault();
                    if (confirm('Start a new game?')) {
                        game?.newGame();
                    }
                    break;
            }
        }
        
        // Help shortcut
        if (event.key === 'F1' || (event.key === '?' && !event.shiftKey)) {
            event.preventDefault();
            game?.showRules();
        }
    });
    
    // Handle beforeunload (warn about unsaved progress)
    window.addEventListener('beforeunload', (event) => {
        if (game && !game.gameOver && (game.playerHand.length > 0 || game.cpuHand.length > 0)) {
            event.preventDefault();
            event.returnValue = 'You have a game in progress. Are you sure you want to leave?';
            return event.returnValue;
        }
    });
    
    // Responsive design updates
    window.addEventListener('resize', Utils.debounce(() => {
        // Handle responsive layout changes if needed
        if (game) {
            game.updateDisplay();
        }
    }, 250));
    
    // Performance monitoring (in development)
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        setInterval(() => {
            if (performance.memory) {
                const memory = performance.memory;
                if (memory.usedJSHeapSize > 50 * 1024 * 1024) { // 50MB threshold
                    console.warn('High memory usage detected:', Math.round(memory.usedJSHeapSize / 1024 / 1024) + 'MB');
                }
            }
        }, 30000); // Check every 30 seconds
    }
}

/**
 * Show error message to user
 * @param {string} message - Error message
 */
function showErrorMessage(message) {
    // Create error modal
    const errorModal = document.createElement('div');
    errorModal.className = 'modal error-modal';
    errorModal.innerHTML = `
        <div class="modal-content">
            <h2>⚠️ Error</h2>
            <p>${message}</p>
            <button class="control-button primary" onclick="location.reload()">
                🔄 Reload Game
            </button>
        </div>
    `;
    
    document.body.appendChild(errorModal);
    errorModal.classList.add('show');
}

/**
 * Handle application updates/refresh
 */
function handleAppUpdate() {
    // Check for service worker updates (if implemented)
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (confirm('A new version of Falcon Fusion is available! Reload to update?')) {
                window.location.reload();
            }
        });
    }
}

/**
 * Development helpers (only available in development)
 */
function setupDevelopmentHelpers() {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        // Add development console commands
        window.dev = {
            // Quick access to game instance
            game: () => game,
            
            // Force win/lose for testing
            forceWin: () => {
                if (game) {
                    game.playerHand = [];
                    game.endGame('player');
                }
            },
            
            forceLose: () => {
                if (game) {
                    game.cpuHand = [];
                    game.endGame('cpu');
                }
            },
            
            // Force elimination for testing
            forceElimination: (player = 'player') => {
                if (game) {
                    if (player === 'player') {
                        game.playerBangs = 3;
                    } else {
                        game.cpuBangs = 3;
                    }
                    game.updateBangDisplays();
                    game.endGame(player === 'player' ? 'cpu' : 'player');
                }
            },
            
            // Add bangs for testing
            addBang: (player = 'player') => {
                if (game) {
                    if (player === 'player') {
                        game.playerBangs = Math.min(game.playerBangs + 1, 2);
                    } else {
                        game.cpuBangs = Math.min(game.cpuBangs + 1, 2);
                    }
                    game.updateBangDisplays();
                }
            },
            
            // Clear storage
            clearStorage: () => {
                Storage.clearAll();
                console.log('Storage cleared');
            },
            
            // Show current game state
            state: () => game?.getGameState(),
            
            // Show statistics
            stats: () => Storage.getStats(),
            
            // Toggle debug mode
            debug: (enabled = true) => {
                if (enabled) {
                    document.body.classList.add('debug-mode');
                    console.log('Debug mode enabled');
                } else {
                    document.body.classList.remove('debug-mode');
                    console.log('Debug mode disabled');
                }
            }
        };
        
        console.log('🛠️ Development helpers available via window.dev');
        console.log('Available commands: game(), forceWin(), forceLose(), forceElimination(), addBang(), clearStorage(), state(), stats(), debug()');
    }
}

/**
 * Performance optimization
 */
function optimizePerformance() {
    // Lazy load non-critical resources
    const lazyLoadImages = () => {
        // Placeholder for future image lazy loading
    };
    
    // Optimize animations based on device capabilities
    const optimizeAnimations = () => {
        const isLowEndDevice = navigator.hardwareConcurrency <= 2 || 
                              /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        
        if (isLowEndDevice) {
            document.body.classList.add('low-end-device');
            console.log('Low-end device detected, optimizing animations');
        }
    };
    
    lazyLoadImages();
    optimizeAnimations();
}

/**
 * Main initialization sequence
 */
async function main() {
    try {
        // Set up development helpers first
        setupDevelopmentHelpers();
        
        // Optimize for device capabilities
        optimizePerformance();
        
        // Handle app updates
        handleAppUpdate();
        
        // Initialize the main application
        await initializeApp();
        
    } catch (error) {
        console.error('Critical initialization error:', error);
        showErrorMessage('Critical error during initialization. Please refresh the page.');
    }
}

// Start the application
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', main);
} else {
    main();
}

// Global error recovery
window.addEventListener('error', (event) => {
    console.error('Global error caught:', event.error);
    
    // Attempt to restart the game if it's in a broken state
    if (game && !game.validateState()) {
        console.log('Attempting to recover from invalid game state...');
        try {
            game.newGame();
            console.log('Game state recovered successfully');
        } catch (recoveryError) {
            console.error('Failed to recover game state:', recoveryError);
            showErrorMessage('The game encountered an error and needs to be reloaded.');
        }
    }
});

// Export for debugging
window.app = {
    game: () => game,
    restart: () => {
        if (game) {
            game.newGame();
        }
    },
    getStats: () => Storage.getStats(),
    clearStats: () => Storage.clearAll()
};
