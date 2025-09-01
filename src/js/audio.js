/**
 * Enhanced Audio System for Falcon Fusion
 * Provides immersive sound effects and music management
 */

class AudioManager {
    constructor() {
        this.audioContext = null;
        this.sounds = {};
        this.enabled = true;
        this.volume = 0.7;
        this.initializeAudio();
    }

    /**
     * Initialize the audio context and create sound generators
     */
    async initializeAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.createSoundEffects();
        } catch (error) {
            console.warn('Audio initialization failed:', error);
            this.enabled = false;
        }
    }

    /**
     * Create all sound effect generators
     */
    createSoundEffects() {
        this.sounds = {
            cardPlay: this.createCardPlaySound(),
            cardDraw: this.createCardDrawSound(),
            click: this.createClickSound(),
            bang: this.createBangSound(),
            rouletteStart: this.createRouletteStartSound(),
            rouletteSpin: this.createRouletteSpinSound(),
            win: this.createWinSound(),
            lose: this.createLoseSound(),
            elimination: this.createEliminationSound(),
            buttonHover: this.createButtonHoverSound(),
            buttonClick: this.createButtonClickSound(),
            specialCard: this.createSpecialCardSound(),
            wildCard: this.createWildCardSound(),
            warning: this.createWarningSound(),
            success: this.createSuccessSound()
        };
    }

    /**
     * Play a sound effect by name
     * @param {string} soundName - Name of the sound to play
     * @param {number} volumeMultiplier - Optional volume multiplier (0-1)
     */
    playSound(soundName, volumeMultiplier = 1) {
        if (!this.enabled || !this.audioContext || !this.sounds[soundName]) {
            return;
        }

        try {
            this.sounds[soundName](this.volume * volumeMultiplier);
        } catch (error) {
            console.warn(`Failed to play sound ${soundName}:`, error);
        }
    }

    /**
     * Toggle audio on/off
     */
    toggleAudio() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    /**
     * Set master volume
     * @param {number} volume - Volume level (0-1)
     */
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
    }

    /**
     * Resume audio context if suspended (required by some browsers)
     */
    async resumeAudio() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }
    }

    // Sound Effect Generators

    createCardPlaySound() {
        return (volume = this.volume) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(600, this.audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.15);
        };
    }

    createCardDrawSound() {
        return (volume = this.volume) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime);
            oscillator.frequency.linearRampToValueAtTime(200, this.audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(volume * 0.2, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.1);
        };
    }

    createClickSound() {
        return (volume = this.volume) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(1200, this.audioContext.currentTime + 0.05);
            
            gainNode.gain.setValueAtTime(volume * 0.4, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.1);
        };
    }

    createBangSound() {
        return (volume = this.volume) => {
            // Create a more realistic bang sound with noise
            const oscillator1 = this.audioContext.createOscillator();
            const oscillator2 = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();
            
            oscillator1.connect(gainNode);
            oscillator2.connect(gainNode);
            gainNode.connect(filter);
            filter.connect(this.audioContext.destination);
            
            // Low frequency explosion
            oscillator1.frequency.setValueAtTime(150, this.audioContext.currentTime);
            oscillator1.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 0.3);
            
            // High frequency crack
            oscillator2.frequency.setValueAtTime(1000, this.audioContext.currentTime);
            oscillator2.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.1);
            
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2000, this.audioContext.currentTime);
            filter.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.3);
            
            gainNode.gain.setValueAtTime(volume * 0.6, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);
            
            oscillator1.start(this.audioContext.currentTime);
            oscillator2.start(this.audioContext.currentTime);
            oscillator1.stop(this.audioContext.currentTime + 0.4);
            oscillator2.stop(this.audioContext.currentTime + 0.15);
        };
    }

    createRouletteStartSound() {
        return (volume = this.volume) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(220, this.audioContext.currentTime);
            oscillator.frequency.linearRampToValueAtTime(440, this.audioContext.currentTime + 0.5);
            
            gainNode.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.6);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.6);
        };
    }

    createRouletteSpinSound() {
        return (volume = this.volume) => {
            // Create spinning chamber sound
            for (let i = 0; i < 20; i++) {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                const startTime = this.audioContext.currentTime + (i * 0.1);
                const frequency = 300 + (i * 10) + (Math.random() * 50);
                
                oscillator.frequency.setValueAtTime(frequency, startTime);
                gainNode.gain.setValueAtTime(volume * 0.1, startTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.08);
                
                oscillator.start(startTime);
                oscillator.stop(startTime + 0.08);
            }
        };
    }

    createWinSound() {
        return (volume = this.volume) => {
            // Victory fanfare
            const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
            
            notes.forEach((frequency, index) => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                const startTime = this.audioContext.currentTime + (index * 0.15);
                
                oscillator.frequency.setValueAtTime(frequency, startTime);
                gainNode.gain.setValueAtTime(volume * 0.4, startTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
                
                oscillator.start(startTime);
                oscillator.stop(startTime + 0.3);
            });
        };
    }

    createLoseSound() {
        return (volume = this.volume) => {
            // Descending defeat sound
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(150, this.audioContext.currentTime + 1);
            
            gainNode.gain.setValueAtTime(volume * 0.5, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1.2);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 1.2);
        };
    }

    createEliminationSound() {
        return (volume = this.volume) => {
            // Dramatic elimination sound with multiple oscillators
            for (let i = 0; i < 5; i++) {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                const startTime = this.audioContext.currentTime + (i * 0.1);
                const frequency = 100 + (i * 50);
                
                oscillator.frequency.setValueAtTime(frequency, startTime);
                oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.5, startTime + 0.2);
                
                gainNode.gain.setValueAtTime(volume * 0.4, startTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
                
                oscillator.start(startTime);
                oscillator.stop(startTime + 0.3);
            }
        };
    }

    createButtonHoverSound() {
        return (volume = this.volume) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
            gainNode.gain.setValueAtTime(volume * 0.1, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.05);
        };
    }

    createButtonClickSound() {
        return (volume = this.volume) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.1);
        };
    }

    createSpecialCardSound() {
        return (volume = this.volume) => {
            // Magical/special sound for special cards
            const oscillator1 = this.audioContext.createOscillator();
            const oscillator2 = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator1.connect(gainNode);
            oscillator2.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator1.frequency.setValueAtTime(523.25, this.audioContext.currentTime); // C5
            oscillator2.frequency.setValueAtTime(783.99, this.audioContext.currentTime); // G5
            
            oscillator1.frequency.exponentialRampToValueAtTime(659.25, this.audioContext.currentTime + 0.2); // E5
            oscillator2.frequency.exponentialRampToValueAtTime(1046.50, this.audioContext.currentTime + 0.2); // C6
            
            gainNode.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
            
            oscillator1.start(this.audioContext.currentTime);
            oscillator2.start(this.audioContext.currentTime);
            oscillator1.stop(this.audioContext.currentTime + 0.3);
            oscillator2.stop(this.audioContext.currentTime + 0.3);
        };
    }

    createWildCardSound() {
        return (volume = this.volume) => {
            // Colorful wild card sound
            const frequencies = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
            
            frequencies.forEach((freq, index) => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                const startTime = this.audioContext.currentTime + (index * 0.05);
                
                oscillator.frequency.setValueAtTime(freq, startTime);
                gainNode.gain.setValueAtTime(volume * 0.2, startTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.2);
                
                oscillator.start(startTime);
                oscillator.stop(startTime + 0.2);
            });
        };
    }

    createWarningSound() {
        return (volume = this.volume) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(880, this.audioContext.currentTime);
            
            // Create warning pattern
            for (let i = 0; i < 3; i++) {
                const startTime = this.audioContext.currentTime + (i * 0.2);
                gainNode.gain.setValueAtTime(volume * 0.3, startTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.1);
            }
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.6);
        };
    }

    createSuccessSound() {
        return (volume = this.volume) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(523.25, this.audioContext.currentTime); // C5
            oscillator.frequency.exponentialRampToValueAtTime(783.99, this.audioContext.currentTime + 0.1); // G5
            
            gainNode.gain.setValueAtTime(volume * 0.4, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.2);
        };
    }

    /**
     * Create ambient background music (optional)
     * Can be used for menu or gameplay ambience
     */
    createAmbientMusic() {
        return (volume = this.volume) => {
            // Soft, atmospheric background music
            const frequencies = [130.81, 146.83, 164.81, 174.61]; // C3, D3, E3, F3
            
            frequencies.forEach((freq, index) => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                const filter = this.audioContext.createBiquadFilter();
                
                oscillator.connect(filter);
                filter.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
                
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(800, this.audioContext.currentTime);
                
                const startTime = this.audioContext.currentTime + (index * 0.5);
                
                gainNode.gain.setValueAtTime(0, startTime);
                gainNode.gain.linearRampToValueAtTime(volume * 0.05, startTime + 1);
                gainNode.gain.setValueAtTime(volume * 0.05, startTime + 8);
                gainNode.gain.linearRampToValueAtTime(0, startTime + 10);
                
                oscillator.start(startTime);
                oscillator.stop(startTime + 10);
            });
        };
    }

    /**
     * Play a sequence of sounds for dramatic effect
     * @param {Array} soundSequence - Array of {sound: string, delay: number} objects
     */
    playSoundSequence(soundSequence) {
        if (!this.enabled) return;
        
        soundSequence.forEach(({ sound, delay, volume = 1 }) => {
            setTimeout(() => {
                this.playSound(sound, volume);
            }, delay);
        });
    }

    /**
     * Create a tense countdown sound
     * @param {number} duration - Duration in seconds
     * @param {Function} callback - Called when countdown finishes
     */
    playCountdown(duration = 3, callback = null) {
        if (!this.enabled) {
            if (callback) setTimeout(callback, duration * 1000);
            return;
        }

        const beeps = duration;
        for (let i = 0; i < beeps; i++) {
            setTimeout(() => {
                this.playSound('warning');
            }, i * 1000);
        }

        if (callback) {
            setTimeout(callback, duration * 1000);
        }
    }
}

// Global audio manager instance
let audioManager = null;

// Initialize audio on user interaction (required by browsers)
function initializeAudioOnInteraction() {
    if (!audioManager) {
        audioManager = new AudioManager();
        
        // Add subtle hover sounds to buttons
        document.addEventListener('mouseover', (e) => {
            if (e.target.matches('button, .card.playable')) {
                audioManager.playSound('buttonHover', 0.3);
            }
        });

        // Add click sounds to buttons
        document.addEventListener('click', (e) => {
            if (e.target.matches('button')) {
                audioManager.playSound('buttonClick', 0.5);
            }
        });
    }
    
    if (audioManager.audioContext) {
        audioManager.resumeAudio();
    }
}

// Auto-initialize on first user interaction
document.addEventListener('click', initializeAudioOnInteraction, { once: true });
document.addEventListener('keydown', initializeAudioOnInteraction, { once: true });

// Export for use in other modules
window.AudioManager = AudioManager;
window.getAudioManager = () => audioManager;
