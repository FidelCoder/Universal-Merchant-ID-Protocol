const express = require('express');
const Joi = require('joi');
const router = express.Router();

// Mock database (replace with real database in production)
const payments = new Map();
const merchants = new Map();

/**
 * Get global analytics
 */
router.get('/global', async (req, res) => {
  try {
    const { period = '30d' } = req.query;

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

    const allPayments = Array.from(payments.values())
      .filter(payment => new Date(payment.timestamp) >= startDate);

    const totalVolume = allPayments.reduce((sum, payment) => 
      sum + parseFloat(payment.amount), 0
    );

    const totalTransactions = allPayments.length;
    const uniqueMerchants = new Set(allPayments.map(p => p.merchantID)).size;
    const uniqueCustomers = new Set(allPayments.map(p => p.fromAddress)).size;

    // Chain distribution
    const chainStats = {};
    allPayments.forEach(payment => {
      if (!chainStats[payment.chain]) {
        chainStats[payment.chain] = { count: 0, volume: 0 };
      }
      chainStats[payment.chain].count++;
      chainStats[payment.chain].volume += parseFloat(payment.amount);
    });

    // Daily volume (last 30 days)
    const dailyVolume = {};
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      dailyVolume[dateStr] = 0;
    }

    allPayments.forEach(payment => {
      const paymentDate = new Date(payment.timestamp).toISOString().split('T')[0];
      if (dailyVolume[paymentDate] !== undefined) {
        dailyVolume[paymentDate] += parseFloat(payment.amount);
      }
    });

    // Top merchants by volume
    const merchantVolume = {};
    allPayments.forEach(payment => {
      if (!merchantVolume[payment.merchantID]) {
        merchantVolume[payment.merchantID] = 0;
      }
      merchantVolume[payment.merchantID] += parseFloat(payment.amount);
    });

    const topMerchants = Object.entries(merchantVolume)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([merchantID, volume]) => ({
        merchantID,
        volume: volume.toString(),
        businessName: merchants.get(merchantID)?.businessName || 'Unknown'
      }));

    res.json({
      success: true,
      analytics: {
        period,
        totalVolume: totalVolume.toString(),
        totalTransactions,
        uniqueMerchants,
        uniqueCustomers,
        averageTransaction: totalTransactions > 0 ? (totalVolume / totalTransactions).toString() : '0',
        chainStats,
        dailyVolume,
        topMerchants,
        startDate: startDate.toISOString(),
        endDate: now.toISOString()
      }
    });

  } catch (error) {
    console.error('Get global analytics error:', error);
    res.status(500).json({
      error: 'Failed to get analytics',
      message: 'Failed to retrieve global analytics'
    });
  }
});

/**
 * Get merchant analytics
 */
router.get('/merchant/:merchantID', async (req, res) => {
  try {
    const { merchantID } = req.params;
    const { period = '30d' } = req.query;

    if (!merchants.has(merchantID)) {
      return res.status(404).json({
        error: 'Merchant not found',
        message: 'No merchant found with this ID'
      });
    }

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

    const merchantPayments = Array.from(payments.values())
      .filter(payment => 
        payment.merchantID === merchantID && 
        new Date(payment.timestamp) >= startDate
      );

    const totalRevenue = merchantPayments.reduce((sum, payment) => 
      sum + parseFloat(payment.amount), 0
    );

    const totalTransactions = merchantPayments.length;
    const uniqueCustomers = new Set(merchantPayments.map(p => p.fromAddress)).size;

    // Daily revenue (last 30 days)
    const dailyRevenue = {};
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      dailyRevenue[dateStr] = 0;
    }

    merchantPayments.forEach(payment => {
      const paymentDate = new Date(payment.timestamp).toISOString().split('T')[0];
      if (dailyRevenue[paymentDate] !== undefined) {
        dailyRevenue[paymentDate] += parseFloat(payment.amount);
      }
    });

    // Chain distribution
    const chainStats = {};
    merchantPayments.forEach(payment => {
      if (!chainStats[payment.chain]) {
        chainStats[payment.chain] = { count: 0, volume: 0 };
      }
      chainStats[payment.chain].count++;
      chainStats[payment.chain].volume += parseFloat(payment.amount);
    });

    // Top customers
    const customerStats = {};
    merchantPayments.forEach(payment => {
      if (!customerStats[payment.fromAddress]) {
        customerStats[payment.fromAddress] = { count: 0, volume: 0 };
      }
      customerStats[payment.fromAddress].count++;
      customerStats[payment.fromAddress].volume += parseFloat(payment.amount);
    });

    const topCustomers = Object.entries(customerStats)
      .sort(([,a], [,b]) => b.volume - a.volume)
      .slice(0, 10)
      .map(([address, stats]) => ({
        address,
        transactions: stats.count,
        volume: stats.volume.toString()
      }));

    // Transaction status distribution
    const statusStats = {};
    merchantPayments.forEach(payment => {
      if (!statusStats[payment.status]) {
        statusStats[payment.status] = 0;
      }
      statusStats[payment.status]++;
    });

    // Growth metrics
    const previousPeriodStart = new Date(startDate.getTime() - (now.getTime() - startDate.getTime()));
    const previousPeriodPayments = Array.from(payments.values())
      .filter(payment => 
        payment.merchantID === merchantID && 
        new Date(payment.timestamp) >= previousPeriodStart &&
        new Date(payment.timestamp) < startDate
      );

    const previousRevenue = previousPeriodPayments.reduce((sum, payment) => 
      sum + parseFloat(payment.amount), 0
    );

    const revenueGrowth = previousRevenue > 0 ? 
      ((totalRevenue - previousRevenue) / previousRevenue * 100) : 0;

    const transactionGrowth = previousPeriodPayments.length > 0 ? 
      ((totalTransactions - previousPeriodPayments.length) / previousPeriodPayments.length * 100) : 0;

    res.json({
      success: true,
      analytics: {
        merchantID,
        period,
        totalRevenue: totalRevenue.toString(),
        totalTransactions,
        uniqueCustomers,
        averageTransaction: totalTransactions > 0 ? (totalRevenue / totalTransactions).toString() : '0',
        dailyRevenue,
        chainStats,
        topCustomers,
        statusStats,
        growth: {
          revenueGrowth: revenueGrowth.toFixed(2),
          transactionGrowth: transactionGrowth.toFixed(2)
        },
        startDate: startDate.toISOString(),
        endDate: now.toISOString()
      }
    });

  } catch (error) {
    console.error('Get merchant analytics error:', error);
    res.status(500).json({
      error: 'Failed to get merchant analytics',
      message: 'Failed to retrieve merchant analytics'
    });
  }
});

