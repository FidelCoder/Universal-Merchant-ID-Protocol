import { useState, useEffect } from 'react'
import { BusinessOnboarding } from '../lib/paymaster'
import { getPaymasterConfig } from '../lib/chain-abstraction'
import { CheckCircle, AlertCircle, Building, Zap, Wallet } from 'lucide-react'

export function BusinessOnboardingComponent() {
  const [address, setAddress] = useState<string | null>(null)
  const [chainId, setChainId] = useState<number>(1)
  const [businessData, setBusinessData] = useState({
    name: '',
    category: '',
    website: '',
    email: ''
  })
  const [isRegistering, setIsRegistering] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [merchantId, setMerchantId] = useState('')
  const [walletAddress, setWalletAddress] = useState('')

  useEffect(() => {
    // Check wallet connection
    if (window.ethereum) {
      window.ethereum.request({ method: 'eth_accounts' })
        .then((accounts: string[]) => {
          if (accounts.length > 0) {
            setAddress(accounts[0])
          }
        })
        .catch(console.error)

      window.ethereum.request({ method: 'eth_chainId' })
        .then((chainId: string) => {
          setChainId(parseInt(chainId, 16))
        })
        .catch(console.error)
    }
  }, [])

  const handleRegister = async () => {
    if (!address || !chainId) {
      setError('Please connect your wallet')
      return
    }

    if (!businessData.name || !businessData.category) {
      setError('Please fill in all required fields')
      return
    }

    try {
      setIsRegistering(true)
      setError('')

      // Get paymaster config for current chain
      const paymasterConfig = getPaymasterConfig(chainId)
      if (!paymasterConfig) {
        throw new Error('Paymaster not available on this chain')
      }

      // Create business onboarding service
      const businessOnboarding = new BusinessOnboarding(chainId, paymasterConfig.address)

      // Register business with simplified flow
      const result = await businessOnboarding.registerBusiness(businessData)

      setMerchantId(result.merchantId)
      setWalletAddress(result.walletAddress)
      setSuccess(true)

    } catch (error: any) {
      console.error('Registration failed:', error)
      setError(error.message || 'Registration failed. Please try again.')
    } finally {
      setIsRegistering(false)
    }
  }

  if (success) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Business Registered!</h2>
        <p className="text-gray-600 mb-6">
          Your business has been successfully registered with UMID Protocol
        </p>
        
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6 text-left">
          <h3 className="text-lg font-semibold text-green-800 mb-4">Your Business Details</h3>
          <div className="space-y-2">
            <p className="text-sm text-green-700">
              <strong>Merchant ID:</strong> {merchantId}
            </p>
            <p className="text-sm text-green-700">
              <strong>Business Name:</strong> {businessData.name}
            </p>
            <p className="text-sm text-green-700">
              <strong>Category:</strong> {businessData.category}
            </p>
            <p className="text-sm text-green-700">
              <strong>Smart Wallet:</strong> {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
            </p>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-yellow-600" />
            <h3 className="text-sm font-semibold text-yellow-800">Paymaster Enabled</h3>
          </div>
          <p className="text-sm text-yellow-700">
            Your business can now accept gasless payments. Customers pay zero gas fees!
          </p>
        </div>

        <button
          onClick={() => window.location.href = '/merchant/dashboard'}
          className="btn-primary w-full"
        >
          Go to Dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-8">
      <div className="flex items-center gap-3 mb-6">
        <Building className="w-8 h-8 text-indigo-500" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Business Registration</h2>
          <p className="text-gray-600">Simple onboarding with paymaster integration</p>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
            Business Name *
          </label>
          <input
            type="text"
            name="name"
            id="name"
            className="block w-full rounded-md border-0 py-3 px-4 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
            placeholder="Your Business Name"
            value={businessData.name}
            onChange={(e) => setBusinessData({...businessData, name: e.target.value})}
            required
          />
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
            Business Category *
          </label>
          <select
            name="category"
            id="category"
            className="block w-full rounded-md border-0 py-3 px-4 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
            value={businessData.category}
            onChange={(e) => setBusinessData({...businessData, category: e.target.value})}
            required
          >
            <option value="">Select Category</option>
            <option value="Retail">Retail</option>
            <option value="Food & Beverage">Food & Beverage</option>
            <option value="Services">Services</option>
            <option value="Healthcare">Healthcare</option>
            <option value="Education">Education</option>
            <option value="Technology">Technology</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label htmlFor="website" className="block text-sm font-medium text-gray-700 mb-2">
            Website (Optional)
          </label>
          <input
            type="url"
            name="website"
            id="website"
            className="block w-full rounded-md border-0 py-3 px-4 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
            placeholder="https://yourwebsite.com"
            value={businessData.website}
            onChange={(e) => setBusinessData({...businessData, website: e.target.value})}
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email (Optional)
          </label>
          <input
            type="email"
            name="email"
            id="email"
            className="block w-full rounded-md border-0 py-3 px-4 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
            placeholder="contact@yourbusiness.com"
            value={businessData.email}
            onChange={(e) => setBusinessData({...businessData, email: e.target.value})}
          />
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertCircle className="h-5 w-5 text-red-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-semibold text-blue-800">Simplified Setup</h3>
          </div>
          <p className="text-sm text-blue-700">
            No complex wallet setup required. We'll create a smart wallet for your business and enable paymaster functionality for gasless customer payments.
          </p>
        </div>

        <button
          onClick={handleRegister}
          className="btn-primary w-full flex items-center justify-center gap-2"
          disabled={isRegistering || !address}
        >
          {isRegistering ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Registering Business...
            </>
          ) : (
            <>
              <Building className="w-5 h-5" />
              Register Business
            </>
          )}
        </button>

        {!address && (
          <p className="text-center text-gray-500 text-sm">
            Please connect your wallet to register your business
          </p>
        )}
      </div>
    </div>
  )
}
