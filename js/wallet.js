// Wallet Connection and Management Module

class WalletManager {
    constructor() {
        this.provider = null;
        this.signer = null;
        this.address = null;
        this.balance = null;
        this.tokenBalance = null;
        this.isConnected = false;
        this.chainId = null;
    }

    // Check if MetaMask or Web3 wallet is installed
    isWalletInstalled() {
        return typeof window.ethereum !== 'undefined';
    }

    // Connect wallet
    async connect() {
        try {
            if (!this.isWalletInstalled()) {
                throw new Error(ERROR_MESSAGES.NO_WALLET);
            }

            // Request account access
            const accounts = await window.ethereum.request({ 
                method: 'eth_requestAccounts' 
            });

            if (!accounts || accounts.length === 0) {
                throw new Error('未能获取钱包地址');
            }

            // Initialize ethers provider
            this.provider = new ethers.providers.Web3Provider(window.ethereum);
            this.signer = this.provider.getSigner();
            this.address = accounts[0];
            
            // Get chain ID
            const network = await this.provider.getNetwork();
            this.chainId = network.chainId;

            // Check if on correct network
            if (this.chainId !== ACTIVE_NETWORK.chainIdDecimal) {
                await this.switchNetwork();
            }

            // Get balances
            await this.updateBalances();

            this.isConnected = true;

            // Set up event listeners
            this.setupEventListeners();

            return {
                success: true,
                address: this.address,
                message: SUCCESS_MESSAGES.WALLET_CONNECTED
            };

        } catch (error) {
            console.error('Wallet connection error:', error);
            return {
                success: false,
                error: error.message || ERROR_MESSAGES.NETWORK_ERROR
            };
        }
    }

    // Disconnect wallet
    disconnect() {
        this.provider = null;
        this.signer = null;
        this.address = null;
        this.balance = null;
        this.tokenBalance = null;
        this.isConnected = false;
        this.chainId = null;
        
        // Remove event listeners
        if (window.ethereum) {
            window.ethereum.removeAllListeners();
        }
    }

    // Setup event listeners for wallet changes
    setupEventListeners() {
        if (!window.ethereum) return;

        // Account changed
        window.ethereum.on('accountsChanged', async (accounts) => {
            if (accounts.length === 0) {
                // User disconnected wallet
                this.disconnect();
                if (window.onWalletDisconnected) {
                    window.onWalletDisconnected();
                }
            } else {
                // Account switched
                this.address = accounts[0];
                await this.updateBalances();
                if (window.onAccountChanged) {
                    window.onAccountChanged(this.address);
                }
            }
        });

        // Chain changed
        window.ethereum.on('chainChanged', (chainId) => {
            // Reload page on chain change (recommended by MetaMask)
            window.location.reload();
        });
    }

    // Switch to BSC network
    async switchNetwork() {
        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: ACTIVE_NETWORK.chainId }],
            });
        } catch (error) {
            // If network doesn't exist, add it
            if (error.code === 4902) {
                try {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [{
                            chainId: ACTIVE_NETWORK.chainId,
                            chainName: ACTIVE_NETWORK.chainName,
                            nativeCurrency: ACTIVE_NETWORK.nativeCurrency,
                            rpcUrls: ACTIVE_NETWORK.rpcUrls,
                            blockExplorerUrls: ACTIVE_NETWORK.blockExplorerUrls
                        }]
                    });
                } catch (addError) {
                    throw new Error('添加BSC网络失败');
                }
            } else {
                throw error;
            }
        }
    }

    // Update BNB and Token balances
    async updateBalances() {
        if (!this.provider || !this.address) return;

        try {
            // Get BNB balance
            const bnbBalance = await this.provider.getBalance(this.address);
            this.balance = ethers.utils.formatEther(bnbBalance);

            // Get Token balance
            if (CONTRACTS.TOKEN !== '0x0000000000000000000000000000000000000000') {
                const tokenContract = new ethers.Contract(
                    CONTRACTS.TOKEN,
                    TOKEN_ABI,
                    this.provider
                );
                const tokenBalance = await tokenContract.balanceOf(this.address);
                this.tokenBalance = ethers.utils.formatUnits(tokenBalance, CONTRACTS.TOKEN_DECIMALS);
            } else {
                this.tokenBalance = '0';
            }

            return {
                bnb: this.balance,
                token: this.tokenBalance
            };
        } catch (error) {
            console.error('Error updating balances:', error);
            throw error;
        }
    }

    // Get formatted address (shortened)
    getFormattedAddress() {
        if (!this.address) return '';
        return `${this.address.substring(0, 6)}...${this.address.substring(38)}`;
    }

    // Check if token approval is needed
    async checkAllowance(amount) {
        if (!this.provider || !this.address) {
            throw new Error('Wallet not connected');
        }

        try {
            const tokenContract = new ethers.Contract(
                CONTRACTS.TOKEN,
                TOKEN_ABI,
                this.provider
            );

            const allowance = await tokenContract.allowance(
                this.address,
                CONTRACTS.ROUTER
            );

            const amountWei = ethers.utils.parseUnits(amount.toString(), CONTRACTS.TOKEN_DECIMALS);

            return allowance.gte(amountWei);
        } catch (error) {
            console.error('Error checking allowance:', error);
            throw error;
        }
    }

    // Approve token spending
    async approveToken(amount) {
        if (!this.signer || !this.address) {
            throw new Error('Wallet not connected');
        }

        try {
            const tokenContract = new ethers.Contract(
                CONTRACTS.TOKEN,
                TOKEN_ABI,
                this.signer
            );

            // Approve maximum amount for convenience
            const maxAmount = ethers.constants.MaxUint256;

            const tx = await tokenContract.approve(CONTRACTS.ROUTER, maxAmount, {
                gasLimit: GAS_LIMITS.APPROVE
            });

            await tx.wait();

            return {
                success: true,
                txHash: tx.hash
            };
        } catch (error) {
            console.error('Error approving token:', error);
            throw error;
        }
    }

    // Get current gas price
    async getGasPrice() {
        if (!this.provider) {
            throw new Error('Provider not initialized');
        }

        try {
            const gasPrice = await this.provider.getGasPrice();
            return ethers.utils.formatUnits(gasPrice, 'gwei');
        } catch (error) {
            console.error('Error getting gas price:', error);
            throw error;
        }
    }

    // Estimate gas for transaction
    async estimateGas(txData) {
        if (!this.provider) {
            throw new Error('Provider not initialized');
        }

        try {
            const gasEstimate = await this.provider.estimateGas(txData);
            return gasEstimate;
        } catch (error) {
            console.error('Error estimating gas:', error);
            throw error;
        }
    }
}

// Create global wallet manager instance
const walletManager = new WalletManager();

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.walletManager = walletManager;
}
