import { useState, useEffect } from 'react'
import { useAccount, useContract, useProvider } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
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
  AlertCircle
} from 'lucide-react'
import QRCode from 'qrcode.react'

// Contract addresses (replace with actual deployed addresses)
const MERCHANT_REGISTRY_ADDRESS = "0x..." // Replace with actual address
const UMID_ROUTER_ADDRESS = "0x..." // Replace with actual address

// ABI snippets (you'd import the full ABI in production)
const MERCHANT_REGISTRY_ABI = [
  "function registerMerchant(string memory merchantID, address walletAddress, string memory businessName, string memory category, string memory website) public",
  "function getMerchantInfo(string memory merchantID) public view returns (tuple(address walletAddress, string businessName, string category, string website, bool verified, uint256 registeredAt, uint256 lastUpdated, bool active))",
  "function updateWallet(string memory merchantID, address newWalletAddress) public",
  "function updateMerchantInfo(string memory merchantID, string memory businessName, string memory category, string memory website) public"
]

const UMID_ROUTER_ABI = [
  "function payMerchant(string memory merchantID, string memory reference) public payable",
  "function getPaymentQuote(uint256 amount) public view returns (uint256 netAmount, uint256 feeAmount)"
]

export default function MerchantDashboard() {
  const { address, isConnected } = useAccount()
  const [merchantID, setMerchantID] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [category, setCategory] = useState("")
  const [website, setWebsite] = useState("")
  const [isRegistered, setIsRegistered] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showQR, setShowQR] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState("")
  const [paymentReference, setPaymentReference] = useState("")

  // Contract instances
  const registryContract = useContract({
    address: MERCHANT_REGISTRY_ADDRESS,
    abi: MERCHANT_REGISTRY_ABI,
  })

  const routerContract = useContract({
    address: UMID_ROUTER_ADDRESS,
    abi: UMID_ROUTER_ABI,
  })

  // Check if merchant is registered
  useEffect(() => {
    if (isConnected && address && registryContract) {
      checkMerchantRegistration()
    }
  }, [isConnected, address, registryContract])

  const checkMerchantRegistration = async () => {
    try {
      // In a real implementation, you'd check if the wallet is registered
      // For now, we'll simulate this
      const mockMerchantID = `M-${Math.floor(Math.random() * 1000000)}`
      setMerchantID(mockMerchantID)
      setIsRegistered(true)
    } catch (error) {
      console.error("Error checking registration:", error)
    }
  }

  const registerMerchant = async () => {
    if (!isConnected || !address) return
    
    setIsLoading(true)
    try {
      const generatedMerchantID = `M-${Math.floor(Math.random() * 1000000)}`
      
      // In a real implementation, you'd call the contract
      // await registryContract.registerMerchant(
      //   generatedMerchantID,
      //   address,
      //   businessName,
      //   category,
      //   website
      // )
      
      // Simulate registration
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      setMerchantID(generatedMerchantID)
      setIsRegistered(true)
    } catch (error) {
      console.error("Registration failed:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const generatePaymentQR = () => {
    if (!merchantID) return null
    
    const paymentData = {
      merchantID,
      amount: paymentAmount || "0",
      reference: paymentReference || "",
      chain: "base", // or current chain
      routerAddress: UMID_ROUTER_ADDRESS
    }
    
    return JSON.stringify(paymentData)
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Connect Your Wallet</h1>
          <p className="text-gray-600 mb-8">Connect your wallet to access the merchant dashboard</p>
          <ConnectButton />
        </div>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>Merchant Dashboard - UMID Protocol</title>
        <meta name="description" content="Manage your UMID merchant account" />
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
              <div className="flex items-center space-x-4">
                <ConnectButton />
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {!isRegistered ? (
            /* Registration Form */
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-xl shadow-sm p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Register Your Business</h2>
                <p className="text-gray-600 mb-8">Get your unique Merchant ID and start accepting payments</p>
                
                <div className="space-y-6">
                  <div>
                    <label className="label">Business Name *</label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="input"
                      placeholder="Your Business Name"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="label">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="input"
                    >
                      <option value="">Select Category</option>
                      <option value="Retail">Retail</option>
                      <option value="Food & Beverage">Food & Beverage</option>
                      <option value="Services">Services</option>
                      <option value="Technology">Technology</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Education">Education</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="label">Website</label>
                    <input
                      type="url"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      className="input"
                      placeholder="https://yourwebsite.com"
                    />
                  </div>
                  
                  <button
                    onClick={registerMerchant}
                    disabled={isLoading || !businessName}
                    className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? "Registering..." : "Register Business"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Dashboard */
            <div className="space-y-8">
              {/* Welcome Section */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Welcome, {businessName}!</h2>
                    <p className="text-gray-600">Your Merchant ID: <span className="font-mono font-semibold text-indigo-600">{merchantID}</span></p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm text-green-600">Active</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <QrCode className="w-8 h-8 text-indigo-600 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Generate QR Code</h3>
                  <p className="text-gray-600 mb-4">Create payment QR codes for your customers</p>
                  <button
                    onClick={() => setShowQR(true)}
                    className="btn-primary w-full"
                  >
                    Generate QR
                  </button>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                  <ExternalLink className="w-8 h-8 text-indigo-600 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Payment Links</h3>
                  <p className="text-gray-600 mb-4">Create shareable payment links</p>
                  <button className="btn-secondary w-full">
                    Create Link
                  </button>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                  <Settings className="w-8 h-8 text-indigo-600 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Settings</h3>
                  <p className="text-gray-600 mb-4">Manage your merchant account</p>
                  <button className="btn-secondary w-full">
                    Manage
                  </button>
                </div>
              </div>

              {/* Stats */}
              <div className="grid md:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center">
                    <DollarSign className="w-8 h-8 text-green-500" />
                    <div className="ml-4">
                      <p className="text-sm text-gray-600">Total Revenue</p>
                      <p className="text-2xl font-bold text-gray-900">$0.00</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center">
                    <Activity className="w-8 h-8 text-blue-500" />
                    <div className="ml-4">
                      <p className="text-sm text-gray-600">Transactions</p>
                      <p className="text-2xl font-bold text-gray-900">0</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center">
                    <Users className="w-8 h-8 text-purple-500" />
                    <div className="ml-4">
                      <p className="text-sm text-gray-600">Customers</p>
                      <p className="text-2xl font-bold text-gray-900">0</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center">
                    <TrendingUp className="w-8 h-8 text-orange-500" />
                    <div className="ml-4">
                      <p className="text-sm text-gray-600">Growth</p>
                      <p className="text-2xl font-bold text-gray-900">+0%</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* QR Code Modal */}
              {showQR && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded-xl p-8 max-w-md w-full mx-4">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Payment QR Code</h3>
                    
                    <div className="space-y-4 mb-6">
                      <div>
                        <label className="label">Amount (Optional)</label>
                        <input
                          type="number"
                          value={paymentAmount}
                          onChange={(e) => setPaymentAmount(e.target.value)}
                          className="input"
                          placeholder="0.00"
                        />
                      </div>
                      
                      <div>
                        <label className="label">Reference (Optional)</label>
                        <input
                          type="text"
                          value={paymentReference}
                          onChange={(e) => setPaymentReference(e.target.value)}
                          className="input"
                          placeholder="Invoice #123"
                        />
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="bg-gray-100 p-4 rounded-lg inline-block">
                        <QRCode value={generatePaymentQR() || ""} size={200} />
                      </div>
                    </div>

                    <div className="mt-6 flex space-x-4">
                      <button
                        onClick={() => copyToClipboard(generatePaymentQR() || "")}
                        className="btn-secondary flex-1"
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Data
                      </button>
                      <button
                        onClick={() => setShowQR(false)}
                        className="btn-primary flex-1"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
