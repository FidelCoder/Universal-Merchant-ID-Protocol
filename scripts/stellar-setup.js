const StellarSdk = require('stellar-sdk');

// Configure for testnet (change to mainnet for production)
const server = new StellarSdk.Server('https://horizon-testnet.stellar.org');
StellarSdk.Networks.useTestNetwork();

class StellarUMID {
  constructor() {
    this.server = server;
    this.registryAccount = null;
    this.routerAccount = null;
  }

  /**
   * Create and fund accounts for UMID protocol
   */
  async setupAccounts() {
    console.log('🚀 Setting up Stellar accounts for UMID...');
    
    // Create registry account
    const registryKeypair = StellarSdk.Keypair.random();
    this.registryAccount = registryKeypair;
    
    // Create router account  
    const routerKeypair = StellarSdk.Keypair.random();
    this.routerAccount = routerKeypair;
    
    console.log('Registry Account:', registryKeypair.publicKey());
    console.log('Router Account:', routerKeypair.publicKey());
    console.log('Registry Secret:', registryKeypair.secret());
    console.log('Router Secret:', routerKeypair.secret());
    
    // Fund accounts with testnet (you'll need to fund these manually)
    console.log('\n💰 Fund these accounts with testnet XLM:');
    console.log(`Registry: ${registryKeypair.publicKey()}`);
    console.log(`Router: ${routerKeypair.publicKey()}`);
    console.log('\nGet testnet XLM from: https://www.stellar.org/laboratory/#account-creator?network=testnet');
    
    return {
      registry: {
        publicKey: registryKeypair.publicKey(),
        secretKey: registryKeypair.secret()
      },
      router: {
        publicKey: routerKeypair.publicKey(),
        secretKey: routerKeypair.secret()
      }
    };
  }

  /**
   * Register a merchant on Stellar
   */
  async registerMerchant(merchantID, walletAddress, businessName, category, website) {
    if (!this.registryAccount) {
      throw new Error('Registry account not set up');
    }

    try {
      const account = await this.server.loadAccount(this.registryAccount.publicKey());
      
      // Create a transaction to store merchant data
      const transaction = new StellarSdk.TransactionBuilder(account, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: StellarSdk.Networks.TESTNET
      })
      .addOperation(
        StellarSdk.Operation.manageData({
          name: `merchant_${merchantID}`,
          value: JSON.stringify({
            walletAddress,
            businessName,
            category,
            website,
            registeredAt: new Date().toISOString(),
            verified: false,
            active: true
          })
        })
      )
      .setTimeout(30)
      .build();

      transaction.sign(this.registryAccount);
      
      const result = await this.server.submitTransaction(transaction);
      console.log('✅ Merchant registered:', result);
      
      return result;
    } catch (error) {
      console.error('❌ Registration failed:', error);
      throw error;
    }
  }

  /**
   * Resolve merchant ID to wallet address
   */
  async resolveMerchant(merchantID) {
    try {
      const account = await this.server.loadAccount(this.registryAccount.publicKey());
      const dataEntry = account.data_attr[`merchant_${merchantID}`];
      
      if (!dataEntry) {
        throw new Error('Merchant not found');
      }
      
      const merchantData = JSON.parse(Buffer.from(dataEntry, 'base64').toString());
      return merchantData.walletAddress;
    } catch (error) {
      console.error('❌ Resolution failed:', error);
      throw error;
    }
  }

  /**
   * Process payment through Stellar
   */
  async processPayment(merchantID, amount, reference, fromAccount) {
    if (!this.routerAccount) {
      throw new Error('Router account not set up');
    }

    try {
      // Resolve merchant wallet
      const merchantWallet = await this.resolveMerchant(merchantID);
      
      // Load router account
      const routerAccount = await this.server.loadAccount(this.routerAccount.publicKey());
      
      // Create payment transaction
      const transaction = new StellarSdk.TransactionBuilder(routerAccount, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: StellarSdk.Networks.TESTNET
      })
      .addOperation(
        StellarSdk.Operation.payment({
          destination: merchantWallet,
          asset: StellarSdk.Asset.native(),
          amount: amount.toString()
        })
      )
      .addMemo(StellarSdk.Memo.text(`UMID:${merchantID}:${reference}`))
      .setTimeout(30)
      .build();

      transaction.sign(this.routerAccount);
      
      const result = await this.server.submitTransaction(transaction);
      console.log('✅ Payment processed:', result);
      
      return result;
    } catch (error) {
      console.error('❌ Payment failed:', error);
      throw error;
    }
  }

  /**
   * Generate payment QR code data for Stellar
   */
  generatePaymentQR(merchantID, amount, reference) {
    const paymentData = {
      merchantID,
      amount: amount.toString(),
      reference,
      chain: 'stellar',
      network: 'testnet',
      routerAddress: this.routerAccount?.publicKey(),
      asset: 'XLM'
    };
    
    return JSON.stringify(paymentData);
  }

  /**
   * Create SEP-0007 payment request
   */
  createSEP7PaymentRequest(merchantID, amount, reference) {
    const routerAddress = this.routerAccount?.publicKey();
    const memo = `UMID:${merchantID}:${reference}`;
    
    // SEP-0007 format
    const sep7Url = `web+stellar:pay?destination=${routerAddress}&amount=${amount}&memo=${encodeURIComponent(memo)}&network=testnet`;
    
    return sep7Url;
  }
}

// Example usage
async function main() {
  const umid = new StellarUMID();
  
  try {
    // Setup accounts
    const accounts = await umid.setupAccounts();
    console.log('\n📋 Account setup complete');
    
    // Example: Register a merchant
    console.log('\n📝 Registering merchant...');
    await umid.registerMerchant(
      'M-725890',
      'GBXXX...', // Replace with actual wallet address
      'Demo Store',
      'Retail',
      'https://demostore.com'
    );
    
    // Example: Generate payment QR
    console.log('\n📱 Generating payment QR...');
    const qrData = umid.generatePaymentQR('M-725890', '10.50', 'INV-001');
    console.log('QR Data:', qrData);
    
    // Example: Create SEP-7 payment request
    console.log('\n🔗 Creating SEP-7 payment request...');
    const sep7Url = umid.createSEP7PaymentRequest('M-725890', '10.50', 'INV-001');
    console.log('SEP-7 URL:', sep7Url);
    
  } catch (error) {
    console.error('Setup failed:', error);
  }
}

if (require.main === module) {
  main();
}

module.exports = StellarUMID;
