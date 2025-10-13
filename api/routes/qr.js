const express = require('express');
const Joi = require('joi');
const QRCode = require('qrcode');
const router = express.Router();

// Validation schemas
const generateQRSchema = Joi.object({
  merchantID: Joi.string().pattern(/^M-\d{6}$/).required(),
  amount: Joi.number().positive().optional(),
  reference: Joi.string().max(100).optional(),
  chain: Joi.string().valid('base', 'polygon', 'stellar', 'ethereum').default('base'),
  format: Joi.string().valid('json', 'eip681', 'sep7', 'url').default('json')
});

const generatePaymentLinkSchema = Joi.object({
  merchantID: Joi.string().pattern(/^M-\d{6}$/).required(),
  amount: Joi.number().positive().optional(),
  reference: Joi.string().max(100).optional(),
  chain: Joi.string().valid('base', 'polygon', 'stellar', 'ethereum').default('base')
});

/**
 * Generate QR code for payment
 */
router.post('/generate', async (req, res) => {
  try {
    const { error, value } = generateQRSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details[0].message
      });
    }

    const { merchantID, amount, reference, chain, format } = value;

    let qrData;
    let qrType;

    switch (format) {
      case 'eip681':
        // EIP-681 format for Ethereum-based chains
        qrData = generateEIP681Payment(merchantID, amount, reference, chain);
        qrType = 'EIP-681';
        break;
      
      case 'sep7':
        // SEP-0007 format for Stellar
        qrData = generateSEP7Payment(merchantID, amount, reference);
        qrType = 'SEP-0007';
        break;
      
      case 'url':
        // Simple URL format
        qrData = generatePaymentURL(merchantID, amount, reference, chain);
        qrType = 'URL';
        break;
      
      default:
        // JSON format (default)
        qrData = generateJSONPayment(merchantID, amount, reference, chain);
        qrType = 'JSON';
    }

    // Generate QR code as data URL
    const qrCodeDataURL = await QRCode.toDataURL(qrData, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    res.json({
      success: true,
      qrCode: {
        data: qrData,
        dataURL: qrCodeDataURL,
        type: qrType,
        format,
        merchantID,
        amount: amount?.toString(),
        reference,
        chain
      }
    });

  } catch (error) {
    console.error('Generate QR error:', error);
    res.status(500).json({
      error: 'QR generation failed',
      message: 'Failed to generate QR code'
    });
  }
});

/**
 * Generate payment link
 */
router.post('/link', async (req, res) => {
  try {
    const { error, value } = generatePaymentLinkSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details[0].message
      });
    }

    const { merchantID, amount, reference, chain } = value;

    const paymentURL = generatePaymentURL(merchantID, amount, reference, chain);
    const shortURL = await generateShortURL(paymentURL);

    res.json({
      success: true,
      link: {
        url: paymentURL,
        shortURL,
        merchantID,
        amount: amount?.toString(),
        reference,
        chain
      }
    });

  } catch (error) {
    console.error('Generate link error:', error);
    res.status(500).json({
      error: 'Link generation failed',
      message: 'Failed to generate payment link'
    });
  }
});

/**
 * Validate QR code data
 */
router.post('/validate', async (req, res) => {
  try {
    const { qrData } = req.body;

    if (!qrData) {
      return res.status(400).json({
        error: 'QR data required',
        message: 'QR code data is required for validation'
      });
    }

    let parsedData;
    let isValid = false;
    let error = null;

    try {
      // Try to parse as JSON first
      parsedData = JSON.parse(qrData);
      isValid = validateJSONPayment(parsedData);
    } catch (jsonError) {
      try {
        // Try to parse as EIP-681
        parsedData = parseEIP681Payment(qrData);
        isValid = validateEIP681Payment(parsedData);
      } catch (eipError) {
        try {
          // Try to parse as SEP-0007
          parsedData = parseSEP7Payment(qrData);
          isValid = validateSEP7Payment(parsedData);
        } catch (sepError) {
          // Try to parse as URL
          parsedData = parseURLPayment(qrData);
          isValid = validateURLPayment(parsedData);
        }
      }
    }

    if (!isValid) {
      error = 'Invalid QR code format or data';
    }

    res.json({
      success: isValid,
      valid: isValid,
      data: parsedData,
      error
    });

  } catch (error) {
    console.error('Validate QR error:', error);
    res.status(500).json({
      error: 'QR validation failed',
      message: 'Failed to validate QR code'
    });
  }
});

