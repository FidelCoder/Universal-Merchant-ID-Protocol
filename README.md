# Universal Merchant ID Protocol (UMID)

> **"ENS for Business Payments - Zero Integration Required"**

A decentralized protocol that maps short merchant IDs to wallet addresses across multiple chains, with automatic payment resolution that works with ANY existing wallet without requiring integration.

## 🚀 Key Innovation

**The Genius**: Instead of asking wallets to integrate UMID, we create a forwarding service that intercepts payments and routes them automatically. This is like creating a universal payment translator.

### Why This Will Work:
- ✅ **Zero Integration Barrier** - Works with MetaMask, Coinbase, Trust Wallet, etc. immediately
- ✅ **Universal Standards** - Uses EIP-681, SEP-0007, WalletConnect that wallets already support  
- ✅ **Merchant-Focused** - Solves real pain: "How do I get paid easily?"
- ✅ **Customer-Friendly** - Uses existing wallets, no new apps needed

## 🏗️ Architecture

### Core Components

1. **MerchantRegistry** - Maps merchant IDs to wallet addresses
2. **UMIDRouter** - Routes payments to correct merchant wallets
3. **CrossChainRegistry** - Manages multi-chain merchant data
4. **Frontend Dashboard** - Merchant management interface
5. **Payment Interface** - Customer payment experience
6. **API Backend** - Payment processing and analytics

### How It Works

#### For Merchants:
1. **Register** → Get unique Merchant ID (e.g., M-725890)
2. **Link Wallets** → Connect addresses across chains
3. **Share ID** → Display on invoices, QR codes, websites

#### For Customers:
1. **Scan/Enter ID** → QR code or Merchant ID
2. **Use Existing Wallet** → MetaMask, Coinbase, Trust Wallet, etc.
3. **Pay Instantly** → Payment auto-routes to merchant

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Git

### Quick Start

```bash
# Clone the repository
git clone https://github.com/your-org/umid-protocol.git
cd umid-protocol

# Install dependencies
npm install

# Set up environment variables
cp env.example .env
# Edit .env with your configuration

# Deploy smart contracts
npm run deploy:base
npm run deploy:polygon

# Start the API server
cd api && npm install && npm start

# Start the frontend
cd frontend && npm install && npm run dev
```

### Environment Configuration

Create a `.env` file with:

```env
# Private key for deployment (NEVER commit this to git)
PRIVATE_KEY=your_private_key_here

# RPC URLs
BASE_RPC_URL=https://mainnet.base.org
POLYGON_RPC_URL=https://polygon-rpc.com

# Stellar Network
STELLAR_NETWORK=testnet
STELLAR_SECRET_KEY=your_stellar_secret_key

# Database
DATABASE_URL=postgresql://username:password@localhost:5432/umid

# API Keys
ETHERSCAN_API_KEY=your_etherscan_api_key
```

## 📱 Usage

### For Merchants

1. **Register Your Business**
   ```javascript
   // Connect wallet and register
   await registry.registerMerchant(
     "M-725890",
     walletAddress,
     "My Store",
     "Retail", 
     "https://mystore.com"
   );
   ```

2. **Generate Payment QR**
   ```javascript
   const qrData = {
     merchantID: "M-725890",
     amount: "10.50",
     reference: "INV-001",
     chain: "base"
   };
   ```

3. **Track Payments**
   - View dashboard at `/merchant/dashboard`
   - Monitor real-time payments
   - Export transaction history

### For Customers

1. **Scan QR Code** or **Enter Merchant ID**
2. **Connect Your Wallet** (any supported wallet)
3. **Confirm Payment** - Funds automatically route to merchant

### Payment Methods

#### QR Codes
- **EIP-681** - Ethereum-based chains (Base, Polygon)
- **SEP-0007** - Stellar network
- **JSON** - Universal format

#### Payment Links
```
https://umid.pay/M-725890?amount=50&currency=USDC
```

#### Direct Contract Interaction
```javascript
// Send payment to router contract
await router.payMerchant("M-725890", "INV-001", {
  value: ethers.parseEther("1.0")
});
```

## 🔗 Multi-Chain Support

