# UMID Protocol Deployment Guide

This guide covers deploying the UMID Protocol across multiple blockchain networks.

## 🚀 Quick Deployment

### Prerequisites
- Node.js 18+
- Git
- Wallet with testnet/mainnet funds
- Environment variables configured

### 1. Environment Setup

```bash
# Copy environment template
cp env.example .env

# Edit with your configuration
nano .env
```

Required environment variables:
```env
# Deployment
PRIVATE_KEY=your_private_key_here

# RPC URLs
BASE_RPC_URL=https://mainnet.base.org
BASE_SEPOLIA_RPC_URL=https://sepolia.base.org
POLYGON_RPC_URL=https://polygon-rpc.com
MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com

# Stellar
STELLAR_NETWORK=testnet
STELLAR_SECRET_KEY=your_stellar_secret_key

# Database
DATABASE_URL=postgresql://username:password@localhost:5432/umid
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Compile Contracts

```bash
npm run compile
```

### 4. Deploy to Networks

```bash
# Deploy to Base (mainnet)
npm run deploy:base

# Deploy to Base Sepolia (testnet)
npm run deploy:base-sepolia

# Deploy to Polygon (mainnet)
npm run deploy:polygon

# Deploy to Mumbai (testnet)
npm run deploy:mumbai

# Deploy to Stellar (testnet)
npm run deploy:stellar
```

## 📋 Network-Specific Deployment

### Base Network

#### Mainnet Deployment
```bash
# Set network to Base mainnet
export NETWORK=base

# Deploy contracts
npx hardhat run scripts/deploy.js --network base

# Verify contracts
npx hardhat verify --network base <CONTRACT_ADDRESS>
```

#### Testnet Deployment (Base Sepolia)
```bash
# Deploy to Base Sepolia
npx hardhat run scripts/deploy.js --network baseSepolia

# Get testnet ETH from Base faucet
# https://bridge.base.org/deposit
```

### Polygon Network

#### Mainnet Deployment
```bash
# Deploy to Polygon mainnet
npx hardhat run scripts/deploy.js --network polygon

# Verify contracts
npx hardhat verify --network polygon <CONTRACT_ADDRESS>
```

#### Testnet Deployment (Mumbai)
```bash
# Deploy to Mumbai testnet
npx hardhat run scripts/deploy.js --network polygonMumbai

# Get testnet MATIC from Polygon faucet
# https://faucet.polygon.technology/
```

### Stellar Network

#### Testnet Setup
```bash
# Install Stellar SDK
npm install stellar-sdk

# Run Stellar setup
node scripts/stellar-setup.js

# Fund accounts with testnet XLM
# https://www.stellar.org/laboratory/#account-creator?network=testnet
```

#### Mainnet Deployment
```bash
# Switch to mainnet
export STELLAR_NETWORK=mainnet

# Deploy to Stellar mainnet
node scripts/stellar-setup.js
```

## 🔧 Contract Configuration

### Registry Contract Setup

After deployment, configure the registry:

```javascript
// Set authorized resolvers
await registry.addAuthorizedResolver(routerAddress);

// Set fee collector (optional)
await router.updateFeeCollector(feeCollectorAddress);

// Add supported tokens
await router.setTokenSupport(usdcAddress, true);
await router.setTokenSupport(usdtAddress, true);
```

### Cross-Chain Setup

```javascript
// Add supported chains
await crossChainRegistry.addChain(8453, baseRegistryAddress); // Base
await crossChainRegistry.addChain(137, polygonRegistryAddress); // Polygon
await crossChainRegistry.addChain(0, stellarRegistryAddress); // Stellar
```

## 🌐 Frontend Deployment

### Vercel Deployment

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy frontend
cd frontend
vercel --prod

# Set environment variables in Vercel dashboard
```

### Netlify Deployment

```bash
# Build frontend
cd frontend
npm run build

# Deploy to Netlify
npx netlify deploy --prod --dir=out
```

### Environment Variables for Frontend

```env
# Contract addresses
NEXT_PUBLIC_BASE_REGISTRY_ADDRESS=0x...
NEXT_PUBLIC_BASE_ROUTER_ADDRESS=0x...
NEXT_PUBLIC_POLYGON_REGISTRY_ADDRESS=0x...
NEXT_PUBLIC_POLYGON_ROUTER_ADDRESS=0x...

# API endpoints
NEXT_PUBLIC_API_URL=https://api.umid.protocol
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
```

## 🗄️ Database Setup

### PostgreSQL Setup

```bash
# Install PostgreSQL
# macOS: brew install postgresql
# Ubuntu: sudo apt-get install postgresql

# Create database
createdb umid

# Run migrations
npm run migrate

# Seed initial data
npm run seed
```

### Database Schema

```sql
-- Merchants table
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

-- Payments table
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

## 🔍 Contract Verification

### Etherscan Verification

```bash
# Base
npx hardhat verify --network base <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>

# Polygon
npx hardhat verify --network polygon <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>
```

### Example Verification

```bash
# Verify Registry contract on Base
npx hardhat verify --network base 0x1234567890abcdef1234567890abcdef12345678

# Verify Router contract on Base
npx hardhat verify --network base 0xabcdef1234567890abcdef1234567890abcdef12 0x1234567890abcdef1234567890abcdef12345678
```

## 📊 Monitoring & Analytics

### Set Up Monitoring

```bash
# Install monitoring tools
npm install -g pm2

# Start API with PM2
pm2 start api/server.js --name umid-api

# Monitor logs
pm2 logs umid-api

# Set up auto-restart
pm2 startup
pm2 save
```

### Health Checks

```bash
# API health check
curl http://localhost:3001/health

# Contract health check
curl http://localhost:3001/api/contracts/health
```

## 🔒 Security Checklist

### Pre-Deployment

- [ ] Private keys secured
- [ ] Environment variables configured
- [ ] Contract addresses verified
- [ ] Access controls tested
- [ ] Fee structures reviewed

### Post-Deployment

- [ ] Contracts verified on block explorers
- [ ] Frontend deployed and accessible
- [ ] API endpoints responding
- [ ] Database connections working
- [ ] Monitoring alerts configured

## 🚨 Troubleshooting

### Common Issues

#### Contract Deployment Fails
```bash
# Check network connection
npx hardhat console --network base

# Verify account balance
await ethers.provider.getBalance(await ethers.getSigners()[0].getAddress())

# Check gas prices
await ethers.provider.getGasPrice()
```

#### Frontend Build Fails
```bash
# Clear cache
rm -rf frontend/.next
rm -rf frontend/node_modules

# Reinstall dependencies
cd frontend && npm install

# Check environment variables
echo $NEXT_PUBLIC_BASE_REGISTRY_ADDRESS
```

#### API Connection Issues
```bash
# Check database connection
psql -d umid -c "SELECT 1;"

# Test API endpoints
curl http://localhost:3001/health

# Check logs
pm2 logs umid-api
```

## 📞 Support

If you encounter issues during deployment:

1. Check the [Troubleshooting Guide](TROUBLESHOOTING.md)
2. Review [Common Issues](COMMON_ISSUES.md)
3. Join our [Discord Community](https://discord.gg/umid)
4. Create an [Issue](https://github.com/your-org/umid-protocol/issues)

---

**Happy Deploying! 🚀**

*UMID Protocol - Making crypto payments accessible to everyone*
