import { useState, useEffect } from 'react'
import { ChainAbstractionButton } from '../../components/ChainAbstractionButton'
import Head from 'next/head'
import {
  QrCode,
  Copy,
  ExternalLink,
  Settings,
  Wallet,
  TrendingUp,
  DollarSign,
  Users,
  Activity,
  CheckCircle,
  AlertCircle,
  Zap
} from 'lucide-react'
import QRCode from 'qrcode.react'

export default function MerchantDashboard() {
  const [merchantID, setMerchantID] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [category, setCategory] = useState("")
  const [website, setWebsite] = useState("")
  const [isRegistered, setIsRegistered] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showQR, setShowQR] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState("")
  const [paymentReference, setPaymentReference] = useState("")
  const [paymasterFunded, setPaymasterFunded] = useState(false)

  // Check if merchant is registered
  useEffect(() => {
    checkMerchantRegistration()
  }, [])

  const checkMerchantRegistration = async () => {
    try {
      // In a real implementation, you'd check if the wallet is registered
      // For now, we'll simulate this
      const mockMerchantID = `M-${Math.floor(Math.random() * 1000000)}`
      setMerchantID(mockMerchantID)
      setBusinessName("Demo Business")
      setCategory("Retail")
      setWebsite("https://demobusiness.com")
      setIsRegistered(true)
      setPaymasterFunded(true) // Simulate paymaster funding
    } catch (error) {
      console.error("Error checking registration:", error)
    }
  }

  const registerMerchant = async () => {
    setIsLoading(true)
    try {
      // Simulate registration
      await new Promise(resolve => setTimeout(resolve, 2000))
      const mockMerchantID = `M-${Math.floor(Math.random() * 1000000)}`
      setMerchantID(mockMerchantID)
      setBusinessName("New Business")
      setCategory("Services")
      setWebsite("https://newbusiness.com")
      setIsRegistered(true)
      setPaymasterFunded(true)
    } catch (error) {
      console.error("Error registering merchant:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const updateWalletAddress = async () => {
    setIsLoading(true)
    try {
      // Simulate wallet update
      await new Promise(resolve => setTimeout(resolve, 1000))
      console.log("Wallet address updated")
    } catch (error) {
      console.error("Error updating wallet:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const updateMerchantDetails = async () => {
    setIsLoading(true)
    try {
      // Simulate merchant details update
      await new Promise(resolve => setTimeout(resolve, 1000))
      console.log("Merchant details updated")
    } catch (error) {
      console.error("Error updating merchant details:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const fundPaymaster = async () => {
    setIsLoading(true)
    try {
      // Simulate paymaster funding
      await new Promise(resolve => setTimeout(resolve, 2000))
      setPaymasterFunded(true)
      console.log("Paymaster funded successfully")
    } catch (error) {
      console.error("Error funding paymaster:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const generatePaymentLink = () => {
    if (typeof window === 'undefined') {
      return 'http://localhost:3002/pay' // Fallback for SSR
    }
    const baseUrl = window.location.origin
    const params = new URLSearchParams({
      merchantID: merchantID,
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
        <title>Merchant Dashboard - UMID Protocol</title>
        <meta name="description" content="Manage your UMID merchant profile with paymaster functionality" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-indigo-600">UMID</h1>
                <span className="ml-4 text-sm text-gray-500">Merchant Dashboard</span>
              </div>
              <ChainAbstractionButton />
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading merchant data...</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Your Merchant Dashboard</h2>

              {!isRegistered ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-6" />
                  <p className="text-xl text-gray-600 mb-4">You are not yet registered as a merchant.</p>
                  <button
                    onClick={registerMerchant}
                    className="btn-primary"
                    disabled={isLoading}
                  >
                    {isLoading ? "Registering..." : "Register as Merchant"}
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    {/* Merchant Info Card */}
                    <div className="bg-indigo-50 rounded-lg p-6 shadow-inner">
                      <h3 className="text-xl font-bold text-indigo-800 mb-4 flex items-center gap-2">
                        <Settings className="w-6 h-6" /> Merchant Details
                      </h3>
                      <p className="text-indigo-700 mb-2">
                        <strong>Merchant ID:</strong> {merchantID}
                      </p>
                      <p className="text-indigo-700 mb-2">
                        <strong>Business Name:</strong> {businessName || "N/A"}
                      </p>
                      <p className="text-indigo-700 mb-2">
                        <strong>Category:</strong> {category || "N/A"}
                      </p>
                      <p className="text-indigo-700 mb-2">
                        <strong>Website:</strong>{" "}
                        {website ? (
                          <a
                            href={website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline hover:text-indigo-900 flex items-center gap-1"
                          >
                            {website} <ExternalLink className="w-4 h-4" />
                          </a>
                        ) : (
                          "N/A"
                        )}
                      </p>
                    </div>

                    {/* Paymaster Status */}
                    <div className="bg-green-50 rounded-lg p-6 shadow-inner">
                      <h3 className="text-xl font-bold text-green-800 mb-4 flex items-center gap-2">
                        <Zap className="w-6 h-6" /> Paymaster Status
                      </h3>
                      {paymasterFunded ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-green-700">
                            <CheckCircle className="w-5 h-5" />
                            <span className="font-semibold">Paymaster Funded</span>
                          </div>
                          <p className="text-sm text-green-600">
                            Your customers can make gasless payments with zero fees!
                          </p>
                          <div className="mt-4">
                            <button
                              onClick={fundPaymaster}
                              className="btn-outline text-sm"
                              disabled={isLoading}
                            >
                              {isLoading ? "Funding..." : "Add More Funds"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-yellow-700">
                            <AlertCircle className="w-5 h-5" />
                            <span className="font-semibold">Paymaster Not Funded</span>
                          </div>
                          <p className="text-sm text-yellow-600">
                            Fund your paymaster to enable gasless payments for customers.
                          </p>
                          <div className="mt-4">
                            <button
                              onClick={fundPaymaster}
                              className="btn-primary text-sm"
                              disabled={isLoading}
                            >
                              {isLoading ? "Funding..." : "Fund Paymaster"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Payment Link & QR Code */}
                  <div className="bg-blue-50 rounded-lg p-6 shadow-inner mb-8">
                    <h3 className="text-xl font-bold text-blue-800 mb-4 flex items-center gap-2">
                      <QrCode className="w-6 h-6" /> Receive Payments
                    </h3>
                    <div className="mb-4">
                      <label htmlFor="paymentAmount" className="block text-sm font-medium text-blue-700 mb-2">
                        Default Payment Amount (Optional)
                      </label>
                      <input
                        type="number"
                        id="paymentAmount"
                        className="block w-full rounded-md border-blue-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                        placeholder="0.00"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="mb-4">
                      <label htmlFor="paymentReference" className="block text-sm font-medium text-blue-700 mb-2">
                        Default Payment Reference (Optional)
                      </label>
                      <input
                        type="text"
                        id="paymentReference"
                        className="block w-full rounded-md border-blue-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                        placeholder="e.g., Invoice #123"
                        value={paymentReference}
                        onChange={(e) => setPaymentReference(e.target.value)}
                      />
                    </div>
                    <div className="flex items-center space-x-2 mb-4">
                      <input
                        type="text"
                        readOnly
                        value={generatePaymentLink()}
                        className="flex-grow rounded-md border-0 py-2 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 text-sm"
                      />
                      <button
                        onClick={() => copyToClipboard(generatePaymentLink())}
                        className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                      >
                        <Copy className="h-4 w-4 mr-1" /> Copy Link
                      </button>
                    </div>
                    <button
                      onClick={() => setShowQR(!showQR)}
                      className="btn-secondary w-full flex items-center justify-center gap-2"
                    >
                      <QrCode className="w-5 h-5" /> {showQR ? "Hide QR Code" : "Show QR Code"}
                    </button>
                    {showQR && (
                      <div className="mt-4 p-4 bg-white rounded-lg flex justify-center">
                        <QRCode value={generatePaymentLink()} size={256} level="H" />
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-8 border-t border-gray-200 pt-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Manage Your Profile</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <button
                        onClick={updateMerchantDetails}
                        className="btn-outline flex items-center justify-center gap-2"
                      >
                        <Settings className="w-5 h-5" /> Update Merchant Info
                      </button>
                      <button
                        onClick={updateWalletAddress}
                        className="btn-outline flex items-center justify-center gap-2"
                      >
                        <Wallet className="w-5 h-5" /> Change Wallet Address
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}