/**
 * Get chain analytics
 */
router.get('/chain/:chain', async (req, res) => {
  try {
    const { chain } = req.params;
    const { period = '30d' } = req.query;

    const validChains = ['base', 'polygon', 'stellar', 'ethereum'];
    if (!validChains.includes(chain)) {
      return res.status(400).json({
        error: 'Invalid chain',
        message: 'Invalid chain specified'
      });
    }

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

    const chainPayments = Array.from(payments.values())
      .filter(payment => 
        payment.chain === chain && 
        new Date(payment.timestamp) >= startDate
      );

    const totalVolume = chainPayments.reduce((sum, payment) => 
      sum + parseFloat(payment.amount), 0
    );

    const totalTransactions = chainPayments.length;
    const uniqueMerchants = new Set(chainPayments.map(p => p.merchantID)).size;
    const uniqueCustomers = new Set(chainPayments.map(p => p.fromAddress)).size;

    // Daily volume
    const dailyVolume = {};
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      dailyVolume[dateStr] = 0;
    }

    chainPayments.forEach(payment => {
      const paymentDate = new Date(payment.timestamp).toISOString().split('T')[0];
      if (dailyVolume[paymentDate] !== undefined) {
        dailyVolume[paymentDate] += parseFloat(payment.amount);
      }
    });

    // Top merchants on this chain
    const merchantVolume = {};
    chainPayments.forEach(payment => {
      if (!merchantVolume[payment.merchantID]) {
        merchantVolume[payment.merchantID] = 0;
      }
      merchantVolume[payment.merchantID] += parseFloat(payment.amount);
    });

    const topMerchants = Object.entries(merchantVolume)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([merchantID, volume]) => ({
        merchantID,
        volume: volume.toString(),
        businessName: merchants.get(merchantID)?.businessName || 'Unknown'
      }));

    res.json({
      success: true,
      analytics: {
        chain,
        period,
        totalVolume: totalVolume.toString(),
        totalTransactions,
        uniqueMerchants,
        uniqueCustomers,
        averageTransaction: totalTransactions > 0 ? (totalVolume / totalTransactions).toString() : '0',
        dailyVolume,
        topMerchants,
        startDate: startDate.toISOString(),
        endDate: now.toISOString()
      }
    });

  } catch (error) {
    console.error('Get chain analytics error:', error);
    res.status(500).json({
      error: 'Failed to get chain analytics',
      message: 'Failed to retrieve chain analytics'
    });
  }
});

/**
 * Get real-time metrics
 */
router.get('/realtime', async (req, res) => {
  try {
    const now = new Date();
    const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const recentPayments = Array.from(payments.values())
      .filter(payment => new Date(payment.timestamp) >= last24Hours);

    const volume24h = recentPayments.reduce((sum, payment) => 
      sum + parseFloat(payment.amount), 0
    );

    const transactions24h = recentPayments.length;
    const activeMerchants24h = new Set(recentPayments.map(p => p.merchantID)).size;
    const activeCustomers24h = new Set(recentPayments.map(p => p.fromAddress)).size;

    // Hourly breakdown for last 24 hours
    const hourlyVolume = {};
    for (let i = 23; i >= 0; i--) {
      const hour = new Date(now.getTime() - i * 60 * 60 * 1000);
      const hourStr = hour.toISOString().split('T')[1].split(':')[0] + ':00';
      hourlyVolume[hourStr] = 0;
    }

    recentPayments.forEach(payment => {
      const paymentHour = new Date(payment.timestamp).toISOString().split('T')[1].split(':')[0] + ':00';
      if (hourlyVolume[paymentHour] !== undefined) {
        hourlyVolume[paymentHour] += parseFloat(payment.amount);
      }
    });

    // Recent transactions (last 10)
    const recentTransactions = recentPayments
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 10)
      .map(payment => ({
        paymentID: payment.paymentID,
        merchantID: payment.merchantID,
        amount: payment.amount,
        chain: payment.chain,
        timestamp: payment.timestamp,
        status: payment.status
      }));

    res.json({
      success: true,
      realtime: {
        volume24h: volume24h.toString(),
        transactions24h,
        activeMerchants24h,
        activeCustomers24h,
        hourlyVolume,
        recentTransactions,
        lastUpdated: now.toISOString()
      }
    });

  } catch (error) {
    console.error('Get realtime metrics error:', error);
    res.status(500).json({
      error: 'Failed to get realtime metrics',
      message: 'Failed to retrieve realtime metrics'
    });
  }
});

module.exports = router;
