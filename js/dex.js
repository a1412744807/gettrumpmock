// DEX UI Controller

class DEXController {
    constructor() {
        this.modal = null;
        this.isOpen = false;
        this.currentAmount = '';
        this.expectedOutput = 0;
        this.minOutput = 0;
        this.gasCost = 0;
        this.updateTimer = null;
    }

    // Initialize DEX modal
    init() {
        this.modal = document.getElementById('dexModal');
        if (!this.modal) {
            console.error('DEX modal not found');
            return;
        }

        this.setupEventListeners();
        this.updateUIState();
    }

    // Setup all event listeners
    setupEventListeners() {
        // Close button
        const closeBtn = this.modal.querySelector('.dex-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.close());
        }

        // Click outside to close
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.close();
            }
        });

        // Connect/Disconnect wallet button
        const walletBtn = document.getElementById('connectWalletBtn');
        if (walletBtn) {
            walletBtn.addEventListener('click', () => this.handleWalletButton());
        }

        // Swap input
        const swapInput = document.getElementById('swapInput');
        if (swapInput) {
            swapInput.addEventListener('input', (e) => this.handleAmountChange(e.target.value));
        }

        // Max button
        const maxBtn = document.getElementById('maxBtn');
        if (maxBtn) {
            maxBtn.addEventListener('click', () => this.setMaxAmount());
        }

        // Slippage buttons
        const slippageBtns = document.querySelectorAll('.slippage-btn');
        slippageBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const slippage = parseFloat(e.target.dataset.slippage);
                this.setSlippage(slippage);
            });
        });

        // Custom slippage
        const customSlippage = document.getElementById('customSlippage');
        if (customSlippage) {
            customSlippage.addEventListener('input', (e) => {
                const slippage = parseFloat(e.target.value);
                if (!isNaN(slippage) && slippage >= 0 && slippage <= 100) {
                    this.setSlippage(slippage, true);
                }
            });
        }

        // Swap button
        const swapBtn = document.getElementById('swapBtn');
        if (swapBtn) {
            swapBtn.addEventListener('click', () => this.handleSwap());
        }
    }

    // Open modal
    open() {
        if (this.modal) {
            this.modal.classList.add('active');
            this.isOpen = true;
            document.body.style.overflow = 'hidden';
            this.updateUIState();
        }
    }

    // Close modal
    close() {
        if (this.modal) {
            this.modal.classList.remove('active');
            this.isOpen = false;
            document.body.style.overflow = '';
            this.clearMessages();
        }
    }

    // Handle wallet connect/disconnect
    async handleWalletButton() {
        if (walletManager.isConnected) {
            // Disconnect
            walletManager.disconnect();
            this.updateUIState();
            this.showMessage('钱包已断开连接', 'info');
        } else {
            // Connect
            this.showLoading('正在连接钱包...');
            const result = await walletManager.connect();
            this.hideLoading();
            
            if (result.success) {
                this.updateUIState();
                this.showMessage(result.message, 'success');
            } else {
                this.showMessage(result.error, 'error');
            }
        }
    }

    // Update UI based on wallet state
    updateUIState() {
        const walletDisconnected = document.querySelector('.wallet-disconnected');
        const walletConnected = document.querySelector('.wallet-connected');
        const swapSection = document.querySelector('.swap-section');
        const networkWarning = document.querySelector('.network-warning');

        if (walletManager.isConnected) {
            // Show connected state
            if (walletDisconnected) walletDisconnected.style.display = 'none';
            if (walletConnected) walletConnected.style.display = 'flex';
            if (swapSection) swapSection.style.display = 'block';

            // Update wallet info
            const addressEl = document.getElementById('walletAddress');
            if (addressEl) {
                addressEl.textContent = walletManager.getFormattedAddress();
            }

            const bnbBalanceEl = document.getElementById('bnbBalance');
            if (bnbBalanceEl && walletManager.balance) {
                bnbBalanceEl.textContent = `${parseFloat(walletManager.balance).toFixed(4)} BNB`;
            }

            const bnbBalance2El = document.getElementById('bnbBalance2');
            if (bnbBalance2El && walletManager.balance) {
                bnbBalance2El.textContent = parseFloat(walletManager.balance).toFixed(4);
            }

            const tokenBalanceEl = document.getElementById('tokenBalance');
            if (tokenBalanceEl && walletManager.tokenBalance) {
                tokenBalanceEl.textContent = `${parseFloat(walletManager.tokenBalance).toFixed(2)} ${CONTRACTS.TOKEN_SYMBOL}`;
            }

            // Check network
            if (walletManager.chainId !== ACTIVE_NETWORK.chainIdDecimal) {
                if (networkWarning) networkWarning.classList.add('active');
            } else {
                if (networkWarning) networkWarning.classList.remove('active');
            }

            // Update button text
            const walletBtn = document.getElementById('connectWalletBtn');
            if (walletBtn) {
                walletBtn.textContent = '断开连接';
                walletBtn.classList.add('disconnect');
            }
        } else {
            // Show disconnected state
            if (walletDisconnected) walletDisconnected.style.display = 'block';
            if (walletConnected) walletConnected.style.display = 'none';
            if (swapSection) swapSection.style.display = 'none';
            if (networkWarning) networkWarning.classList.remove('active');

            // Update button text
            const walletBtn = document.getElementById('connectWalletBtn');
            if (walletBtn) {
                walletBtn.textContent = '连接钱包';
                walletBtn.classList.remove('disconnect');
            }
        }

        this.updateSwapButton();
    }

    // Handle amount input change
    async handleAmountChange(value) {
        this.currentAmount = value;

        // Clear previous timer
        if (this.updateTimer) {
            clearTimeout(this.updateTimer);
        }

        // Debounce updates
        this.updateTimer = setTimeout(async () => {
            if (value && parseFloat(value) > 0) {
                await this.updateQuote();
            } else {
                this.clearQuote();
            }
        }, UI_CONFIG.QUOTE_DEBOUNCE_DELAY || 500);
    }

    // Set maximum amount
    setMaxAmount() {
        if (walletManager.balance) {
            // Reserve gas for transaction fees (configurable)
            const gasReserve = UI_CONFIG.GAS_RESERVE || 0.01;
            const maxAmount = Math.max(0, parseFloat(walletManager.balance) - gasReserve);
            const swapInput = document.getElementById('swapInput');
            if (swapInput) {
                swapInput.value = maxAmount.toFixed(4);
                this.handleAmountChange(maxAmount.toFixed(4));
            }
        }
    }

    // Update quote for swap
    async updateQuote() {
        try {
            const amount = parseFloat(this.currentAmount);
            if (!amount || amount <= 0) return;

            // Get quote
            const quote = await swapManager.getAmountOut(amount);
            this.expectedOutput = quote.output;
            this.minOutput = quote.minOutput;

            // Update UI
            const outputEl = document.getElementById('outputAmount');
            if (outputEl) {
                outputEl.textContent = this.expectedOutput.toFixed(4);
            }

            const minOutputEl = document.getElementById('minOutput');
            if (minOutputEl) {
                minOutputEl.textContent = `${this.minOutput.toFixed(4)} ${CONTRACTS.TOKEN_SYMBOL}`;
            }

            // Get gas estimate
            const gasEstimate = await swapManager.estimateSwapGas(amount);
            this.gasCost = gasEstimate.gasCost;

            const gasCostEl = document.getElementById('gasCost');
            if (gasCostEl) {
                gasCostEl.textContent = `${this.gasCost.toFixed(4)} BNB`;
            }

            const gasPriceEl = document.getElementById('gasPrice');
            if (gasPriceEl) {
                gasPriceEl.textContent = `${gasEstimate.gasPrice} Gwei`;
            }

            this.updateSwapButton();
        } catch (error) {
            console.error('Error updating quote:', error);
        }
    }

    // Clear quote
    clearQuote() {
        this.expectedOutput = 0;
        this.minOutput = 0;
        this.gasCost = 0;

        const outputEl = document.getElementById('outputAmount');
        if (outputEl) outputEl.textContent = '0.0000';

        const minOutputEl = document.getElementById('minOutput');
        if (minOutputEl) minOutputEl.textContent = `0.0000 ${CONTRACTS.TOKEN_SYMBOL}`;

        const gasCostEl = document.getElementById('gasCost');
        if (gasCostEl) gasCostEl.textContent = '0.0000 BNB';

        this.updateSwapButton();
    }

    // Set slippage tolerance
    setSlippage(slippage, isCustom = false) {
        swapManager.setSlippage(slippage);

        // Update button states
        const slippageBtns = document.querySelectorAll('.slippage-btn');
        slippageBtns.forEach(btn => {
            if (parseFloat(btn.dataset.slippage) === slippage && !isCustom) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Update quote with new slippage
        if (this.currentAmount && parseFloat(this.currentAmount) > 0) {
            this.updateQuote();
        }
    }

    // Update swap button state
    updateSwapButton() {
        const swapBtn = document.getElementById('swapBtn');
        if (!swapBtn) return;

        if (!walletManager.isConnected) {
            swapBtn.textContent = '请先连接钱包';
            swapBtn.disabled = true;
        } else if (!this.currentAmount || parseFloat(this.currentAmount) <= 0) {
            swapBtn.textContent = '输入金额';
            swapBtn.disabled = true;
        } else if (parseFloat(this.currentAmount) > parseFloat(walletManager.balance)) {
            swapBtn.textContent = 'BNB余额不足';
            swapBtn.disabled = true;
        } else {
            swapBtn.textContent = '兑换';
            swapBtn.disabled = false;
        }
    }

    // Handle swap execution
    async handleSwap() {
        try {
            const amount = parseFloat(this.currentAmount);
            if (!amount || amount <= 0) {
                this.showMessage(ERROR_MESSAGES.INVALID_AMOUNT, 'error');
                return;
            }

            this.clearMessages();
            this.setSwapButtonLoading(true);

            // Execute swap
            const result = await swapManager.swapBNBForTokens(amount, this.minOutput);

            if (result.success) {
                this.showMessage(result.message, 'info');
                
                // Wait for confirmation
                const receipt = await swapManager.waitForTransaction(result.txHash);
                
                if (receipt.success) {
                    this.showMessage(receipt.message, 'success');
                    this.showTransactionLink(result.txHash);
                    
                    // Update balances
                    await walletManager.updateBalances();
                    this.updateUIState();
                    
                    // Clear form
                    const swapInput = document.getElementById('swapInput');
                    if (swapInput) swapInput.value = '';
                    this.currentAmount = '';
                    this.clearQuote();
                } else {
                    this.showMessage(receipt.message, 'error');
                }
            }
        } catch (error) {
            console.error('Swap error:', error);
            this.showMessage(error.message || ERROR_MESSAGES.TRANSACTION_FAILED, 'error');
        } finally {
            this.setSwapButtonLoading(false);
        }
    }

    // Set swap button loading state
    setSwapButtonLoading(loading) {
        const swapBtn = document.getElementById('swapBtn');
        if (!swapBtn) return;

        if (loading) {
            swapBtn.classList.add('loading');
            swapBtn.disabled = true;
            swapBtn.textContent = '处理中...';
        } else {
            swapBtn.classList.remove('loading');
            this.updateSwapButton();
        }
    }

    // Show status message
    showMessage(message, type = 'info') {
        const statusEl = document.getElementById('statusMessage');
        if (!statusEl) return;

        statusEl.textContent = message;
        statusEl.className = `status-message active ${type}`;
    }

    // Clear messages
    clearMessages() {
        const statusEl = document.getElementById('statusMessage');
        if (statusEl) {
            statusEl.className = 'status-message';
        }
    }

    // Show transaction link
    showTransactionLink(txHash) {
        const statusEl = document.getElementById('statusMessage');
        if (!statusEl) return;

        const txUrl = swapManager.getTransactionUrl(txHash);
        const link = document.createElement('a');
        link.href = txUrl;
        link.target = '_blank';
        link.className = 'tx-link';
        link.textContent = '在BSCScan上查看交易';
        
        statusEl.appendChild(document.createElement('br'));
        statusEl.appendChild(link);
    }

    // Show loading
    showLoading(message = '加载中...') {
        const loadingEl = document.getElementById('loadingSpinner');
        if (loadingEl) {
            loadingEl.classList.add('active');
            const textEl = loadingEl.querySelector('.loading-text');
            if (textEl) textEl.textContent = message;
        }
    }

    // Hide loading
    hideLoading() {
        const loadingEl = document.getElementById('loadingSpinner');
        if (loadingEl) {
            loadingEl.classList.remove('active');
        }
    }
}

// Initialize DEX controller when DOM is ready
let dexController;

if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
        dexController = new DEXController();
        dexController.init();
        window.dexController = dexController;
    });
}
