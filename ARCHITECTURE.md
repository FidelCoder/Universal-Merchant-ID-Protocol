# UMID Protocol Architecture

## 🏗️ System Overview

The UMID Protocol is a decentralized payment infrastructure that enables universal merchant identification and payment routing across multiple blockchain networks without requiring wallet integration.

## 🎯 Core Principles

### 1. Zero Integration Required
- Works with existing wallets (MetaMask, Coinbase, Trust Wallet, etc.)
- No new apps or protocols needed
- Uses standard transaction formats

### 2. Universal Standards
- EIP-681 for Ethereum-based chains
- SEP-0007 for Stellar network
- WalletConnect for mobile wallets
- JSON for universal compatibility

### 3. Multi-Chain Native
- Same Merchant ID works across all chains
- Chain-agnostic payment resolution
- Cross-chain merchant data sync

## 🔧 Technical Architecture

### Layer 1: Smart Contracts

#### MerchantRegistry Contract
```solidity
contract MerchantRegistry {
    struct Merchant {
        address walletAddress;
        string businessName;
        string category;
        string website;
        bool verified;
        uint256 registeredAt;
        bool active;
    }
    
    mapping(string => Merchant) public merchants;
    mapping(address => string) public walletToMerchantID;
}
```

**Key Functions:**
- `registerMerchant()` - Register new merchant
- `resolve()` - Get merchant wallet address
- `updateWallet()` - Update merchant wallet
- `verifyMerchant()` - Admin verification

#### UMIDRouter Contract
```solidity
contract UMIDRouter {
    MerchantRegistry public registry;
    uint256 public feePercentage;
    address public feeCollector;
    
    function payMerchant(string memory merchantID, string memory reference) public payable;
    function payMerchantToken(address token, uint256 amount, string memory merchantID) public;
}
```

**Key Functions:**
- `payMerchant()` - Process native token payments
- `payMerchantToken()` - Process ERC20 payments
- `batchPayMerchants()` - Batch payment processing
- `getPaymentQuote()` - Calculate fees

#### CrossChainRegistry Contract
```solidity
contract CrossChainRegistry {
    mapping(uint256 => ChainData) public supportedChains;
    mapping(string => mapping(uint256 => address)) public merchantWallets;
    
    function addChain(uint256 chainId, address registryAddress) public;
    function syncMerchantAcrossChains(string memory merchantID, uint256 fromChain, uint256 toChain) public;
}
```

### Layer 2: API Backend

#### Core Services

**Merchant Service**
- Registration and management
- Wallet address updates
- Business information updates
- Verification workflows

**Payment Service**
- Payment processing
- Transaction tracking
- Fee calculation
- Batch processing

**QR Service**
- QR code generation
- Multiple format support (EIP-681, SEP-0007, JSON)
- Payment link generation
- Validation services

**Analytics Service**
- Global metrics
- Merchant analytics
- Chain-specific statistics
- Real-time monitoring

#### API Endpoints

```bash
# Merchant Management
POST   /api/merchants/register
GET    /api/merchants/:merchantID
PUT    /api/merchants/:merchantID
POST   /api/merchants/:merchantID/verify

# Payment Processing
POST   /api/payments/process
GET    /api/payments/:paymentID
POST   /api/payments/quote
POST   /api/payments/batch

# QR Code Generation
POST   /api/qr/generate
POST   /api/qr/link
POST   /api/qr/validate

# Analytics
GET    /api/analytics/global
GET    /api/analytics/merchant/:merchantID
GET    /api/analytics/chain/:chain
GET    /api/analytics/realtime
```

### Layer 3: Frontend Applications

#### Merchant Dashboard
- Business registration
- Wallet management
- Payment tracking
- Analytics dashboard
- QR code generation

#### Payment Interface
- Merchant ID lookup
- Payment form
- Wallet connection
- Transaction confirmation
- Payment history

#### Mobile Applications
- React Native/Flutter apps
- Wallet integration
- QR code scanning
- Push notifications

## 🌐 Multi-Chain Architecture

### Supported Networks