### Supported Chains

| Chain | Status | Features |
|-------|--------|----------|
| **Base** | ✅ Active | Low fees, Coinbase ecosystem |
| **Polygon** | ✅ Active | Widely adopted, low fees |
| **Stellar** | ✅ Active | Payment-focused, memo support |
| **Ethereum** | 🚧 Coming | High security, established |

### Cross-Chain Resolution

Same Merchant ID works across all chains:
- **Stellar**: M-725890 → GBXXX...stellar address
- **Base**: M-725890 → 0x123...base address  
- **Polygon**: M-725890 → 0x456...polygon address

## 🧪 Testing

### Run Tests
```bash
# Smart contract tests
npm test

# Frontend tests
cd frontend && npm test

# API tests
cd api && npm test
```

### Test Coverage
- ✅ Smart contract functionality
- ✅ Payment processing
- ✅ Multi-chain operations
- ✅ QR code generation
- ✅ API endpoints

## 📊 Analytics & Monitoring

### Available Metrics
- **Global Analytics** - Protocol-wide statistics
- **Merchant Analytics** - Individual merchant performance
- **Chain Analytics** - Per-chain metrics
- **Real-time Metrics** - Live transaction monitoring

### API Endpoints
```bash
# Global analytics
GET /api/analytics/global?period=30d

# Merchant analytics  
GET /api/analytics/merchant/M-725890?period=30d

# Chain analytics
GET /api/analytics/chain/base?period=30d

# Real-time metrics
GET /api/analytics/realtime
```

## 🚀 Deployment

### Smart Contracts

```bash
# Deploy to Base
npm run deploy:base

# Deploy to Polygon  
npm run deploy:polygon

# Deploy to Stellar
npm run deploy:stellar
```

### Frontend

```bash
# Build for production
cd frontend && npm run build

# Deploy to Vercel/Netlify
npm run deploy
```

### API

```bash
# Production deployment
cd api && npm start

# Docker deployment
docker build -t umid-api .
docker run -p 3001:3001 umid-api
```

## 🔒 Security

### Smart Contract Security
- ✅ OpenZeppelin libraries
- ✅ Access control patterns
- ✅ Reentrancy protection
- ✅ Input validation

### API Security
- ✅ Rate limiting
- ✅ Input validation
- ✅ CORS protection
- ✅ Helmet security headers

## 📈 Roadmap

### Phase 1: MVP (2-3 months)
- ✅ Deploy Registry + Router on Stellar & Base
- ✅ Build merchant registration portal
- ✅ Build payment interface (web)
- ✅ Generate QR codes
- 🎯 100 pilot merchants

### Phase 2: Scale (3-6 months)
- 🚧 Add Polygon, Optimism
- 🚧 Mobile app (Flutter/React Native)
- 🚧 API for developers
- 🚧 Payment plugins (WooCommerce, Shopify)
- 🎯 10,000 merchants

### Phase 3: Ecosystem (6-12 months)
- 🚧 Additional chains (Solana, Arbitrum, etc.)
- 🚧 POS system integrations
- 🚧 Accounting software APIs
- 🚧 Wallet partnerships
- 🎯 100,000+ merchants

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup
```bash
# Fork and clone
git clone https://github.com/your-username/umid-protocol.git
cd umid-protocol

# Install dependencies
npm install

# Create feature branch
git checkout -b feature/amazing-feature

# Make changes and test
npm test

# Commit and push
git commit -m "Add amazing feature"
git push origin feature/amazing-feature

# Create Pull Request
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- 📖 [Documentation](https://docs.umid.protocol)
- 💬 [Discord Community](https://discord.gg/umid)
- 🐛 [Issue Tracker](https://github.com/your-org/umid-protocol/issues)
- 📧 [Email Support](mailto:support@umid.protocol)

## 🙏 Acknowledgments

- Ethereum Name Service (ENS) for inspiration
- OpenZeppelin for security libraries
- Stellar Development Foundation for payment standards
- The entire Web3 community

---

**Built with ❤️ for the future of payments**

*UMID Protocol - Making crypto payments as easy as sending a text message*