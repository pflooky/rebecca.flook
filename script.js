// Memory Card Game
class MemoryGame {
    constructor() {
        this.cards = [];
        this.flippedCards = [];
        this.moves = 0;
        this.pairsFound = 0;
        this.totalPairs = 8;
        this.canFlip = true;
        this.symbols = ['🌲', '🏐', '🍛', '🎲'];
        this.init();
    }

    init() {
        this.shuffleCards();
        this.renderBoard();
        this.setupEventListeners();
    }

    shuffleCards() {
        // Create pairs of cards (8 pairs = 16 cards total)
        const cardPairs = [...this.symbols, ...this.symbols, ...this.symbols, ...this.symbols];
        
        // Shuffle using Fisher-Yates algorithm
        for (let i = cardPairs.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cardPairs[i], cardPairs[j]] = [cardPairs[j], cardPairs[i]];
        }
        
        this.cards = cardPairs.map((symbol, index) => ({
            id: index,
            symbol: symbol,
            flipped: false,
            matched: false
        }));
    }

    renderBoard() {
        const gameBoard = document.getElementById('gameBoard');
        gameBoard.innerHTML = '';
        
        this.cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'game-card';
            cardElement.dataset.id = card.id;
            
            const cardFront = document.createElement('div');
            cardFront.className = 'card-front';
            cardFront.textContent = '?';
            
            const cardBack = document.createElement('div');
            cardBack.className = 'card-back';
            cardBack.textContent = card.symbol;
            
            cardElement.appendChild(cardFront);
            cardElement.appendChild(cardBack);
            
            if (card.matched) {
                cardElement.classList.add('matched');
            }
            
            gameBoard.appendChild(cardElement);
        });
    }

    setupEventListeners() {
        const gameBoard = document.getElementById('gameBoard');
        const resetBtn = document.getElementById('resetBtn');
        
        gameBoard.addEventListener('click', (e) => {
            const cardElement = e.target.closest('.game-card');
            if (!cardElement || !this.canFlip) return;
            
            const cardId = parseInt(cardElement.dataset.id);
            this.flipCard(cardId, cardElement);
        });
        
        resetBtn.addEventListener('click', () => {
            this.resetGame();
        });
    }

    flipCard(cardId, cardElement) {
        const card = this.cards[cardId];
        
        // Don't flip if already flipped, matched, or two cards are already flipped
        if (card.flipped || card.matched || this.flippedCards.length >= 2) {
            return;
        }
        
        // Flip the card
        card.flipped = true;
        cardElement.classList.add('flipped');
        this.flippedCards.push({ id: cardId, element: cardElement });
        
        // If two cards are flipped, check for match
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.updateStats();
            this.canFlip = false;
            
            setTimeout(() => {
                this.checkMatch();
            }, 1000);
        }
    }

    checkMatch() {
        const [card1, card2] = this.flippedCards;
        const cardData1 = this.cards[card1.id];
        const cardData2 = this.cards[card2.id];
        
        if (cardData1.symbol === cardData2.symbol) {
            // Match found!
            cardData1.matched = true;
            cardData2.matched = true;
            card1.element.classList.add('matched');
            card2.element.classList.add('matched');
            
            this.pairsFound++;
            this.updateStats();
            
            // Check if game is complete
            if (this.pairsFound === this.totalPairs) {
                this.showWinMessage();
            }
        } else {
            // No match - flip back
            cardData1.flipped = false;
            cardData2.flipped = false;
            card1.element.classList.remove('flipped');
            card2.element.classList.remove('flipped');
        }
        
        this.flippedCards = [];
        this.canFlip = true;
    }

    updateStats() {
        document.getElementById('moves').textContent = this.moves;
        document.getElementById('pairs').textContent = `${this.pairsFound}/${this.totalPairs}`;
    }

    showWinMessage() {
        const messageEl = document.getElementById('gameMessage');
        const emoji = ['🎉', '🌟', '✨'][Math.floor(Math.random() * 3)];
        messageEl.textContent = `${emoji} Congratulations! You found all pairs in ${this.moves} moves! ${emoji}`;
        messageEl.classList.add('show');
        
        // Add confetti effect
        this.createConfetti();
    }

    createConfetti() {
        const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#ffffff'];
        const confettiCount = 50;
        
        for (let i = 0; i < confettiCount; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.style.position = 'fixed';
                confetti.style.left = Math.random() * 100 + '%';
                confetti.style.top = '-10px';
                confetti.style.width = '10px';
                confetti.style.height = '10px';
                confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.borderRadius = '50%';
                confetti.style.pointerEvents = 'none';
                confetti.style.zIndex = '9999';
                confetti.style.animation = `confettiFall ${2 + Math.random() * 2}s linear forwards`;
                
                document.body.appendChild(confetti);
                
                setTimeout(() => {
                    confetti.remove();
                }, 4000);
            }, i * 20);
        }
    }

    resetGame() {
        this.cards = [];
        this.flippedCards = [];
        this.moves = 0;
        this.pairsFound = 0;
        this.canFlip = true;
        
        const messageEl = document.getElementById('gameMessage');
        messageEl.classList.remove('show');
        messageEl.textContent = '';
        
        this.shuffleCards();
        this.renderBoard();
        this.updateStats();
    }
}

// Confetti animation is defined in styles.css

// Smooth scroll for interest cards
document.querySelectorAll('.interest-card').forEach(card => {
    card.addEventListener('click', () => {
        const interest = card.dataset.interest;
        if (interest === 'boardgames') {
            document.getElementById('game').scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
    
    // Add parallax effect to hero section (disabled on mobile for performance)
    if (window.innerWidth > 768) {
        const hero = document.querySelector('.hero');
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            if (currentScroll <= hero.offsetHeight) {
                hero.style.transform = `translateY(${currentScroll * 0.5}px)`;
            }
        });
    }
    
    // Intersection Observer for fade-in animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.interest-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
});