| Network | Chain ID | Features | Status |
|---------|----------|----------|--------|
| **Base** | 8453 | Low fees, Coinbase ecosystem | ✅ Active |
| **Polygon** | 137 | Widely adopted, low fees | ✅ Active |
| **Stellar** | - | Payment-focused, memo support | ✅ Active |
| **Ethereum** | 1 | High security, established | 🚧 Coming |

### Cross-Chain Resolution Flow

```mermaid
graph TD
    A[Customer Payment] --> B[Chain Router]
    B --> C[Registry Lookup]
    C --> D[Merchant Wallet]
    
    E[Cross-Chain Registry] --> F[Chain Sync]
    F --> G[Multi-Chain Support]
```

### Chain-Specific Implementations

#### Ethereum-Based Chains (Base, Polygon, Ethereum)
```javascript
// EIP-681 Payment Request
const paymentRequest = `ethereum:${routerAddress}@${chainId}/payMerchant?merchantID=${merchantID}&value=${amount}`;

// Contract Interaction
await router.payMerchant(merchantID, reference, { value: amount });
```

#### Stellar Network
```javascript
// SEP-0007 Payment Request
const paymentRequest = `web+stellar:pay?destination=${routerAddress}&amount=${amount}&memo=${memo}`;

// Stellar Transaction
const transaction = new StellarSdk.TransactionBuilder(account)
  .addOperation(StellarSdk.Operation.payment({
    destination: merchantWallet,
    asset: StellarSdk.Asset.native(),
    amount: amount
  }))
  .addMemo(StellarSdk.Memo.text(`UMID:${merchantID}:${reference}`))
  .build();
```

## 💳 Payment Flow Architecture

### Standard Payment Flow

```mermaid
sequenceDiagram
    participant C as Customer
    participant W as Wallet
    participant R as Router
    participant Reg as Registry
    participant M as Merchant

    C->>W: Scan QR / Enter Merchant ID
    W->>R: Send Payment with Merchant ID
    R->>Reg: Lookup Merchant Wallet
    Reg-->>R: Return Wallet Address
    R->>M: Forward Payment
    R-->>W: Payment Confirmation
    W-->>C: Transaction Complete
```

### QR Code Formats

#### EIP-681 Format (Ethereum-based)
```
ethereum:0xROUTER_ADDRESS@8453/payMerchant?merchantID=M-725890&value=50000000000000000000&reference=INV-001
```

#### SEP-0007 Format (Stellar)
```
web+stellar:pay?destination=GBXXX...&amount=50.00&memo=UMID:M-725890:INV-001&network=testnet
```

#### JSON Format (Universal)
```json
{
  "protocol": "UMID",
  "version": "1.0",
  "merchantID": "M-725890",
  "amount": "50.00",
  "reference": "INV-001",
  "chain": "base"
}
```

## 🔒 Security Architecture

### Smart Contract Security

#### Access Control
```solidity
modifier onlyOwner() {
    require(msg.sender == owner, "Only owner can call this function");
    _;
}

modifier onlyAuthorized() {
    require(
        msg.sender == owner || authorizedResolvers[msg.sender],
        "Not authorized"
    );
    _;
}
```

#### Reentrancy Protection
```solidity
bool private locked;

modifier noReentrancy() {
    require(!locked, "No reentrancy");
    locked = true;
    _;
    locked = false;
}
```

#### Input Validation
```solidity
function registerMerchant(
    string memory merchantID,
    address walletAddress,
    string memory businessName
) public {
    require(bytes(merchantID).length > 0, "Merchant ID cannot be empty");
    require(walletAddress != address(0), "Invalid wallet address");
    require(bytes(businessName).length > 0, "Business name required");
    // ... rest of function
}
```

### API Security

#### Rate Limiting
```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
```

#### Input Validation
```javascript
const registerMerchantSchema = Joi.object({
  merchantID: Joi.string().pattern(/^M-\d{6}$/).required(),
  walletAddress: Joi.string().pattern(/^0x[a-fA-F0-9]{40}$/).required(),
  businessName: Joi.string().min(1).max(100).required()
});
```

