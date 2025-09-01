/**
 * Enhanced Falcon Fusion Game Class
 * Main game logic with improved features and bug fixes
 */

class FalconFusionGame {
    constructor() {
        // Game state
        this.deck = [];
        this.discardPile = [];
        this.playerHand = [];
        this.cpuHand = [];
        this.currentPlayer = 'player';
        this.gameDirection = 1; // 1 = clockwise, -1 = counterclockwise
        
        // Bang system
        this.playerBangs = 0;
        this.cpuBangs = 0;
        this.maxBangs = GAME_CONSTANTS.MAX_BANGS;
        
        // Game state flags
        this.gameOver = false;
        this.rouletteActive = false;
        this.skipTurns = 0;
        this.pendingWildColor = null;
        
        // Game statistics
        this.gameStats = {
            startTime: Date.now(),
            endTime: null,
            cardsPlayed: 0,
            rouletteAttempts: 0,
            rouletteSuccesses: 0,
            specialCardsPlayed: 0,
            cardsDrawn: 0
        };
        
        // Settings
        this.settings = Storage.getSettings();
        
        // Event handlers (bound methods)
        this.handleCardClick = this.handleCardClick.bind(this);
        this.handleColorSelection = this.handleColorSelection.bind(this);
        this.handleDeckClick = this.handleDeckClick.bind(this);
        this.handleRouletteTrigger = this.handleRouletteTrigger.bind(this);
        
        this.initializeGame();
    }

    /**
     * Initialize the game
     */
    initializeGame() {
        this.createDeck();
        this.shuffleDeck();
        this.dealInitialCards();
        this.setupEventListeners();
        this.updateDisplay();
        this.logMessage('🎮 New game started! Good luck!', 'system');
        this.checkPlayableCards();
    }

    /**
     * Create a standard UNO deck
     */
    createDeck() {
        this.deck = [];
        
        // Number cards
        GAME_CONSTANTS.COLORS.forEach(color => {
            GAME_CONSTANTS.NUMBERS.forEach(number => {
                const count = number === 0 ? 1 : 2;
                for (let i = 0; i < count; i++) {
                    this.deck.push({
                        type: 'number',
                        color: color,
                        value: number,
                        id: `${color}-${number}-${i}`
                    });
                }
            });
        });

        // Special cards
        GAME_CONSTANTS.COLORS.forEach(color => {
            GAME_CONSTANTS.SPECIAL_CARDS.forEach(special => {
                for (let i = 0; i < 2; i++) {
                    this.deck.push({
                        type: 'special',
                        color: color,
                        value: special,
                        id: `${color}-${special}-${i}`
                    });
                }
            });
        });

        // Wild cards
        GAME_CONSTANTS.WILD_CARDS.forEach(wild => {
            for (let i = 0; i < 4; i++) {
                this.deck.push({
                    type: 'wild',
                    color: 'wild',
                    value: wild,
                    id: `wild-${wild}-${i}`
                });
            }
        });
    }

    /**
     * Shuffle the deck
     */
    shuffleDeck() {
        this.deck = Utils.shuffleArray(this.deck);
    }

    /**
     * Deal initial cards to players
     */
    dealInitialCards() {
        // Deal 7 cards to each player
        for (let i = 0; i < GAME_CONSTANTS.INITIAL_HAND_SIZE; i++) {
            this.playerHand.push(this.deck.pop());
            this.cpuHand.push(this.deck.pop());
        }

        // Find a number card for the starting card
        let startCardIndex;
        do {
            startCardIndex = Utils.randomBetween(0, this.deck.length - 1);
        } while (this.deck[startCardIndex].type !== 'number');
        
        const startCard = this.deck.splice(startCardIndex, 1)[0];
        this.discardPile.push(startCard);
    }