// Helper functions

function generateJSONPayment(merchantID, amount, reference, chain) {
  return JSON.stringify({
    protocol: 'UMID',
    version: '1.0',
    merchantID,
    amount: amount?.toString(),
    reference,
    chain,
    timestamp: new Date().toISOString()
  });
}

function generateEIP681Payment(merchantID, amount, reference, chain) {
  const routerAddress = getRouterAddress(chain);
  const chainId = getChainId(chain);
  
  let url = `ethereum:${routerAddress}@${chainId}/payMerchant?`;
  url += `merchantID=${encodeURIComponent(merchantID)}`;
  
  if (amount) {
    url += `&value=${ethers.parseEther(amount.toString()).toString()}`;
  }
  
  if (reference) {
    url += `&reference=${encodeURIComponent(reference)}`;
  }
  
  return url;
}

function generateSEP7Payment(merchantID, amount, reference) {
  const routerAddress = getRouterAddress('stellar');
  const memo = `UMID:${merchantID}:${reference || ''}`;
  
  return `web+stellar:pay?destination=${routerAddress}&amount=${amount || '0'}&memo=${encodeURIComponent(memo)}&network=testnet`;
}

function generatePaymentURL(merchantID, amount, reference, chain) {
  const baseURL = process.env.FRONTEND_URL || 'http://localhost:3000';
  const params = new URLSearchParams({
    merchantID,
    chain
  });
  
  if (amount) params.append('amount', amount.toString());
  if (reference) params.append('reference', reference);
  
  return `${baseURL}/pay?${params.toString()}`;
}

async function generateShortURL(longURL) {
  // In production, you would use a URL shortening service
  // For now, we'll just return the long URL
  return longURL;
}

function getRouterAddress(chain) {
  const addresses = {
    base: process.env.BASE_ROUTER_ADDRESS || '0x...',
    polygon: process.env.POLYGON_ROUTER_ADDRESS || '0x...',
    ethereum: process.env.ETHEREUM_ROUTER_ADDRESS || '0x...',
    stellar: process.env.STELLAR_ROUTER_ADDRESS || 'GBXXX...'
  };
  return addresses[chain] || addresses.base;
}

function getChainId(chain) {
  const chainIds = {
    base: 8453,
    polygon: 137,
    ethereum: 1,
    stellar: 0 // Stellar doesn't use chain IDs
  };
  return chainIds[chain] || 8453;
}

// Validation functions

function validateJSONPayment(data) {
  return data.protocol === 'UMID' && 
         data.merchantID && 
         data.merchantID.match(/^M-\d{6}$/);
}

function validateEIP681Payment(data) {
  return data.merchantID && 
         data.merchantID.match(/^M-\d{6}$/) &&
         data.routerAddress;
}

function validateSEP7Payment(data) {
  return data.merchantID && 
         data.merchantID.match(/^M-\d{6}$/) &&
         data.destination;
}

function validateURLPayment(data) {
  return data.merchantID && 
         data.merchantID.match(/^M-\d{6}$/) &&
         data.url;
}

// Parsing functions

function parseEIP681Payment(url) {
  // Parse EIP-681 URL
  const urlObj = new URL(url);
  const params = new URLSearchParams(urlObj.search);
  
  return {
    protocol: 'EIP-681',
    routerAddress: urlObj.pathname.split('/')[0],
    merchantID: params.get('merchantID'),
    amount: params.get('value'),
    reference: params.get('reference'),
    chain: urlObj.hostname
  };
}

function parseSEP7Payment(url) {
  // Parse SEP-0007 URL
  const urlObj = new URL(url);
  const params = new URLSearchParams(urlObj.search);
  
  return {
    protocol: 'SEP-0007',
    destination: params.get('destination'),
    amount: params.get('amount'),
    memo: params.get('memo'),
    network: params.get('network')
  };
}

function parseURLPayment(url) {
  // Parse payment URL
  const urlObj = new URL(url);
  const params = new URLSearchParams(urlObj.search);
  
  return {
    protocol: 'URL',
    url,
    merchantID: params.get('merchantID'),
    amount: params.get('amount'),
    reference: params.get('reference'),
    chain: params.get('chain')
  };
}

module.exports = router;
