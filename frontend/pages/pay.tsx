import { useState, useEffect } from 'react'
import { ChainAbstractionButton } from '../components/ChainAbstractionButton'
import { PaymasterPayment } from '../components/PaymasterPayment'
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
  CreditCard,
  Zap
} from 'lucide-react'

export default function PayPage() {
  const router = useRouter()
  const { merchantID, amount, reference } = router.query

  // Fallback merchant ID for testing if none provided in URL
  const effectiveMerchantID = merchantID || "M-725890"

  const [merchantInfo, setMerchantInfo] = useState(null)
  const [paymentAmount, setPaymentAmount] = useState(amount || "")
  const [paymentReference, setPaymentReference] = useState(reference || "")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  // Load merchant info
  useEffect(() => {
    console.log("Router query:", router.query)
    console.log("Merchant ID:", merchantID)
    console.log("Effective Merchant ID:", effectiveMerchantID)
    if (effectiveMerchantID) {
      loadMerchantInfo()
    }
  }, [effectiveMerchantID, router.query])

  const loadMerchantInfo = async () => {
    setIsLoading(true)
    setError("")
    try {
      // Mock data for demo - in production, this would call the contract
      const mockInfo = {
        walletAddress: "0x" + Math.random().toString(16).substr(2, 40),
        businessName: "Demo Store",
        category: "Retail",
        website: "https://demostore.com",
        verified: true,
        registeredAt: Date.now(),
        active: true
      }

      setMerchantInfo(mockInfo)
    } catch (err) {
      console.error("Failed to load merchant info:", err)
      setError("Failed to load merchant information. Please check the Merchant ID.")
    } finally {
      setIsLoading(false)
    }
  }

  const handlePaymentSuccess = (txHash: string) => {
    console.log("Payment successful with transaction hash:", txHash)
    // You could redirect to a success page or show a success modal
  }

  const generatePaymentLink = () => {
    if (typeof window === 'undefined') {
      return 'http://localhost:3002/pay' // Fallback for SSR
    }
    const baseUrl = window.location.origin
    const params = new URLSearchParams({
      merchantID: effectiveMerchantID as string,
      amount: paymentAmount,
      reference: paymentReference
    })
    return `${baseUrl}/pay?${params.toString()}`
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      // You could add a toast notification here
    } catch (err) {
      console.error('Failed to copy text: ', err)
    }
  }

  return (
    <>
      <Head>
        <title>Pay with UMID - {merchantInfo?.businessName || 'Merchant'}</title>
        <meta name="description" content="Secure payment with UMID Protocol - Zero gas fees" />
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
              <ChainAbstractionButton />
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
                className="btn-primary w-full"
              >
                Back to Home
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Merchant Info */}
              <div className="bg-white rounded-xl shadow-sm p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Payment to</h2>
                  {merchantInfo && (
                    <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                      {effectiveMerchantID}
                    </span>
                  )}
                </div>

                {merchantInfo ? (
                  <div className="mb-8">
                    <p className="text-3xl font-extrabold text-gray-900 mb-2">{merchantInfo.businessName}</p>
                    <p className="text-gray-600 mb-1">{merchantInfo.category}</p>
                    <a
                      href={merchantInfo.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:text-indigo-800 text-sm flex items-center gap-1"
                    >
                      {merchantInfo.website} <ExternalLink className="w-4 h-4" />
                    </a>
                    <p className="text-gray-500 text-sm mt-2">
                      Wallet: {merchantInfo.walletAddress.slice(0, 6)}...{merchantInfo.walletAddress.slice(-4)}
                    </p>
                  </div>
                ) : (
                  <div className="mb-8 text-center text-gray-500">
                    <p>No merchant found for ID: {effectiveMerchantID}</p>
                    <p>Please ensure the Merchant ID is correct.</p>
                  </div>
                )}
              </div>

              {/* Paymaster Payment Component */}
              {merchantInfo && (
                <PaymasterPayment
                  merchantId={effectiveMerchantID as string}
                  merchantName={merchantInfo.businessName}
                  onPaymentSuccess={handlePaymentSuccess}
                />
              )}

              {/* Share Payment Link */}
              {effectiveMerchantID && paymentAmount && (
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Share Payment Link</h3>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      readOnly
                      value={generatePaymentLink()}
                      className="flex-grow rounded-md border-0 py-2 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 text-sm"
                    />
                    <button
                      onClick={() => copyToClipboard(generatePaymentLink())}
                      className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                      <Copy className="h-4 w-4 mr-1" /> Copy
                    </button>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Share this link with customers for easy payments</p>
                </div>
              )}

              {/* How It Works */}
              <div className="bg-gradient-to-r from-indigo-50 to-cyan-50 rounded-xl p-8">
                <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">How UMID Works</h3>
                <div className="grid md:grid-cols-3 gap-8">
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-4 font-bold text-lg">1</div>
                    <p className="text-gray-700">You enter the merchant ID and amount</p>
                  </div>
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-4 font-bold text-lg">2</div>
                    <p className="text-gray-700">Connect your existing wallet (MetaMask, Coinbase, etc.)</p>
                  </div>
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-4 font-bold text-lg">3</div>
                    <p className="text-gray-700">Payment automatically routes with zero gas fees</p>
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