    /**
     * Set up event listeners
     */
    setupEventListeners() {
        // Game controls
        document.getElementById('new-game-btn').addEventListener('click', () => this.newGame());
        document.getElementById('draw-card-btn').addEventListener('click', () => this.handleDeckClick());
        document.getElementById('toggle-sound-btn').addEventListener('click', () => this.toggleSound());
        
        // Modal controls
        document.getElementById('rules-button').addEventListener('click', () => this.showRules());
        document.getElementById('close-rules-btn').addEventListener('click', () => this.hideRules());
        document.getElementById('pull-trigger-btn').addEventListener('click', () => this.handleRouletteTrigger());
        document.getElementById('play-again-btn').addEventListener('click', () => this.newGame());
        
        // Color selection
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const color = e.target.getAttribute('data-color');
                this.handleColorSelection(color);
            });
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Modal backdrop clicks
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target);
            }
        });
    }

    /**
     * Handle card click events
     * @param {Object} card - Card object
     * @param {number} index - Card index in hand
     */
    async handleCardClick(card, index) {
        if (this.gameOver || this.rouletteActive || this.currentPlayer !== 'player') {
            return;
        }

        const currentCard = this.getCurrentCard();
        if (!this.canPlayCard(card, currentCard)) {
            this.logMessage('❌ Cannot play that card!', 'system');
            if (getAudioManager()) {
                getAudioManager().playSound('warning');
            }
            return;
        }

        await this.playCard(card, index, 'player');
    }

    /**
     * Handle color selection for wild cards
     * @param {string} color - Selected color
     */
    handleColorSelection(color) {
        if (!this.pendingWildColor) return;

        this.pendingWildColor.color = color;
        this.discardPile[this.discardPile.length - 1] = { ...this.pendingWildColor };
        this.pendingWildColor = null;

        this.hideColorSelector();
        this.logMessage(`🎨 Wild color changed to ${Utils.capitalizeFirst(color)}!`, 'player');
        
        if (getAudioManager()) {
            getAudioManager().playSound('success');
        }

        this.endTurn();
    }

    /**
     * Handle deck click (draw card)
     */
    handleDeckClick() {
        if (this.currentPlayer !== 'player' || this.gameOver || this.rouletteActive) {
            return;
        }

        this.drawCard('player');
    }

    /**
     * Handle roulette trigger
     */
    async handleRouletteTrigger() {
        if (!this.rouletteActive) return;

        const result = await this.performRoulette();
        await this.handleRouletteResult(result);
    }

    /**
     * Handle keyboard shortcuts
     * @param {KeyboardEvent} event - Keyboard event
     */
    handleKeyboard(event) {
        if (this.gameOver) return;

        switch (event.key) {
            case 'n':
            case 'N':
                if (event.ctrlKey || event.metaKey) {
                    event.preventDefault();
                    this.newGame();
                }
                break;
            case 'd':
            case 'D':
                if (this.currentPlayer === 'player' && !this.rouletteActive) {
                    this.handleDeckClick();
                }
                break;
            case 'Escape':
                this.hideAllModals();
                break;
            case 'r':
            case 'R':
                if (!event.ctrlKey && !event.metaKey) {
                    this.showRules();
                }
                break;
        }
    }

    /**
     * Play a card
     * @param {Object} card - Card to play
     * @param {number} index - Card index in hand
     * @param {string} player - Player ('player' or 'cpu')
     */
    async playCard(card, index, player) {
        PerformanceUtils.startTimer('playCard');
        
        try {
            // Remove card from hand
            const hand = player === 'player' ? this.playerHand : this.cpuHand;
            hand.splice(index, 1);
            
            // Add to discard pile
            this.discardPile.push({ ...card });
            
            // Update statistics
            this.gameStats.cardsPlayed++;
            if (card.type === 'special' || card.type === 'wild') {
                this.gameStats.specialCardsPlayed++;
            }
            
            // Play sound and animation
            if (getAudioManager()) {
                if (card.type === 'wild') {
                    getAudioManager().playSound('wildCard');
                } else if (card.type === 'special') {
                    getAudioManager().playSound('specialCard');
                } else {
                    getAudioManager().playSound('cardPlay');
                }
            }
            
            this.logMessage(`${player === 'player' ? '🎯 You' : '🤖 CPU'} played ${Utils.getCardName(card)}`, player);
            
            // Check for win condition
            if (hand.length === 0) {
                this.endGame(player);
                return;
            }
            
            // Handle special card effects
            if (card.type === 'special' || (card.type === 'wild' && card.value === 'wild_draw4')) {
                await this.handleSpecialCard(card, player);
            } else if (card.type === 'wild') {
                this.handleWildCard(card, player);
            } else {
                this.endTurn();
            }
            
            this.updateDisplay();
            
        } catch (error) {
            ErrorUtils.logGameError(error, 'playCard', this.getGameState());
        } finally {
            const duration = PerformanceUtils.endTimer('playCard');
            PerformanceUtils.logPerformance('playCard', duration);
        }
    }

    /**
     * Handle special card effects
     * @param {Object} card - Special card
     * @param {string} player - Player who played the card
     */
    async handleSpecialCard(card, player) {
        const isRouletteCard = ['skip', 'reverse', 'draw2', 'wild_draw4'].includes(card.value);
        
        if (isRouletteCard) {
            await this.triggerRoulette(card, player);
        } else {
            this.endTurn();
        }
    }

    /**
     * Handle wild card
     * @param {Object} card - Wild card
     * @param {string} player - Player who played the card
     */
    handleWildCard(card, player) {
        if (player === 'player') {
            this.showColorSelector();
            this.pendingWildColor = card;
        } else {
            // CPU chooses a random color
            const newColor = GAME_CONSTANTS.COLORS[Utils.randomBetween(0, GAME_CONSTANTS.COLORS.length - 1)];
            card.color = newColor;
            this.discardPile[this.discardPile.length - 1] = card;
            this.logMessage(`🤖 CPU chose ${Utils.capitalizeFirst(newColor)} color`, 'cpu');
            this.endTurn();
        }
    }

    /**
     * Trigger roulette for special cards
     * @param {Object} card - Card that triggered roulette
     * @param {string} player - Player who triggered it
     */
    async triggerRoulette(card, player) {
        this.rouletteActive = true;
        this.gameStats.rouletteAttempts++;
        
        const cardName = Utils.getCardName(card);
        this.logMessage(`🎰 ${player === 'player' ? 'You' : 'CPU'} played ${cardName} - ROULETTE TIME!`, 'roulette');
        
        if (getAudioManager()) {
            getAudioManager().playSound('rouletteStart');
        }
        
        this.showRouletteModal(card, player);
        
        if (player === 'cpu') {
            // Auto-trigger for CPU after delay
            await Utils.delay(2000);
            if (this.rouletteActive) {
                await this.handleRouletteTrigger();
            }
        }
    }

    /**
     * Perform the roulette (50% chance of bang)
     * @returns {boolean} - True if bang, false if click
     */
    async performRoulette() {
        if (getAudioManager()) {
            getAudioManager().playSound('rouletteSpin');
        }
        
        // Add spinning animation
        const chamber = document.getElementById('roulette-chamber-large');
        chamber.classList.add('spinning');
        
        // Simulate suspense delay
        await Utils.delay(GAME_CONSTANTS.ANIMATION_DURATIONS.ROULETTE_SPIN);
        
        const isBang = Math.random() < GAME_CONSTANTS.ROULETTE_CHANCE;
        
        // Update chamber display
        const chamberInner = chamber.querySelector('.chamber-inner');
        const resultElement = document.getElementById('roulette-result');
        
        if (isBang) {
            chamberInner.textContent = '💥';
            resultElement.textContent = '💥 BANG! 💥';
            resultElement.className = 'roulette-result bang';
            
            if (getAudioManager()) {
                getAudioManager().playSound('bang');
            }
        } else {
            chamberInner.textContent = '✅';
            resultElement.textContent = '✅ CLICK! Safe! ✅';
            resultElement.className = 'roulette-result click';
            
            this.gameStats.rouletteSuccesses++;
            
            if (getAudioManager()) {
                getAudioManager().playSound('click');
            }
        }
        
        chamber.classList.remove('spinning');
        await Utils.delay(1500);
        
        return isBang;
    }

    /**
     * Handle roulette result
     * @param {boolean} isBang - Whether the result was a bang
     */
    async handleRouletteResult(isBang) {
        const player = this.currentRoulettePlayer;
        const cardType = this.currentRouletteCard;
        
        if (isBang) {
            await this.handleRouletteBang(player, cardType);
        } else {
            await this.handleRouletteClick(player, cardType);
        }
        
        this.hideRouletteModal();
        this.rouletteActive = false;
        this.endTurn();
    }

    /**
     * Handle roulette bang result
     * @param {string} player - Player who got the bang
     * @param {string} cardType - Type of card that triggered roulette
     */
    async handleRouletteBang(player, cardType) {
        // Increment bang counter
        if (player === 'player') {
            this.playerBangs++;
            this.updateBangDisplay('player');
        } else {
            this.cpuBangs++;
            this.updateBangDisplay('cpu');
        }
        
        this.logMessage(`💥 ${player === 'player' ? 'You' : 'CPU'} got BANG! (${player === 'player' ? this.playerBangs : this.cpuBangs}/${this.maxBangs})`, 'bang');
        
        // Check for elimination
        if ((player === 'player' && this.playerBangs >= this.maxBangs) ||
            (player === 'cpu' && this.cpuBangs >= this.maxBangs)) {
            this.logMessage(`💀 ${player === 'player' ? 'You' : 'CPU'} ELIMINATED by 3 BANGS!`, 'bang');
            
            if (getAudioManager()) {
                getAudioManager().playSound('elimination');
            }
            
            await Utils.delay(1000);
            this.endGame(player === 'player' ? 'cpu' : 'player');
            return;
        }
        
        // Apply bang penalties
        switch (cardType) {
            case 'skip':
                this.skipTurns = 2;
                this.logMessage(`💥 ${player === 'player' ? 'You' : 'CPU'} must skip 2 turns!`, 'bang');
                break;
            case 'reverse':
                this.drawMultipleCards(player, 2);
                this.logMessage(`💥 ${player === 'player' ? 'You' : 'CPU'} drew 2 cards from reverse backfire!`, 'bang');
                break;
            case 'draw2':
                this.drawMultipleCards(player, 4);
                this.logMessage(`💥 ${player === 'player' ? 'You' : 'CPU'} drew 4 cards instead of 2!`, 'bang');
                break;
            case 'wild_draw4':
                this.drawMultipleCards(player, 6);
                this.logMessage(`💥 ${player === 'player' ? 'You' : 'CPU'} drew 6 cards instead of 4!`, 'bang');
                break;
        }
    }

    /**
     * Handle roulette click (safe) result
     * @param {string} player - Player who got the click
     * @param {string} cardType - Type of card that triggered roulette
     */
    async handleRouletteClick(player, cardType) {
        this.logMessage(`✅ ${player === 'player' ? 'You' : 'CPU'} got CLICK - safe!`, 'roulette');
        
        const opponent = player === 'player' ? 'cpu' : 'player';
        
        // Apply successful card effects
        switch (cardType) {
            case 'skip':
                this.logMessage(`⏭️ ${opponent === 'player' ? 'You' : 'CPU'} skip turn!`, 'system');
                this.endTurn(); // This will skip the opponent
                break;
            case 'reverse':
                this.gameDirection *= -1;
                this.updateDirectionDisplay();
                this.logMessage('🔄 Direction reversed!', 'system');
                break;
            case 'draw2':
                this.drawMultipleCards(opponent, 2);
                this.logMessage(`🃏 ${opponent === 'player' ? 'You' : 'CPU'} drew 2 cards!`, 'system');
                break;
            case 'wild_draw4':
                this.drawMultipleCards(opponent, 4);
                this.logMessage(`🃏 ${opponent === 'player' ? 'You' : 'CPU'} drew 4 cards!`, 'system');
                break;
        }
    }

    /**
     * Draw multiple cards for a player
     * @param {string} player - Player to draw cards
     * @param {number} count - Number of cards to draw
     */
    drawMultipleCards(player, count) {
        for (let i = 0; i < count; i++) {
            this.drawCard(player, false); // Don't end turn for each card
        }
    }

    /**
     * Draw a single card
     * @param {string} player - Player to draw card
     * @param {boolean} endTurnAfter - Whether to end turn after drawing
     */
    drawCard(player, endTurnAfter = true) {
        if (this.deck.length === 0) {
            this.reshuffleDeck();
        }

        if (this.deck.length === 0) {
            this.logMessage('⚠️ No more cards to draw!', 'system');
            return;
        }

        const card = this.deck.pop();
        const hand = player === 'player' ? this.playerHand : this.cpuHand;
        hand.push(card);
        
        this.gameStats.cardsDrawn++;
        
        this.logMessage(`🃏 ${player === 'player' ? 'You' : 'CPU'} drew a card`, player);
        
        if (getAudioManager()) {
            getAudioManager().playSound('cardDraw');
        }
        
        this.updateDisplay();
        
        if (endTurnAfter) {
            this.endTurn();
        }
    }

    /**
     * Reshuffle the deck from discard pile
     */
    reshuffleDeck() {
        if (this.discardPile.length <= 1) return;
        
        const topCard = this.discardPile.pop();
        this.deck = Utils.shuffleArray([...this.discardPile]);
        this.discardPile = [topCard];
        
        this.logMessage('🔄 Deck reshuffled from discard pile!', 'system');
    }

    /**
     * Check if a card can be played
     * @param {Object} card - Card to check
     * @param {Object} currentCard - Current top card
     * @returns {boolean} - True if playable
     */
    canPlayCard(card, currentCard) {
        if (!ValidationUtils.isValidCard(card) || !ValidationUtils.isValidCard(currentCard)) {
            return false;
        }
        
        // Wild cards can always be played
        if (card.type === 'wild') return true;
        
        // Match by color
        if (card.color === currentCard.color) return true;
        
        // Match by value
        if (card.value === currentCard.value) return true;
        
        return false;
    }

    /**
     * End current turn and switch to next player
     */
    endTurn() {
        // Handle skip turns
        if (this.skipTurns > 0 && this.currentPlayer === 'player') {
            this.skipTurns--;
            this.logMessage(`⏭️ Skipping turn (${this.skipTurns} skips remaining)`, 'system');
            if (this.skipTurns > 0) {
                return; // Don't switch players yet
            }
        }
        
        // Switch players
        this.currentPlayer = this.currentPlayer === 'player' ? 'cpu' : 'player';
        
        this.updateTurnDisplay();
        this.updateDisplay();
        
        // Handle CPU turn
        if (this.currentPlayer === 'cpu' && !this.gameOver) {
            setTimeout(() => this.cpuTurn(), this.settings.cpuThinkTime || 1500);
        } else if (this.currentPlayer === 'player') {
            this.checkPlayableCards();
        }
    }

    /**
     * CPU turn logic with improved AI
     */
    async cpuTurn() {
        if (this.gameOver || this.rouletteActive || this.currentPlayer !== 'cpu') {
            return;
        }

        const currentCard = this.getCurrentCard();
        const playableCards = this.cpuHand
            .map((card, index) => ({ card, index }))
            .filter(item => this.canPlayCard(item.card, currentCard));

        if (playableCards.length > 0) {
            // Enhanced CPU AI: prioritize cards strategically
            const chosenCard = this.chooseBestCpuCard(playableCards, currentCard);
            await this.playCard(chosenCard.card, chosenCard.index, 'cpu');
        } else {
            // CPU must draw
            this.drawCard('cpu');
        }
    }

    /**
     * Enhanced CPU card selection logic
     * @param {Array} playableCards - Available cards to play
     * @param {Object} currentCard - Current card on discard pile
     * @returns {Object} - Best card choice with index
     */
    chooseBestCpuCard(playableCards, currentCard) {
        // Priority system for CPU AI
        const cardPriorities = {
            'wild_draw4': 10,  // Highest priority - powerful but risky
            'draw2': 8,        // High priority - good for slowing opponent
            'skip': 7,         // Good for maintaining momentum
            'reverse': 6,      // Situational
            'wild': 5,         // Flexible but no immediate effect
            'number': 1        // Lowest priority
        };
        
        // Score each card
        const scoredCards = playableCards.map(item => {
            const { card } = item;
            let score = cardPriorities[card.value] || cardPriorities[card.type] || 0;
            
            // Bonus for matching color (helps get rid of cards)
            if (card.color === currentCard.color && card.type !== 'wild') {
                score += 2;
            }
            
            // Penalty if CPU has few cards (avoid risky plays)
            if (this.cpuHand.length <= 3 && ['wild_draw4', 'draw2', 'skip', 'reverse'].includes(card.value)) {
                score -= 3;
            }
            
            // Bonus if player has few cards (be more aggressive)
            if (this.playerHand.length <= 3 && ['draw2', 'wild_draw4'].includes(card.value)) {
                score += 3;
            }
            
            return { ...item, score };
        });
        
        // Sort by score and add some randomness
        scoredCards.sort((a, b) => {
            const scoreDiff = b.score - a.score;
            if (Math.abs(scoreDiff) <= 1) {
                return Math.random() - 0.5; // Random if scores are close
            }
            return scoreDiff;
        });
        
        return scoredCards[0];
    }

    /**
     * Check which cards are playable and update UI
     */
    checkPlayableCards() {
        if (this.currentPlayer !== 'player' || this.gameOver || this.rouletteActive) {
            return;
        }

        const currentCard = this.getCurrentCard();
        const playerHandElement = document.getElementById('player-hand');
        const cards = playerHandElement.querySelectorAll('.card');
        
        // Reset all cards
        cards.forEach(card => {
            card.classList.remove('playable');
            card.onclick = null;
            card.removeAttribute('tabindex');
            card.removeAttribute('role');
        });
        
        // Mark playable cards
        this.playerHand.forEach((card, index) => {
            if (this.canPlayCard(card, currentCard)) {
                const cardElement = cards[index];
                if (cardElement) {
                    cardElement.classList.add('playable');
                    cardElement.setAttribute('role', 'button');
                    cardElement.setAttribute('tabindex', '0');
                    cardElement.onclick = () => this.handleCardClick(card, index);
                    
                    // Keyboard support
                    cardElement.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            this.handleCardClick(card, index);
                        }
                    });
                }
            }
        });
        
        // Check if player can play any cards
        const hasPlayableCards = this.playerHand.some(card => this.canPlayCard(card, currentCard));
        if (!hasPlayableCards) {
            this.logMessage('⚠️ No playable cards - you must draw!', 'system');
        }
    }

    /**
     * Get current top card from discard pile
     * @returns {Object} - Current card
     */
    getCurrentCard() {
        return this.discardPile[this.discardPile.length - 1];
    }

    /**
     * End the game
     * @param {string} winner - Winner ('player' or 'cpu')
     */
    endGame(winner) {
        this.gameOver = true;
        this.gameStats.endTime = Date.now();
        
        // Play appropriate sound
        if (getAudioManager()) {
            if (winner === 'player') {
                getAudioManager().playSound('win');
            } else {
                getAudioManager().playSound('lose');
            }
        }
        
        // Log final message
        const winReason = this.getWinReason(winner);
        this.logMessage(`🏆 Game Over! ${winner === 'player' ? 'You' : 'CPU'} win${winner === 'player' ? '' : 's'}! ${winReason}`, 'system');
        
        // Save statistics
        const stats = Utils.calculateGameStats({
            ...this.gameStats,
            winner,
            playerBangs: this.playerBangs,
            cpuBangs: this.cpuBangs
        });
        Storage.saveStats(stats);
        
        // Show game over modal
        setTimeout(() => this.showGameOverModal(winner, stats), 1000);
    }

    /**
     * Get the reason for winning
     * @param {string} winner - Winner of the game
     * @returns {string} - Win reason
     */
    getWinReason(winner) {
        const loser = winner === 'player' ? 'cpu' : 'player';
        const loserBangs = loser === 'player' ? this.playerBangs : this.cpuBangs;
        const winnerCards = winner === 'player' ? this.playerHand.length : this.cpuHand.length;
        
        if (loserBangs >= this.maxBangs) {
            return 'Opponent eliminated by 3 BANGs!';
        } else if (winnerCards === 0) {
            return 'All cards played!';
        }
        
        return '';
    }

    /**
     * Start a new game
     */
    newGame() {
        // Reset all game state
        this.deck = [];
        this.discardPile = [];
        this.playerHand = [];
        this.cpuHand = [];
        this.currentPlayer = 'player';
        this.gameDirection = 1;
        this.playerBangs = 0;
        this.cpuBangs = 0;
        this.gameOver = false;
        this.rouletteActive = false;
        this.skipTurns = 0;
        this.pendingWildColor = null;
        
        // Reset statistics
        this.gameStats = {
            startTime: Date.now(),
            endTime: null,
            cardsPlayed: 0,
            rouletteAttempts: 0,
            rouletteSuccesses: 0,
            specialCardsPlayed: 0,
            cardsDrawn: 0
        };
        
        // Hide all modals
        this.hideAllModals();
        
        // Clear game log
        document.getElementById('game-log').innerHTML = '';
        
        // Restart game
        this.initializeGame();
    }

    /**
     * Update all display elements
     */
    updateDisplay() {
        this.updateHands();
        this.updateCurrentCard();
        this.updateCounters();
        this.updateBangDisplays();
    }

    /**
     * Update player and CPU hands display
     */
    updateHands() {
        // Update player hand
        const playerHandElement = document.getElementById('player-hand');
        playerHandElement.innerHTML = '';
        
        this.playerHand.forEach((card, index) => {
            const cardElement = DOMUtils.createCardElement(card, { isClickable: true });
            playerHandElement.appendChild(cardElement);
        });

        // Update CPU hand (show card backs)
        const cpuHandElement = document.getElementById('cpu-hand');
        cpuHandElement.innerHTML = '';
        
        this.cpuHand.forEach(() => {
            const cardElement = DOMUtils.createCardElement({}, { showBack: true });
            cpuHandElement.appendChild(cardElement);
        });
    }

    /**
     * Update current card display
     */
    updateCurrentCard() {
        const currentCardElement = document.getElementById('current-card-display');
        const currentCard = this.getCurrentCard();
        
        if (currentCard) {
            currentCardElement.innerHTML = '';
            const cardElement = DOMUtils.createCardElement(currentCard, { size: 'large' });
            cardElement.classList.add('current-card');
            currentCardElement.appendChild(cardElement);
        }
    }

    /**
     * Update various counters
     */
    updateCounters() {
        // Update card counts
        AnimationUtils.animateNumber(document.getElementById('player-card-count'), this.playerHand.length);
        AnimationUtils.animateNumber(document.getElementById('cpu-card-count'), this.cpuHand.length);
        AnimationUtils.animateNumber(document.getElementById('deck-count'), this.deck.length);
    }

    /**
     * Update bang displays for both players
     */
    updateBangDisplays() {
        this.updateBangDisplay('player');
        this.updateBangDisplay('cpu');
    }

    /**
     * Update bang display for a specific player
     * @param {string} player - Player ('player' or 'cpu')
     */
    updateBangDisplay(player) {
        const bangCount = player === 'player' ? this.playerBangs : this.cpuBangs;
        
        // Update counter text
        const counterElement = document.getElementById(`${player}-bangs`);
        AnimationUtils.animateNumber(counterElement, bangCount);
        
        // Update bang indicators
        for (let i = 1; i <= this.maxBangs; i++) {
            const indicator = document.getElementById(`${player}-bang-${i}`);
            if (indicator) {
                if (i <= bangCount) {
                    indicator.classList.add('active');
                    indicator.textContent = '💀';
                } else {
                    indicator.classList.remove('active');
                    indicator.textContent = '💥';
                }
            }
        }
    }

    /**
     * Update turn display
     */
    updateTurnDisplay() {
        const turnElement = document.getElementById('current-turn');
        const newText = this.currentPlayer === 'player' ? 'You' : 'CPU';
        DOMUtils.updateTextWithAnimation(turnElement, newText);
    }

    /**
     * Update direction display
     */
    updateDirectionDisplay() {
        const directionElement = document.getElementById('game-direction');
        const newText = this.gameDirection === 1 ? 'Clockwise' : 'Counter-clockwise';
        DOMUtils.updateTextWithAnimation(directionElement, newText);
    }

    /**
     * Log a message to the game log
     * @param {string} message - Message to log
     * @param {string} type - Message type for styling
     */
    logMessage(message, type = 'system') {
        const logElement = document.getElementById('game-log');
        const logEntry = document.createElement('div');
        
        logEntry.className = `log-entry ${type}`;
        logEntry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
        
        logElement.appendChild(logEntry);
        logElement.scrollTop = logElement.scrollHeight;
        
        // Announce important messages to screen readers
        if (['bang', 'roulette', 'system'].includes(type)) {
            A11yUtils.announce(message, type === 'bang' ? 'assertive' : 'polite');
        }
    }

    // Modal management methods
    
    showRules() {
        this.showModal('rules-modal');
    }

    hideRules() {
        this.hideModal(document.getElementById('rules-modal'));
    }

    showColorSelector() {
        document.getElementById('color-selector').style.display = 'block';
    }

    hideColorSelector() {
        document.getElementById('color-selector').style.display = 'none';
    }

    showRouletteModal(card, player) {
        this.currentRouletteCard = card.value;
        this.currentRoulettePlayer = player;
        
        const modal = document.getElementById('roulette-modal');
        const description = document.getElementById('roulette-description');
        
        const riskDescription = this.getRouletteRiskDescription(card.value, player);
        description.textContent = riskDescription;
        
        // Reset roulette display
        const chamber = document.getElementById('roulette-chamber-large');
        const chamberInner = chamber.querySelector('.chamber-inner');
        const result = document.getElementById('roulette-result');
        
        chamberInner.textContent = '🎯';
        result.textContent = '';
        result.className = 'roulette-result';
        chamber.classList.remove('spinning');
        
        this.showModal('roulette-modal');
    }

    hideRouletteModal() {
        this.hideModal(document.getElementById('roulette-modal'));
    }

    showGameOverModal(winner, stats) {
        const modal = document.getElementById('game-over-modal');
        const title = document.getElementById('game-over-title');
        const message = document.getElementById('game-over-message');
        const statsElement = document.getElementById('game-over-stats');
        
        if (winner === 'player') {
            title.textContent = '🎉 Victory!';
            message.textContent = 'Congratulations! You survived the roulette and won!';
        } else {
            title.textContent = '💥 Defeat!';
            message.textContent = 'The CPU outplayed you this time. Better luck next round!';
        }
        
        // Display game statistics
        const duration = Math.round((stats.duration || 0) / 1000);
        statsElement.innerHTML = `
            <h4>Game Statistics</h4>
            <p>Duration: ${Utils.formatTime(duration)}</p>
            <p>Cards Played: ${stats.totalCardsPlayed || 0}</p>
            <p>Roulette Attempts: ${stats.rouletteAttempts || 0}</p>
            <p>Total BANGs: ${stats.totalBangs || 0}</p>
        `;
        
        this.showModal('game-over-modal');
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('show');
            modal.setAttribute('aria-hidden', 'false');
            
            // Focus first focusable element
            const focusable = modal.querySelector('button, [tabindex]:not([tabindex="-1"])');
            if (focusable) {
                setTimeout(() => A11yUtils.focusElement(focusable), 100);
            }
        }
    }

    hideModal(modal) {
        if (modal) {
            modal.classList.remove('show');
            modal.setAttribute('aria-hidden', 'true');
        }
    }

    hideAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            this.hideModal(modal);
        });
        this.hideColorSelector();
    }

    /**
     * Get roulette risk description
     * @param {string} cardValue - Card value that triggered roulette
     * @param {string} player - Player who played the card
     * @returns {string} - Risk description
     */
    getRouletteRiskDescription(cardValue, player) {
        const playerName = player === 'player' ? 'You' : 'CPU';
        const opponentName = player === 'player' ? 'CPU' : 'You';
        
        const descriptions = {
            skip: `${playerName} played Skip! CLICK = ${opponentName} skips turn | BANG = ${playerName} skips 2 turns`,
            reverse: `${playerName} played Reverse! CLICK = Direction reverses | BANG = Backfires + draw 2 cards`,
            draw2: `${playerName} played Draw 2! CLICK = ${opponentName} draws 2 | BANG = ${playerName} draws 4`,
            wild_draw4: `${playerName} played Wild +4! CLICK = ${opponentName} draws 4 | BANG = ${playerName} draws 6`
        };
        
        return descriptions[cardValue] || 'Pull the trigger and see what happens...';
    }

    /**
     * Toggle sound on/off
     */
    toggleSound() {
        const audioManager = getAudioManager();
        if (audioManager) {
            const enabled = audioManager.toggleAudio();
            this.settings.soundEnabled = enabled;
            Storage.saveSettings(this.settings);
            
            const button = document.getElementById('toggle-sound-btn');
            button.textContent = enabled ? '🔊 Sound: ON' : '🔇 Sound: OFF';
            
            this.logMessage(`🔊 Sound ${enabled ? 'enabled' : 'disabled'}`, 'system');
        }
    }

    /**
     * Get current game state for debugging/validation
     * @returns {Object} - Current game state
     */
    getGameState() {
        return {
            playerHand: this.playerHand,
            cpuHand: this.cpuHand,
            deck: this.deck,
            discardPile: this.discardPile,
            currentPlayer: this.currentPlayer,
            playerBangs: this.playerBangs,
            cpuBangs: this.cpuBangs,
            gameOver: this.gameOver,
            rouletteActive: this.rouletteActive,
            skipTurns: this.skipTurns
        };
    }

    /**
     * Validate current game state
     * @returns {boolean} - True if valid
     */
    validateState() {
        const validation = ValidationUtils.validateGameState(this.getGameState());
        if (!validation.valid) {
            console.error('Game state validation failed:', validation.errors);
            return false;
        }
        return true;
    }
}

// Export for use in main.js
window.FalconFusionGame = FalconFusionGame;
