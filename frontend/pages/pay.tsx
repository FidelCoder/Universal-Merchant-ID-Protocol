import { useState, useEffect } from 'react'
import { useAccount, useContract, useProvider } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { 
  QrCode, 
  Copy, 
  ExternalLink, 
  Wallet, 
  CheckCircle,
  AlertCircle,
  ArrowRight,
  CreditCard
} from 'lucide-react'

// Contract addresses (replace with actual deployed addresses)
const MERCHANT_REGISTRY_ADDRESS = "0x..." // Replace with actual address
const UMID_ROUTER_ADDRESS = "0x..." // Replace with actual address

// ABI snippets
const MERCHANT_REGISTRY_ABI = [
  "function getMerchantInfo(string memory merchantID) public view returns (tuple(address walletAddress, string businessName, string category, string website, bool verified, uint256 registeredAt, uint256 lastUpdated, bool active))",
  "function isMerchantActive(string memory merchantID) public view returns (bool)"
]

const UMID_ROUTER_ABI = [
  "function payMerchant(string memory merchantID, string memory reference) public payable",
  "function getPaymentQuote(uint256 amount) public view returns (uint256 netAmount, uint256 feeAmount)"
]

export default function PayPage() {
  const { address, isConnected } = useAccount()
  const router = useRouter()
  const { merchantID, amount, reference } = router.query
  
  const [merchantInfo, setMerchantInfo] = useState(null)
  const [paymentAmount, setPaymentAmount] = useState(amount || "")
  const [paymentReference, setPaymentReference] = useState(reference || "")
  const [isLoading, setIsLoading] = useState(false)
  const [isPaying, setIsPaying] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState(false)
  const [error, setError] = useState("")

  // Contract instances
  const registryContract = useContract({
    address: MERCHANT_REGISTRY_ADDRESS,
    abi: MERCHANT_REGISTRY_ABI,
  })

  const routerContract = useContract({
    address: UMID_ROUTER_ADDRESS,
    abi: UMID_ROUTER_ABI,
  })

  // Load merchant info
  useEffect(() => {
    if (merchantID && registryContract) {
      loadMerchantInfo()
    }
  }, [merchantID, registryContract])

  const loadMerchantInfo = async () => {
    try {
      setIsLoading(true)
      // In a real implementation, you'd call the contract
      // const info = await registryContract.getMerchantInfo(merchantID)
      
      // Mock data for demo
      const mockInfo = {
        businessName: "Demo Store",
        category: "Retail",
        website: "https://demostore.com",
        verified: true,
        active: true
      }
      
      setMerchantInfo(mockInfo)
    } catch (error) {
      console.error("Error loading merchant info:", error)
      setError("Merchant not found")
    } finally {
      setIsLoading(false)
    }
  }

  const handlePayment = async () => {
    if (!isConnected || !address) {
      setError("Please connect your wallet")
      return
    }

    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      setError("Please enter a valid amount")
      return
    }

    try {
      setIsPaying(true)
      setError("")
      
      // In a real implementation, you'd call the contract
      // const amountWei = ethers.parseEther(paymentAmount)
      // await routerContract.payMerchant(merchantID, paymentReference, {
      //   value: amountWei
      // })
      
      // Simulate payment
      await new Promise(resolve => setTimeout(resolve, 3000))
      
      setPaymentSuccess(true)
    } catch (error) {
      console.error("Payment failed:", error)
      setError("Payment failed. Please try again.")
    } finally {
      setIsPaying(false)
    }
  }

  const generatePaymentLink = () => {
    const baseUrl = window.location.origin
    const params = new URLSearchParams({
      merchantID: merchantID as string,
      amount: paymentAmount,
      reference: paymentReference
    })
    return `${baseUrl}/pay?${params.toString()}`
  }

  if (paymentSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-white rounded-xl shadow-sm p-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Payment Successful!</h1>
            <p className="text-gray-600 mb-6">
              Your payment of ${paymentAmount} has been sent to {merchantInfo?.businessName}
            </p>
            <div className="space-y-4">
              <button
                onClick={() => window.location.href = '/'}
                className="btn-primary w-full"
              >
                Back to Home
              </button>
              <button
                onClick={() => {
                  setPaymentSuccess(false)
                  setPaymentAmount("")
                  setPaymentReference("")
                }}
                className="btn-secondary w-full"
              >
                Make Another Payment
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>Pay with UMID - {merchantInfo?.businessName || 'Merchant'}</title>
        <meta name="description" content="Secure payment with UMID Protocol" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-indigo-600">UMID</h1>
                <span className="ml-4 text-sm text-gray-500">Payment</span>
              </div>
              <ConnectButton />
            </div>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading merchant information...</p>
            </div>
          ) : error ? (
            <div className="bg-white rounded-xl shadow-sm p-8 text-center">
              <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
              <p className="text-gray-600 mb-6">{error}</p>
              <button
                onClick={() => window.location.href = '/'}
                className="btn-primary"
              >
                Back to Home
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Merchant Info */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Payment to</h2>
                  {merchantInfo?.verified && (
                    <div className="flex items-center text-green-600">
                      <CheckCircle className="w-5 h-5 mr-2" />
                      <span className="text-sm font-medium">Verified</span>
                    </div>
                  )}
                </div>
                
                <div className="space-y-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{merchantInfo?.businessName}</h3>
                    <p className="text-gray-600">{merchantInfo?.category}</p>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-500">
                    <span className="font-mono bg-gray-100 px-2 py-1 rounded">{merchantID}</span>
                  </div>
                  
                  {merchantInfo?.website && (
                    <a 
                      href={merchantInfo.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center text-indigo-600 hover:text-indigo-700"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      {merchantInfo.website}
                    </a>
                  )}
                </div>
              </div>

              {/* Payment Form */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Payment Details</h3>
                
                <div className="space-y-6">
                  <div>
                    <label className="label">Amount *</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                      <input
                        type="number"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        className="input pl-8"
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="label">Reference (Optional)</label>
                    <input
                      type="text"
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      className="input"
                      placeholder="Invoice #123, Order #456, etc."
                    />
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <div className="flex items-center">
                        <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                        <span className="text-red-700">{error}</span>
                      </div>
                    </div>
                  )}

                  {!isConnected ? (
                    <div className="text-center py-6">
                      <Wallet className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">Connect your wallet to make a payment</p>
                      <ConnectButton />
                    </div>
                  ) : (
                    <button
                      onClick={handlePayment}
                      disabled={isPaying || !paymentAmount || parseFloat(paymentAmount) <= 0}
                      className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isPaying ? (
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                          Processing Payment...
                        </div>
                      ) : (
                        <div className="flex items-center justify-center">
                          <CreditCard className="w-5 h-5 mr-2" />
                          Pay ${paymentAmount || '0.00'}
                        </div>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Payment Link */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Share Payment Link</h3>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={generatePaymentLink()}
                    readOnly
                    className="input flex-1"
                  />
                  <button
                    onClick={() => copyToClipboard(generatePaymentLink())}
                    className="btn-secondary"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Share this link with customers for easy payments
                </p>
              </div>

              {/* How It Works */}
              <div className="bg-indigo-50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-indigo-900 mb-4">How UMID Works</h3>
                <div className="space-y-3 text-sm text-indigo-800">
                  <div className="flex items-start">
                    <span className="bg-indigo-200 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold mr-3 mt-0.5">1</span>
                    <span>You enter the merchant ID and amount</span>
                  </div>
                  <div className="flex items-start">
                    <span className="bg-indigo-200 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold mr-3 mt-0.5">2</span>
                    <span>Connect your existing wallet (MetaMask, Coinbase, etc.)</span>
                  </div>
                  <div className="flex items-start">
                    <span className="bg-indigo-200 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold mr-3 mt-0.5">3</span>
                    <span>Payment automatically routes to the merchant's wallet</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
