# GetTrumpMemes 网站复刻版

这是 https://gettrumpmemes.com/ 网站的完整复刻版本，集成了BSC (Binance Smart Chain) DEX去中心化交易功能。

## 📁 文件结构

```
gettrumpmock/
├── index.html      # 主页面HTML文件
├── style.css       # 主样式文件
├── script.js       # JavaScript交互功能
├── js/
│   ├── config.js   # BSC网络和合约配置
│   ├── wallet.js   # Web3钱包连接管理
│   ├── swap.js     # PancakeSwap DEX交易逻辑
│   └── dex.js      # DEX UI控制器
├── css/
│   └── dex.css     # DEX模态框样式
└── README.md       # 说明文档
```

## 🚀 快速开始

### 方法一：直接打开
1. 双击 `index.html` 文件即可在浏览器中打开

### 方法二：使用本地服务器（推荐）
```bash
# 使用Python启动本地服务器
python -m http.server 8000

# 或使用Node.js
npx http-server

# 然后在浏览器中访问
http://localhost:8000
```

## ✨ 功能特性

### 已实现的功能
- ✅ 完整的页面布局和结构
- ✅ 响应式设计（支持移动端和桌面端）
- ✅ 导航栏（包含下拉菜单）
- ✅ 英雄区域（Hero Section）
- ✅ 合约地址显示和复制功能
- ✅ 卡片展示区域
- ✅ TRUMP介绍和FIGHT FACTS
- ✅ 分配说明区域
- ✅ 如何购买指南（4步教程）
- ✅ 社区介绍区域
- ✅ FAQ常见问题（可展开/收起）
- ✅ 页脚和免责声明
- ✅ 购买模态框
- ✅ 平滑滚动
- ✅ 滚动动画效果
- ✅ 移动端菜单切换

### 🆕 BSC DEX 功能（新增）
- ✅ **Web3钱包连接**
  - 支持 MetaMask、Trust Wallet 等主流钱包
  - 显示钱包地址（截断显示）
  - 显示 BNB 和代币余额
  - 连接/断开钱包功能
  - 自动检测 BSC 网络并提示切换

- ✅ **DEX交易窗口**
  - BNB金额输入框
  - 实时计算代币兑换数量
  - 滑点设置（0.1%/0.5%/1%/5%/自定义）
  - Gas费用显示
  - 交易按钮状态管理

- ✅ **交易流程**
  - 钱包连接状态检查
  - BNB余额检查
  - PancakeSwap Router集成
  - Swap交易执行
  - 交易状态显示
  - 交易Hash链接到BSCScan

- ✅ **UI/UX设计**
  - 模态框形式展示
  - 响应式移动端适配
  - 符合网站红/蓝/金配色主题
  - 加载动画和进度提示
  - 错误和成功提示

### 交互功能
- 📋 **复制地址**：点击复制按钮可复制合约地址到剪贴板
- ❓ **FAQ展开**：点击问题可展开/收起答案
- 📱 **移动端菜单**：在小屏幕上显示汉堡菜单
- 🎨 **动画效果**：滚动时元素渐入动画
- 🔘 **模态框**：购买按钮打开模态框
- 🦄 **DEX交易**：点击"BUY WITH BSC DEX"按钮打开去中心化交易窗口

## 🎨 设计特点

- **配色方案**：
  - 主红色：`#DC143C`
  - 主蓝色：`#003366`
  - 金色：`#FFD700`
  - 白色和灰色系

- **字体**：使用 Inter 字体（Google Fonts）

- **响应式断点**：
  - 移动端：≤ 768px
  - 小屏幕：≤ 480px

## ⚙️ BSC DEX 配置

### 网络配置
```javascript
// 在 js/config.js 中配置
const ACTIVE_NETWORK = BSC_CONFIG.MAINNET; // 或 BSC_CONFIG.TESTNET

// BSC主网
Chain ID: 56 (0x38)
RPC: https://bsc-dataseed.binance.org/
浏览器: https://bscscan.com/

// BSC测试网
Chain ID: 97 (0x61)
RPC: https://data-seed-prebsc-1-s1.binance.org:8545/
浏览器: https://testnet.bscscan.com/
```

### 合约地址配置
⚠️ **重要**: 在 `js/config.js` 中更新实际的代币合约地址：

```javascript
const CONTRACTS = {
    ROUTER: '0x10ED43C718714eb63d5aA57B78B54704E256024E', // PancakeSwap Router V2
    WBNB: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',   // Wrapped BNB
    TOKEN: '0x0000000000000000000000000000000000000000',   // ⚠️ 替换为实际的TRUMP代币地址
    TOKEN_SYMBOL: 'TRUMP',
    TOKEN_DECIMALS: 18
};
```