#### CORS Protection
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
```

## 📊 Data Architecture

### Database Schema

#### Merchants Table
```sql
CREATE TABLE merchants (
  id SERIAL PRIMARY KEY,
  merchant_id VARCHAR(20) UNIQUE NOT NULL,
  wallet_address VARCHAR(42) NOT NULL,
  business_name VARCHAR(100) NOT NULL,
  category VARCHAR(50),
  website VARCHAR(255),
  verified BOOLEAN DEFAULT FALSE,
  active BOOLEAN DEFAULT TRUE,
  registered_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Payments Table
```sql
CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  payment_id VARCHAR(50) UNIQUE NOT NULL,
  merchant_id VARCHAR(20) NOT NULL,
  amount DECIMAL(18,8) NOT NULL,
  reference VARCHAR(100),
  chain VARCHAR(20) NOT NULL,
  token_address VARCHAR(42),
  from_address VARCHAR(42) NOT NULL,
  to_address VARCHAR(42) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  transaction_hash VARCHAR(66),
  block_number BIGINT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Data Flow

```mermaid
graph LR
    A[Smart Contracts] --> B[Event Listeners]
    B --> C[API Backend]
    C --> D[Database]
    D --> E[Analytics]
    E --> F[Frontend Dashboard]
```

## 🚀 Scalability Architecture

### Horizontal Scaling

#### API Scaling
- Load balancers for API servers
- Database read replicas
- Redis caching layer
- CDN for static assets

#### Database Scaling
- PostgreSQL with read replicas
- Connection pooling
- Database sharding by chain
- Backup and recovery systems

### Performance Optimization

#### Caching Strategy
```javascript
// Redis caching
const cacheKey = `merchant:${merchantID}`;
const cachedMerchant = await redis.get(cacheKey);
if (cachedMerchant) {
  return JSON.parse(cachedMerchant);
}
```

#### Database Indexing
```sql
-- Indexes for performance
CREATE INDEX idx_merchants_merchant_id ON merchants(merchant_id);
CREATE INDEX idx_payments_merchant_id ON payments(merchant_id);
CREATE INDEX idx_payments_created_at ON payments(created_at);
```

## 🔄 Integration Architecture

### Wallet Integration

#### MetaMask Integration
```javascript
// Connect to MetaMask
const provider = new ethers.providers.Web3Provider(window.ethereum);
const signer = provider.getSigner();

// Send payment
await router.connect(signer).payMerchant(merchantID, reference, { value: amount });
```

#### WalletConnect Integration
```javascript
// WalletConnect session
const connector = new WalletConnect({
  bridge: "https://bridge.walletconnect.org",
  qrcodeModal: QRCodeModal,
});

// Send transaction
await connector.sendTransaction({
  to: routerAddress,
  value: amount,
  data: encodedPaymentData
});
```

### Third-Party Integrations

#### E-commerce Platforms
- WooCommerce plugin
- Shopify app
- Magento extension
- Custom API integrations

#### Accounting Software
- QuickBooks integration
- Xero integration
- Custom export formats
- Automated reconciliation

## 📈 Monitoring & Observability

### Metrics Collection

#### Smart Contract Metrics
- Transaction volume
- Gas usage
- Contract interactions
- Error rates

#### API Metrics
- Request latency
- Error rates
- Throughput
- Resource usage

#### Business Metrics
- Merchant registrations
- Payment volume
- User engagement
- Revenue metrics

### Alerting System

```javascript
// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Error monitoring
app.use((err, req, res, next) => {
  console.error('Error:', err);
  // Send to monitoring service
  monitoringService.captureException(err);
  res.status(500).json({ error: 'Internal server error' });
});
```

## 🔮 Future Architecture Considerations

### Layer 2 Integration
- Optimistic rollups for lower fees
- ZK-rollups for privacy
- State channels for instant payments

### Cross-Chain Bridges
- Automated cross-chain payments
- Chain-agnostic merchant IDs
- Unified payment experience

### AI/ML Integration
- Fraud detection
- Payment optimization
- Merchant analytics
- Predictive insights

---

**Architecture designed for scale, security, and simplicity**

*UMID Protocol - Building the infrastructure for universal crypto payments*
