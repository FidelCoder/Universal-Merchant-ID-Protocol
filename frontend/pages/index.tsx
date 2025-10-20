import { useState, useEffect } from 'react'
import { ChainAbstractionButton } from '../components/ChainAbstractionButton'
import { BusinessOnboardingComponent } from '../components/BusinessOnboarding'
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
  Building,
  Users,
  Zap,
  Shield,
  Globe,
  Smartphone
} from 'lucide-react'
import QRCode from 'qrcode.react'

export default function Home() {
  const [merchantID, setMerchantID] = useState("")
  const [amount, setAmount] = useState("")
  const [reference, setReference] = useState("")
  const [showQR, setShowQR] = useState(false)
  const [showBusinessOnboarding, setShowBusinessOnboarding] = useState(false)
  const router = useRouter()

  const handlePayment = () => {
    if (!merchantID || !amount) {
      alert("Please enter both Merchant ID and Amount")
      return
    }

    const params = new URLSearchParams({
      merchantID,
      amount,
      reference
    })
    router.push(`/pay?${params.toString()}`)
  }

  const generatePaymentLink = () => {
    if (typeof window === 'undefined') {
      return 'http://localhost:3002/pay' // Fallback for SSR
    }
    const baseUrl = window.location.origin
    const params = new URLSearchParams({
      merchantID,
      amount,
      reference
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
        <title>UMID Protocol - Universal Merchant ID</title>
        <meta name="description" content="Decentralized merchant identification and payment routing protocol with chain abstractions and paymaster functionality" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-sm shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-indigo-600">UMID</h1>
                <span className="ml-4 text-sm text-gray-500">Universal Merchant ID Protocol</span>
              </div>
              <ChainAbstractionButton />
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-5xl font-bold text-gray-900 mb-6">
              Universal Merchant ID Protocol
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              The first decentralized protocol with chain abstractions and paymaster functionality. 
              Zero gas fees for customers, simplified business onboarding.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => setShowBusinessOnboarding(true)}
                className="btn-primary text-lg px-8 py-4"
              >
                <Building className="w-6 h-6 mr-2" />
                For Merchants
              </button>
              <button
                onClick={() => router.push('/pay')}
                className="btn-secondary text-lg px-8 py-4"
              >
                <CreditCard className="w-6 h-6 mr-2" />
                Make Payment
              </button>
            </div>
          </div>

          {/* Business Onboarding Modal */}
          {showBusinessOnboarding && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Business Registration</h2>
                    <button
                      onClick={() => setShowBusinessOnboarding(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ✕
                    </button>
                  </div>
                  <BusinessOnboardingComponent />
                </div>
              </div>
            </div>
          )}

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="bg-white rounded-xl shadow-sm p-8 text-center">
              <Globe className="w-12 h-12 text-indigo-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Chain Abstractions</h3>
              <p className="text-gray-600">Seamless multi-chain support without complex wallet integrations</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-8 text-center">
              <Zap className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Paymaster Integration</h3>
              <p className="text-gray-600">Zero gas fees for customers, businesses pre-fund the paymaster</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-8 text-center">
              <Shield className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Simplified Onboarding</h3>
              <p className="text-gray-600">No complex wallet setup required for businesses</p>
            </div>
          </div>

          {/* Payment Interface */}
          <div className="bg-white rounded-xl shadow-sm p-8 mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">Make a Payment</h2>
            <div className="max-w-2xl mx-auto">
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="merchantID" className="block text-sm font-medium text-gray-700 mb-2">
                    Merchant ID *
                  </label>
                  <input
                    type="text"
                    name="merchantID"
                    id="merchantID"
                    className="block w-full rounded-md border-0 py-3 px-4 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                    placeholder="M-123456"
                    value={merchantID}
                    onChange={(e) => setMerchantID(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                    Amount *
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <span className="text-gray-500 sm:text-sm">$</span>
                    </div>
                    <input
                      type="number"
                      name="amount"
                      id="amount"
                      className="block w-full rounded-md border-0 py-3 pl-7 pr-12 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      min="0.01"
                      step="0.01"
                      required
                    />
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="text-gray-500 sm:text-sm">USD</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mb-6">
                <label htmlFor="reference" className="block text-sm font-medium text-gray-700 mb-2">
                  Reference (Optional)
                </label>
                <input
                  type="text"
                  name="reference"
                  id="reference"
                  className="block w-full rounded-md border-0 py-3 px-4 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                  placeholder="Invoice #123, Order #456, etc."
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                />
              </div>
              <button
                onClick={handlePayment}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                <CreditCard className="w-5 h-5" />
                Pay Now
              </button>
            </div>
          </div>

          {/* How It Works */}
          <div className="bg-gradient-to-r from-indigo-50 to-cyan-50 rounded-xl p-8 mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">How UMID Works</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl">1</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Business Registers</h3>
                <p className="text-gray-600">Simple onboarding with paymaster funding - no complex wallet setup</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl">2</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Customer Pays</h3>
                <p className="text-gray-600">Zero gas fees for customers - businesses pre-fund the paymaster</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl">3</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Automatic Routing</h3>
                <p className="text-gray-600">Chain abstractions handle multi-chain routing automatically</p>
              </div>
            </div>
          </div>

          {/* Financial Inclusion Section */}
          <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-8 mb-16">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Financial Inclusion for All</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                UMID Protocol breaks down barriers to digital payments, making blockchain technology accessible to everyone, everywhere.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg p-6 text-center shadow-sm">
                <Smartphone className="w-8 h-8 text-green-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">Mobile First</h3>
                <p className="text-sm text-gray-600">Works on any smartphone with internet connection</p>
              </div>
              
              <div className="bg-white rounded-lg p-6 text-center shadow-sm">
                <Globe className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">Global Access</h3>
                <p className="text-sm text-gray-600">Available worldwide, no geographic restrictions</p>
              </div>
              
              <div className="bg-white rounded-lg p-6 text-center shadow-sm">
                <Users className="w-8 h-8 text-purple-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">No Barriers</h3>
                <p className="text-sm text-gray-600">No bank account or credit history required</p>
              </div>
              
              <div className="bg-white rounded-lg p-6 text-center shadow-sm">
                <Zap className="w-8 h-8 text-yellow-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">Instant</h3>
                <p className="text-sm text-gray-600">Real-time payments with immediate settlement</p>
              </div>
            </div>
          </div>

          {/* QR Code Section */}
          {merchantID && amount && (
            <div className="bg-white rounded-xl shadow-sm p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Share Payment Link</h3>
              <div className="flex items-center space-x-2 mb-4">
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
              <button
                onClick={() => setShowQR(!showQR)}
                className="btn-secondary w-full flex items-center justify-center gap-2"
              >
                <QrCode className="w-5 h-5" /> {showQR ? "Hide QR Code" : "Show QR Code"}
              </button>
              {showQR && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg flex justify-center">
                  <QRCode value={generatePaymentLink()} size={256} level="H" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}