**注意**: 当前TOKEN地址为占位符（全零地址），在此地址下交易将失败。必须替换为实际部署的代币合约地址。

### 其他配置
```javascript
// UI配置
const UI_CONFIG = {
    GAS_RESERVE: 0.01,           // 预留的Gas费用（BNB）
    QUOTE_DEBOUNCE_DELAY: 500    // 报价更新延迟（毫秒）
};
```

## 🔧 技术栈

### 基础技术
- **HTML5**：语义化标签
- **CSS3**：现代CSS特性（Grid、Flexbox、动画）
- **JavaScript (ES6+)**：原生JS

### Web3 集成
- **ethers.js v5.7**：以太坊JavaScript库
- **Web3 Provider**：MetaMask等钱包连接
- **PancakeSwap Router V2**：DEX交易路由
- **BSC网络**：Binance Smart Chain

## 📱 浏览器和钱包支持

### 浏览器
- Chrome（推荐）
- Firefox
- Safari
- Edge
- 移动端浏览器

### 钱包
- MetaMask
- Trust Wallet
- Binance Chain Wallet
- 其他支持Web3的钱包

## 🧪 测试指南

### 开发测试（使用BSC测试网）
1. 在 `js/config.js` 中设置：
```javascript
const ACTIVE_NETWORK = BSC_CONFIG.TESTNET;
```

2. 从水龙头获取测试BNB：
   - https://testnet.binance.org/faucet-smart

3. 部署测试代币或使用测试网上现有的代币地址

4. 在配置文件中更新TOKEN地址

5. 测试完整交易流程

### 测试清单
- [ ] MetaMask连接测试
- [ ] 网络切换测试（主网/测试网）
- [ ] 余额显示测试
- [ ] 小额交易测试
- [ ] 滑点设置测试
- [ ] Gas费用估算测试
- [ ] 交易失败场景测试
- [ ] 移动端适配测试
- [ ] 钱包断开/重连测试

## 📝 使用说明

### 用户操作流程
1. 点击 "🦄 BUY WITH BSC DEX" 按钮
2. 在弹出的模态框中点击 "连接钱包"
3. 在MetaMask中确认连接
4. 如果不在BSC网络，会提示切换网络
5. 输入要兑换的BNB数量
6. 查看预估获得的代币数量和Gas费用
7. 调整滑点容差（如需要）
8. 点击 "兑换" 按钮
9. 在MetaMask中确认交易
10. 等待交易确认
11. 查看交易结果和BSCScan链接

## 🔐 安全注意事项

⚠️ **重要提醒**：

1. **合约地址验证**：
   - 务必验证TOKEN合约地址的正确性
   - 防止钓鱼合约和假币

2. **测试优先**：
   - 先在BSC测试网充分测试
   - 确认无误后再部署到主网

3. **滑点设置**：
   - 根据市场流动性合理设置滑点
   - 过低可能导致交易失败
   - 过高可能遭受滑点攻击

4. **私钥安全**：
   - 永远不要分享私钥或助记词
   - 使用硬件钱包增加安全性

5. **交易金额**：
   - 首次使用建议小额测试
   - 确认流程正常后再进行大额交易

6. **Gas费用**：
   - 保留足够的BNB支付Gas费
   - 避免在网络拥堵时交易

7. **代码审计**：
   - 建议进行专业的智能合约审计
   - 检查潜在的安全漏洞

8. **CDN安全**：
   - 当前使用CDN加载ethers.js库
   - 生产环境建议本地托管或使用SRI（子资源完整性）哈希
   - 防止CDN被篡改的风险

9. **占位符地址**：
   - 当前TOKEN地址为占位符（0x0000...）
   - 在此地址下进行交易将失败
   - 必须更新为实际的代币合约地址后才能使用

## 📄 许可证

本项目仅供学习和参考使用。

## ⚠️ 免责声明

本复刻版本仅用于技术学习和展示目的，不涉及任何商业用途。所有商标和版权归原网站所有。

**加密货币交易风险提示**：
- 加密货币交易存在高风险
- 可能导致部分或全部资金损失
- 请仅投资您能承受损失的资金
- 本项目不构成投资建议
- 使用DEX功能需自行承担风险

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📞 支持

如有问题或建议，请通过GitHub Issues联系。

## 🔗 参考资源

- [PancakeSwap Docs](https://docs.pancakeswap.finance/)
- [ethers.js Docs](https://docs.ethers.org/)
- [BSC 开发文档](https://docs.bnbchain.org/)
- [MetaMask文档](https://docs.metamask.io/)

---

**注意**：这是一个前端Demo，包含完整的DEX交易功能。请确保在生产环境使用前进行充分的测试和安全审计。

