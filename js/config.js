// BSC Network Configuration
const BSC_CONFIG = {
    MAINNET: {
        chainId: '0x38', // 56 in hex
        chainIdDecimal: 56,
        chainName: 'Binance Smart Chain Mainnet',
        nativeCurrency: {
            name: 'BNB',
            symbol: 'BNB',
            decimals: 18
        },
        rpcUrls: ['https://bsc-dataseed.binance.org/'],
        blockExplorerUrls: ['https://bscscan.com/']
    },
    TESTNET: {
        chainId: '0x61', // 97 in hex
        chainIdDecimal: 97,
        chainName: 'Binance Smart Chain Testnet',
        nativeCurrency: {
            name: 'BNB',
            symbol: 'tBNB',
            decimals: 18
        },
        rpcUrls: ['https://data-seed-prebsc-1-s1.binance.org:8545/'],
        blockExplorerUrls: ['https://testnet.bscscan.com/']
    }
};

// Default to Mainnet (change to TESTNET for testing)
const ACTIVE_NETWORK = BSC_CONFIG.MAINNET;

// Contract Addresses
const CONTRACTS = {
    // PancakeSwap Router V2 on BSC Mainnet
    ROUTER: '0x10ED43C718714eb63d5aA57B78B54704E256024E',
    
    // WBNB (Wrapped BNB) on BSC Mainnet
    WBNB: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
    
    // Token address (PLACEHOLDER - Replace with actual TRUMP token address)
    // ⚠️ WARNING: This is a placeholder address - MUST be replaced with real token address
    // ⚠️ Transactions will FAIL until this is updated with the actual contract address
    TOKEN: '0x0000000000000000000000000000000000000000',
    
    // Token symbol and decimals
    TOKEN_SYMBOL: 'TRUMP',
    TOKEN_DECIMALS: 18
};

// UI Configuration
const UI_CONFIG = {
    // Gas reserve to keep for transaction fees (in BNB)
    GAS_RESERVE: 0.01,
    
    // Quote update debounce delay (in milliseconds)
    QUOTE_DEBOUNCE_DELAY: 500
};

// Slippage tolerance presets (in percentage)
const SLIPPAGE_PRESETS = [0.1, 0.5, 1, 5];
const DEFAULT_SLIPPAGE = 0.5;

// Gas limit settings
const GAS_LIMITS = {
    APPROVE: 100000,
    SWAP: 300000
};

// PancakeSwap Router ABI (minimal required functions)
const ROUTER_ABI = [
    'function swapExactETHForTokens(uint amountOutMin, address[] calldata path, address to, uint deadline) external payable returns (uint[] memory amounts)',
    'function swapExactTokensForETH(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)',
    'function getAmountsOut(uint amountIn, address[] memory path) public view returns (uint[] memory amounts)',
    'function WETH() external pure returns (address)'
];

// ERC20 Token ABI (minimal required functions)
const TOKEN_ABI = [
    'function name() view returns (string)',
    'function symbol() view returns (string)',
    'function decimals() view returns (uint8)',
    'function totalSupply() view returns (uint256)',
    'function balanceOf(address) view returns (uint256)',
    'function approve(address spender, uint256 amount) returns (bool)',
    'function allowance(address owner, address spender) view returns (uint256)',
    'event Approval(address indexed owner, address indexed spender, uint256 value)'
];

// Error messages
const ERROR_MESSAGES = {
    NO_WALLET: '未检测到Web3钱包，请安装MetaMask或其他钱包',
    WRONG_NETWORK: '请切换到Binance Smart Chain网络',
    INSUFFICIENT_BALANCE: 'BNB余额不足',
    TRANSACTION_REJECTED: '交易被用户拒绝',
    TRANSACTION_FAILED: '交易失败，请稍后重试',
    INVALID_AMOUNT: '请输入有效的金额',
    APPROVAL_FAILED: '授权失败',
    NETWORK_ERROR: '网络错误，请检查连接'
};

// Success messages
const SUCCESS_MESSAGES = {
    WALLET_CONNECTED: '钱包已成功连接',
    TRANSACTION_SUBMITTED: '交易已提交，等待确认...',
    TRANSACTION_CONFIRMED: '交易成功！',
    APPROVAL_SUCCESS: '授权成功'
};

// Export configuration
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        BSC_CONFIG,
        ACTIVE_NETWORK,
        CONTRACTS,
        SLIPPAGE_PRESETS,
        DEFAULT_SLIPPAGE,
        GAS_LIMITS,
        ROUTER_ABI,
        TOKEN_ABI,
        ERROR_MESSAGES,
        SUCCESS_MESSAGES,
        UI_CONFIG
    };
}
