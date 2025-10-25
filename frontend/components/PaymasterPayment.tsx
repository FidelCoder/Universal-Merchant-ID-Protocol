import { useState, useEffect } from 'react'
import { CustomerPayment } from '../lib/paymaster'
import { getPaymasterConfig } from '../lib/chain-abstraction'
import { CheckCircle, AlertCircle, CreditCard, Zap } from 'lucide-react'

interface PaymasterPaymentProps {
  merchantId: string
  merchantName: string
  onPaymentSuccess: (txHash: string) => void
}

export function PaymasterPayment({ merchantId, merchantName, onPaymentSuccess }: PaymasterPaymentProps) {
  const [address, setAddress] = useState<string | null>(null)
  const [chainId, setChainId] = useState<number>(1)
  const [amount, setAmount] = useState('')
  const [reference, setReference] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [txHash, setTxHash] = useState('')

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

  const handlePayment = async () => {
    if (!address || !chainId) {
      setError('Please connect your wallet')
      return
    }

    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount')
      return
    }

    try {
      setIsProcessing(true)
      setError('')

      // Get paymaster config for current chain
      const paymasterConfig = getPaymasterConfig(chainId)
      if (!paymasterConfig) {
        throw new Error('Paymaster not available on this chain')
      }

      // Create customer payment service
      const customerPayment = new CustomerPayment(chainId, paymasterConfig.address)

      // Make gasless payment
      const txHash = await customerPayment.makeGaslessPayment(
        merchantId,
        amount,
        reference
      )

      setTxHash(txHash)
      setSuccess(true)
      onPaymentSuccess(txHash)

    } catch (error: any) {
      console.error('Payment failed:', error)
      setError(error.message || 'Payment failed. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  if (success) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Payment Successful!</h2>
        <p className="text-gray-600 mb-6">
          Your gasless payment of ${amount} has been sent to {merchantName}
        </p>
        {txHash && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-semibold text-green-800 mb-2">Transaction Details</h3>
            <p className="text-sm text-green-700 mb-2">
              <strong>Transaction Hash:</strong>
            </p>
            <p className="font-mono text-xs text-green-600 break-all bg-green-100 p-2 rounded">
              {txHash}
            </p>
            <p className="text-xs text-green-600 mt-2">
              ✅ Gasless transaction - No gas fees paid by you!
            </p>
          </div>
        )}
        <button
          onClick={() => {
            setSuccess(false)
            setAmount('')
            setReference('')
            setTxHash('')
          }}
          className="btn-primary w-full"
        >
          Make Another Payment
        </button>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-8">
      <div className="flex items-center gap-3 mb-6">
        <Zap className="w-8 h-8 text-yellow-500" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gasless Payment</h2>
          <p className="text-gray-600">Pay with zero gas fees using our paymaster</p>
        </div>
      </div>

      <div className="space-y-6">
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

        <div>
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

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-yellow-600" />
            <h3 className="text-sm font-semibold text-yellow-800">Gasless Payment</h3>
          </div>
          <p className="text-sm text-yellow-700">
            This payment will be processed with zero gas fees. The business has pre-funded the paymaster to cover transaction costs.
          </p>
        </div>

        <button
          onClick={handlePayment}
          className="btn-primary w-full flex items-center justify-center gap-2"
          disabled={isProcessing || !address}
        >
          {isProcessing ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Processing Gasless Payment...
            </>
          ) : (
            <>
              <CreditCard className="w-5 h-5" />
              Pay with Zero Gas Fees
            </>
          )}
        </button>

        {!address && (
          <p className="text-center text-gray-500 text-sm">
            Please connect your wallet to make a payment
          </p>
        )}
      </div>
    </div>
  )
}
