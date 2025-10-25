const express = require('express');
const Joi = require('joi');
const { ethers } = require('ethers');
const router = express.Router();

// Validation schemas
const processPaymentSchema = Joi.object({
  merchantID: Joi.string().pattern(/^M-\d{6}$/).required(),
  amount: Joi.number().positive().required(),
  reference: Joi.string().max(100).optional(),
  chain: Joi.string().valid('base', 'polygon', 'stellar', 'ethereum').required(),
  tokenAddress: Joi.string().pattern(/^0x[a-fA-F0-9]{40}$/).optional(),
  fromAddress: Joi.string().pattern(/^0x[a-fA-F0-9]{40}$/).required()
});

const getPaymentQuoteSchema = Joi.object({
  amount: Joi.number().positive().required(),
  chain: Joi.string().valid('base', 'polygon', 'stellar', 'ethereum').required()
});

// Mock database (replace with real database in production)
const payments = new Map();
const merchants = new Map();

/**
 * Process a payment
 */
router.post('/process', async (req, res) => {
  try {
    const { error, value } = processPaymentSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details[0].message
      });
    }

    const { merchantID, amount, reference, chain, tokenAddress, fromAddress } = value;

    // Check if merchant exists
    if (!merchants.has(merchantID)) {
      return res.status(404).json({
        error: 'Merchant not found',
        message: 'No merchant found with this ID'
      });
    }

    const merchant = merchants.get(merchantID);
    if (!merchant.active) {
      return res.status(400).json({
        error: 'Merchant inactive',
        message: 'This merchant account is not active'
      });
    }

    // Generate payment ID
    const paymentID = `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Create payment record
    const payment = {
      paymentID,
      merchantID,
      amount: amount.toString(),
      reference: reference || '',
      chain,
      tokenAddress: tokenAddress || null,
      fromAddress,
      toAddress: merchant.walletAddress,
      status: 'pending',
      timestamp: new Date().toISOString(),
      transactionHash: null,
      blockNumber: null
    };

    payments.set(paymentID, payment);

    // In production, you would:
    // 1. Call the smart contract to process the payment
    // 2. Wait for transaction confirmation
    // 3. Update payment status

    // Simulate payment processing
    setTimeout(() => {
      const updatedPayment = {
        ...payment,
        status: 'completed',
        transactionHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        blockNumber: Math.floor(Math.random() * 1000000) + 1000000
      };
      payments.set(paymentID, updatedPayment);
    }, 2000);

    res.status(201).json({
      success: true,
      message: 'Payment initiated successfully',
      payment: {
        paymentID,
        status: 'pending',
        amount: amount.toString(),
        merchantID,
        reference,
        chain,
        timestamp: payment.timestamp
      }
    });

  } catch (error) {
    console.error('Process payment error:', error);
    res.status(500).json({
      error: 'Payment processing failed',
      message: 'Failed to process payment'
    });
  }
});

/**
 * Process a real on-chain payment on Ethereum Sepolia
 * Body: { toAddress: string, amountEth: number, reference?: string }
 */
router.post('/process/onchain', async (req, res) => {
  try {
    const { toAddress, amountEth, reference } = req.body || {};

    // Basic validation
    if (!toAddress || !/^0x[a-fA-F0-9]{40}$/.test(toAddress)) {
      return res.status(400).json({ error: 'Invalid toAddress' });
    }
    if (!amountEth || isNaN(Number(amountEth)) || Number(amountEth) <= 0) {
      return res.status(400).json({ error: 'Invalid amountEth' });
    }

    const rpcUrl = process.env.SEPOLIA_RPC_URL;
    const privateKey = process.env.PRIVATE_KEY;
    if (!rpcUrl || !privateKey) {
      return res.status(500).json({
        error: 'Missing environment variables',
        message: 'SEPOLIA_RPC_URL and PRIVATE_KEY must be set to send on-chain transactions'
      });
    }

    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(privateKey, provider);

    // Send ETH directly to merchant for testing
    const valueWei = ethers.parseEther(String(amountEth));
    const tx = await wallet.sendTransaction({ to: toAddress, value: valueWei });

    // Wait for confirmation
    const receipt = await tx.wait();

    return res.status(201).json({
      success: true,
      message: 'On-chain payment sent on Sepolia',
      network: 'sepolia',
      toAddress,
      amountEth: String(amountEth),
      reference: reference || '',
      transactionHash: receipt?.hash || tx.hash,
      blockNumber: receipt?.blockNumber ?? null
    });
  } catch (error) {
    console.error('On-chain payment error:', error);
    return res.status(500).json({
      error: 'On-chain payment failed',
      message: error?.message || 'Unknown error'
    });
  }
});

/**
 * Get payment status
 */
router.get('/:paymentID', async (req, res) => {
  try {
    const { paymentID } = req.params;

    if (!payments.has(paymentID)) {
      return res.status(404).json({
        error: 'Payment not found',
        message: 'No payment found with this ID'
      });
    }

    const payment = payments.get(paymentID);

    res.json({
      success: true,
      payment
    });

  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({
      error: 'Failed to get payment',
      message: 'Failed to retrieve payment information'
    });
  }
});

/**
 * Get payment quote
 */
router.post('/quote', async (req, res) => {
  try {
    const { error, value } = getPaymentQuoteSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details[0].message
      });
    }

    const { amount, chain } = value;

    // Calculate fees (example: 0.5% fee)
    const feePercentage = 0.5;
    const feeAmount = (amount * feePercentage) / 100;
    const netAmount = amount - feeAmount;

    // Get current gas prices (mock data)
    const gasPrice = {
      base: 0.0001,
      polygon: 0.00005,
      ethereum: 0.01,
      stellar: 0.00001
    };

    const estimatedGasFee = gasPrice[chain] || 0.001;

    res.json({
      success: true,
      quote: {
        amount: amount.toString(),
        feeAmount: feeAmount.toString(),
        netAmount: netAmount.toString(),
        gasFee: estimatedGasFee.toString(),
        totalCost: (amount + estimatedGasFee).toString(),
        chain,
        currency: chain === 'stellar' ? 'XLM' : 'ETH'
      }
    });

  } catch (error) {
    console.error('Get quote error:', error);
    res.status(500).json({
      error: 'Failed to get quote',
      message: 'Failed to calculate payment quote'
    });
  }
});

/**
 * Get payment history for an address
 */
router.get('/history/:address', async (req, res) => {
  try {
    const { address } = req.params;
    const { page = 1, limit = 20, chain } = req.query;

    let userPayments = Array.from(payments.values())
      .filter(payment => 
        payment.fromAddress.toLowerCase() === address.toLowerCase() ||
        payment.toAddress.toLowerCase() === address.toLowerCase()
      );

    // Filter by chain if specified
    if (chain) {
      userPayments = userPayments.filter(payment => payment.chain === chain);
    }

    // Sort by timestamp (newest first)
    userPayments.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedPayments = userPayments.slice(startIndex, endIndex);

    res.json({
      success: true,
      payments: paginatedPayments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: userPayments.length,
        pages: Math.ceil(userPayments.length / limit)
      }
    });

  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({
      error: 'Failed to get payment history',
      message: 'Failed to retrieve payment history'
    });
  }
});

/**
 * Get payment statistics
 */
router.get('/stats/:merchantID', async (req, res) => {
  try {
    const { merchantID } = req.params;
    const { period = '30d' } = req.query;

    if (!merchants.has(merchantID)) {
      return res.status(404).json({
        error: 'Merchant not found',
        message: 'No merchant found with this ID'
      });
    }

    const merchantPayments = Array.from(payments.values())
      .filter(payment => payment.merchantID === merchantID);

    // Calculate period filter
    const now = new Date();
    let startDate;
    
    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(0); // All time
    }

    const filteredPayments = merchantPayments.filter(payment => 
      new Date(payment.timestamp) >= startDate
    );

    const totalRevenue = filteredPayments.reduce((sum, payment) => 
      sum + parseFloat(payment.amount), 0
    );

    const totalTransactions = filteredPayments.length;
    const averageTransaction = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

    // Group by chain
    const chainStats = {};
    filteredPayments.forEach(payment => {
      if (!chainStats[payment.chain]) {
        chainStats[payment.chain] = { count: 0, volume: 0 };
      }
      chainStats[payment.chain].count++;
      chainStats[payment.chain].volume += parseFloat(payment.amount);
    });

    res.json({
      success: true,
      stats: {
        period,
        totalRevenue: totalRevenue.toString(),
        totalTransactions,
        averageTransaction: averageTransaction.toString(),
        chainStats,
        startDate: startDate.toISOString(),
        endDate: now.toISOString()
      }
    });

  } catch (error) {
    console.error('Get payment stats error:', error);
    res.status(500).json({
      error: 'Failed to get payment stats',
      message: 'Failed to retrieve payment statistics'
    });
  }
});

/**
 * Batch payment processing
 */
router.post('/batch', async (req, res) => {
  try {
    const { payments: paymentRequests } = req.body;

    if (!Array.isArray(paymentRequests) || paymentRequests.length === 0) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Payments array is required and cannot be empty'
      });
    }

    if (paymentRequests.length > 10) {
      return res.status(400).json({
        error: 'Too many payments',
        message: 'Maximum 10 payments allowed per batch'
      });
    }

    const results = [];
    const errors = [];

    for (let i = 0; i < paymentRequests.length; i++) {
      try {
        const { error, value } = processPaymentSchema.validate(paymentRequests[i]);
        if (error) {
          errors.push({
            index: i,
            error: error.details[0].message
          });
          continue;
        }

        const { merchantID, amount, reference, chain, tokenAddress, fromAddress } = value;

        // Check if merchant exists
        if (!merchants.has(merchantID)) {
          errors.push({
            index: i,
            error: 'Merchant not found'
          });
          continue;
        }

        const merchant = merchants.get(merchantID);
        if (!merchant.active) {
          errors.push({
            index: i,
            error: 'Merchant inactive'
          });
          continue;
        }

        // Generate payment ID
        const paymentID = `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        // Create payment record
        const payment = {
          paymentID,
          merchantID,
          amount: amount.toString(),
          reference: reference || '',
          chain,
          tokenAddress: tokenAddress || null,
          fromAddress,
          toAddress: merchant.walletAddress,
          status: 'pending',
          timestamp: new Date().toISOString(),
          transactionHash: null,
          blockNumber: null
        };

        payments.set(paymentID, payment);
        results.push({
          index: i,
          paymentID,
          status: 'pending'
        });

      } catch (error) {
        errors.push({
          index: i,
          error: error.message
        });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Batch payment processing initiated',
      results,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    console.error('Batch payment error:', error);
    res.status(500).json({
      error: 'Batch payment processing failed',
      message: 'Failed to process batch payments'
    });
  }
});

module.exports = router;
