// DEX Swap Logic Module - PancakeSwap Router Integration

class SwapManager {
    constructor(walletManager) {
        this.walletManager = walletManager;
        this.routerContract = null;
        this.slippage = DEFAULT_SLIPPAGE;
    }

    // Initialize router contract
    initializeRouter() {
        if (!this.walletManager.provider) {
            throw new Error('Wallet not connected');
        }

        this.routerContract = new ethers.Contract(
            CONTRACTS.ROUTER,
            ROUTER_ABI,
            this.walletManager.signer
        );
    }

    // Set slippage tolerance
    setSlippage(slippage) {
        if (slippage < 0 || slippage > 100) {
            throw new Error('Slippage must be between 0 and 100');
        }
        this.slippage = slippage;
    }

    // Calculate minimum output amount with slippage
    calculateMinOutput(amount, slippage = this.slippage) {
        const slippageMultiplier = (100 - slippage) / 100;
        return amount * slippageMultiplier;
    }

    // Get expected output amount for a given input
    async getAmountOut(bnbAmount) {
        try {
            if (!this.routerContract) {
                this.initializeRouter();
            }

            // Convert BNB amount to wei
            const amountInWei = ethers.utils.parseEther(bnbAmount.toString());

            // Path: BNB -> WBNB -> TOKEN
            const path = [CONTRACTS.WBNB, CONTRACTS.TOKEN];

            // Get amounts out
            const amounts = await this.routerContract.getAmountsOut(amountInWei, path);

            // amounts[1] is the token output amount
            const tokenAmount = ethers.utils.formatUnits(amounts[1], CONTRACTS.TOKEN_DECIMALS);

            return {
                input: bnbAmount,
                output: parseFloat(tokenAmount),
                minOutput: this.calculateMinOutput(parseFloat(tokenAmount)),
                path: path
            };
        } catch (error) {
            console.error('Error calculating amount out:', error);
            throw error;
        }
    }

    // Execute swap: BNB -> Token
    async swapBNBForTokens(bnbAmount, minTokenAmount = null) {
        try {
            if (!this.walletManager.isConnected) {
                throw new Error('Wallet not connected');
            }

            if (!this.routerContract) {
                this.initializeRouter();
            }

            // Validate amount
            if (!bnbAmount || bnbAmount <= 0) {
                throw new Error(ERROR_MESSAGES.INVALID_AMOUNT);
            }

            // Check balance
            const balance = parseFloat(this.walletManager.balance);
            if (balance < bnbAmount) {
                throw new Error(ERROR_MESSAGES.INSUFFICIENT_BALANCE);
            }

            // Get expected output if minTokenAmount not provided
            let minOutput;
            if (minTokenAmount) {
                minOutput = ethers.utils.parseUnits(
                    minTokenAmount.toString(), 
                    CONTRACTS.TOKEN_DECIMALS
                );
            } else {
                const quote = await this.getAmountOut(bnbAmount);
                minOutput = ethers.utils.parseUnits(
                    quote.minOutput.toString(),
                    CONTRACTS.TOKEN_DECIMALS
                );
            }

            // Convert BNB amount to wei
            const amountInWei = ethers.utils.parseEther(bnbAmount.toString());

            // Path: WBNB -> TOKEN
            const path = [CONTRACTS.WBNB, CONTRACTS.TOKEN];

            // Deadline: 20 minutes from now
            const deadline = Math.floor(Date.now() / 1000) + 60 * 20;

            // Execute swap
            const tx = await this.routerContract.swapExactETHForTokens(
                minOutput,
                path,
                this.walletManager.address,
                deadline,
                {
                    value: amountInWei,
                    gasLimit: GAS_LIMITS.SWAP
                }
            );

            // Return transaction info
            return {
                success: true,
                txHash: tx.hash,
                message: SUCCESS_MESSAGES.TRANSACTION_SUBMITTED,
                tx: tx
            };

        } catch (error) {
            console.error('Swap error:', error);
            
            // Handle specific error cases
            if (error.code === 4001 || error.code === 'ACTION_REJECTED') {
                throw new Error(ERROR_MESSAGES.TRANSACTION_REJECTED);
            } else if (error.message.includes('insufficient funds')) {
                throw new Error(ERROR_MESSAGES.INSUFFICIENT_BALANCE);
            } else {
                throw new Error(error.message || ERROR_MESSAGES.TRANSACTION_FAILED);
            }
        }
    }

    // Wait for transaction confirmation
    async waitForTransaction(txHash) {
        try {
            if (!this.walletManager.provider) {
                throw new Error('Provider not initialized');
            }

            const receipt = await this.walletManager.provider.waitForTransaction(txHash);

            if (receipt.status === 1) {
                return {
                    success: true,
                    receipt: receipt,
                    message: SUCCESS_MESSAGES.TRANSACTION_CONFIRMED
                };
            } else {
                return {
                    success: false,
                    receipt: receipt,
                    message: ERROR_MESSAGES.TRANSACTION_FAILED
                };
            }
        } catch (error) {
            console.error('Error waiting for transaction:', error);
            throw error;
        }
    }

    // Get transaction URL on BSCScan
    getTransactionUrl(txHash) {
        return `${ACTIVE_NETWORK.blockExplorerUrls[0]}tx/${txHash}`;
    }

    // Calculate price impact
    async calculatePriceImpact(bnbAmount) {
        try {
            // Get quote for the amount
            const quote = await this.getAmountOut(bnbAmount);
            
            // Get quote for a small reference amount (0.01 BNB)
            const referenceQuote = await this.getAmountOut(0.01);
            
            // Calculate price per BNB for both
            const pricePerBNB = quote.output / bnbAmount;
            const referencePricePerBNB = referenceQuote.output / 0.01;
            
            // Price impact percentage
            const priceImpact = ((referencePricePerBNB - pricePerBNB) / referencePricePerBNB) * 100;
            
            return Math.max(0, priceImpact);
        } catch (error) {
            console.error('Error calculating price impact:', error);
            return 0;
        }
    }

    // Estimate gas cost for swap
    async estimateSwapGas(bnbAmount) {
        try {
            if (!this.routerContract) {
                this.initializeRouter();
            }

            const amountInWei = ethers.utils.parseEther(bnbAmount.toString());
            const quote = await this.getAmountOut(bnbAmount);
            const minOutput = ethers.utils.parseUnits(
                quote.minOutput.toString(),
                CONTRACTS.TOKEN_DECIMALS
            );
            const path = [CONTRACTS.WBNB, CONTRACTS.TOKEN];
            const deadline = Math.floor(Date.now() / 1000) + 60 * 20;

            // Estimate gas
            const gasEstimate = await this.routerContract.estimateGas.swapExactETHForTokens(
                minOutput,
                path,
                this.walletManager.address,
                deadline,
                { value: amountInWei }
            );

            // Get gas price
            const gasPrice = await this.walletManager.provider.getGasPrice();

            // Calculate total gas cost in BNB
            const gasCost = gasEstimate.mul(gasPrice);
            const gasCostInBNB = ethers.utils.formatEther(gasCost);

            return {
                gasLimit: gasEstimate.toString(),
                gasPrice: ethers.utils.formatUnits(gasPrice, 'gwei'),
                gasCost: parseFloat(gasCostInBNB)
            };
        } catch (error) {
            console.error('Error estimating gas:', error);
            // Return default values on error
            return {
                gasLimit: GAS_LIMITS.SWAP.toString(),
                gasPrice: '5',
                gasCost: 0.001
            };
        }
    }
}

// Create global swap manager instance
const swapManager = new SwapManager(walletManager);

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.swapManager = swapManager;
}
