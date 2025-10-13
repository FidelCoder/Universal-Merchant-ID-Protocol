const express = require('express');
const Joi = require('joi');
const { ethers } = require('ethers');
const router = express.Router();

// Validation schemas
const registerMerchantSchema = Joi.object({
  merchantID: Joi.string().pattern(/^M-\d{6}$/).required(),
  walletAddress: Joi.string().pattern(/^0x[a-fA-F0-9]{40}$/).required(),
  businessName: Joi.string().min(1).max(100).required(),
  category: Joi.string().max(50).optional(),
  website: Joi.string().uri().optional()
});

const updateMerchantSchema = Joi.object({
  businessName: Joi.string().min(1).max(100).optional(),
  category: Joi.string().max(50).optional(),
  website: Joi.string().uri().optional(),
  walletAddress: Joi.string().pattern(/^0x[a-fA-F0-9]{40}$/).optional()
});

// Mock database (replace with real database in production)
const merchants = new Map();
const payments = new Map();

/**
 * Register a new merchant
 */
router.post('/register', async (req, res) => {
  try {
    const { error, value } = registerMerchantSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details[0].message
      });
    }

    const { merchantID, walletAddress, businessName, category, website } = value;

    // Check if merchant ID already exists
    if (merchants.has(merchantID)) {
      return res.status(409).json({
        error: 'Merchant ID already exists',
        message: 'This merchant ID is already registered'
      });
    }

    // Check if wallet is already registered
    for (const [id, merchant] of merchants) {
      if (merchant.walletAddress === walletAddress) {
        return res.status(409).json({
          error: 'Wallet already registered',
          message: 'This wallet address is already associated with another merchant'
        });
      }
    }

    // Create merchant record
    const merchant = {
      merchantID,
      walletAddress,
      businessName,
      category: category || '',
      website: website || '',
      verified: false,
      active: true,
      registeredAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString()
    };

    merchants.set(merchantID, merchant);

    // In production, you would also call the smart contract here
    // await registryContract.registerMerchant(merchantID, walletAddress, businessName, category, website);

    res.status(201).json({
      success: true,
      message: 'Merchant registered successfully',
      merchant: {
        merchantID,
        businessName,
        category,
        website,
        verified: false,
        active: true,
        registeredAt: merchant.registeredAt
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Registration failed',
      message: 'Failed to register merchant'
    });
  }
});

/**
 * Get merchant information
 */
router.get('/:merchantID', async (req, res) => {
  try {
    const { merchantID } = req.params;

    if (!merchants.has(merchantID)) {
      return res.status(404).json({
        error: 'Merchant not found',
        message: 'No merchant found with this ID'
      });
    }

    const merchant = merchants.get(merchantID);
    
    // Get payment stats
    const merchantPayments = Array.from(payments.values())
      .filter(payment => payment.merchantID === merchantID);
    
    const totalRevenue = merchantPayments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0);
    const totalTransactions = merchantPayments.length;

    res.json({
      success: true,
      merchant: {
        ...merchant,
        stats: {
          totalRevenue,
          totalTransactions,
          lastPayment: merchantPayments.length > 0 ? 
            merchantPayments.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0].timestamp : 
            null
        }
      }
    });

  } catch (error) {
    console.error('Get merchant error:', error);
    res.status(500).json({
      error: 'Failed to get merchant',
      message: 'Failed to retrieve merchant information'
    });
  }
});

/**
 * Update merchant information
 */
router.put('/:merchantID', async (req, res) => {
  try {
    const { merchantID } = req.params;
    const { error, value } = updateMerchantSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details[0].message
      });
    }

    if (!merchants.has(merchantID)) {
      return res.status(404).json({
        error: 'Merchant not found',
        message: 'No merchant found with this ID'
      });
    }

    const merchant = merchants.get(merchantID);
    const updatedMerchant = {
      ...merchant,
      ...value,
      lastUpdated: new Date().toISOString()
    };

    merchants.set(merchantID, updatedMerchant);

    // In production, you would also call the smart contract here
    // if (value.walletAddress) {
    //   await registryContract.updateWallet(merchantID, value.walletAddress);
    // }
    // if (value.businessName || value.category || value.website) {
    //   await registryContract.updateMerchantInfo(merchantID, value.businessName, value.category, value.website);
    // }

    res.json({
      success: true,
      message: 'Merchant updated successfully',
      merchant: updatedMerchant
    });

  } catch (error) {
    console.error('Update merchant error:', error);
    res.status(500).json({
      error: 'Update failed',
      message: 'Failed to update merchant information'
    });
  }
});

/**
 * Verify merchant (admin only)
 */
router.post('/:merchantID/verify', async (req, res) => {
  try {
    const { merchantID } = req.params;
    const { verified } = req.body;

    if (!merchants.has(merchantID)) {
      return res.status(404).json({
        error: 'Merchant not found',
        message: 'No merchant found with this ID'
      });
    }

    const merchant = merchants.get(merchantID);
    merchant.verified = verified === true;
    merchant.lastUpdated = new Date().toISOString();
    merchants.set(merchantID, merchant);

    // In production, you would also call the smart contract here
    // await registryContract.verifyMerchant(merchantID, verified);

    res.json({
      success: true,
      message: `Merchant ${verified ? 'verified' : 'unverified'} successfully`,
      merchant: {
        merchantID,
        verified: merchant.verified
      }
    });

  } catch (error) {
    console.error('Verify merchant error:', error);
    res.status(500).json({
      error: 'Verification failed',
      message: 'Failed to update merchant verification status'
    });
  }
});

/**
 * Get merchant payment history
 */
router.get('/:merchantID/payments', async (req, res) => {
  try {
    const { merchantID } = req.params;
    const { page = 1, limit = 20 } = req.query;

    if (!merchants.has(merchantID)) {
      return res.status(404).json({
        error: 'Merchant not found',
        message: 'No merchant found with this ID'
      });
    }

    const merchantPayments = Array.from(payments.values())
      .filter(payment => payment.merchantID === merchantID)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedPayments = merchantPayments.slice(startIndex, endIndex);

    res.json({
      success: true,
      payments: paginatedPayments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: merchantPayments.length,
        pages: Math.ceil(merchantPayments.length / limit)
      }
    });

  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({
      error: 'Failed to get payments',
      message: 'Failed to retrieve payment history'
    });
  }
});

/**
 * Search merchants
 */
router.get('/search', async (req, res) => {
  try {
    const { q, category, verified, limit = 20 } = req.query;

    let results = Array.from(merchants.values());

    // Filter by search query
    if (q) {
      const query = q.toLowerCase();
      results = results.filter(merchant => 
        merchant.businessName.toLowerCase().includes(query) ||
        merchant.merchantID.toLowerCase().includes(query)
      );
    }

    // Filter by category
    if (category) {
      results = results.filter(merchant => merchant.category === category);
    }

    // Filter by verification status
    if (verified !== undefined) {
      const isVerified = verified === 'true';
      results = results.filter(merchant => merchant.verified === isVerified);
    }

    // Limit results
    results = results.slice(0, parseInt(limit));

    res.json({
      success: true,
      merchants: results,
      total: results.length
    });

  } catch (error) {
    console.error('Search merchants error:', error);
    res.status(500).json({
      error: 'Search failed',
      message: 'Failed to search merchants'
    });
  }
});

module.exports = router;
