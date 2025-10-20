import { useState, useEffect } from 'react'
import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { injected, metaMask, coinbaseWallet } from 'wagmi/connectors'

export function ChainAbstractionButton() {
  const { address, isConnected } = useAccount()
  const { connect, connectors, isPending } = useConnect()
  const { disconnect } = useDisconnect()
  const [isConnecting, setIsConnecting] = useState(false)

  const handleConnect = async (connector: any) => {
    setIsConnecting(true)
    try {
      await connect({ connector })
    } catch (error) {
      console.error('Connection failed:', error)
    } finally {
      setIsConnecting(false)
    }
  }

  const handleDisconnect = () => {
    disconnect()
  }

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-4">
        <div className="text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-lg">
          {address.slice(0, 6)}...{address.slice(-4)}
        </div>
        <button
          onClick={handleDisconnect}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
        >
          Disconnect
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Connect Your Wallet</h3>
      <div className="grid grid-cols-1 gap-3">
        {connectors.map((connector) => (
          <button
            key={connector.id}
            onClick={() => handleConnect(connector)}
            disabled={isConnecting || isPending}
            className="flex items-center justify-center gap-3 px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {connector.id === 'injected' && (
              <>
                <div className="w-6 h-6 bg-orange-500 rounded-full"></div>
                <span>Browser Wallet</span>
              </>
            )}
            {connector.id === 'metaMask' && (
              <>
                <div className="w-6 h-6 bg-orange-500 rounded-full"></div>
                <span>MetaMask</span>
              </>
            )}
            {connector.id === 'coinbaseWallet' && (
              <>
                <div className="w-6 h-6 bg-blue-500 rounded-full"></div>
                <span>Coinbase Wallet</span>
              </>
            )}
            {isConnecting && (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
            )}
          </button>
        ))}
      </div>
      <p className="text-xs text-gray-500 text-center">
        No complex setup required - works with any wallet
      </p>
    </div>
  )
}
