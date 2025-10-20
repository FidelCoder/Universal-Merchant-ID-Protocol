import { createConfig, configureChains } from 'wagmi'
import { mainnet, polygon, base, baseSepolia, sepolia, arbitrumSepolia } from 'wagmi/chains'
import { publicProvider } from 'wagmi/providers/public'
import { injected, metaMask, coinbaseWallet } from 'wagmi/connectors'

// Configure chains with chain abstractions
const { chains, publicClient } = configureChains(
  [sepolia, arbitrumSepolia, baseSepolia, mainnet, polygon, base],
  [publicProvider()]
)

// Chain abstraction connectors - no WalletConnect
const connectors = [
  injected(),
  metaMask(),
  coinbaseWallet({ appName: 'UMID Protocol' })
]

// Create wagmi config with chain abstractions
export const config = createConfig({
  autoConnect: true,
  connectors,
  publicClient,
  webSocketPublicClient: undefined, // No WebSocket to prevent errors
})

export { chains }

// Chain abstraction utilities
export const getChainInfo = (chainId: number) => {
  const chain = chains.find(c => c.id === chainId)
  return chain || chains[0]
}

export const switchToChain = async (chainId: number) => {
  try {
    await window.ethereum?.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${chainId.toString(16)}` }],
    })
  } catch (error) {
    console.error('Failed to switch chain:', error)
  }
}

// Paymaster utilities
export const getPaymasterConfig = (chainId: number) => {
  const paymasterConfigs = {
    11155111: { // Ethereum Sepolia
      address: '0x0000000071727De22E5E9d8BAf0edAc6f37da032',
      rpcUrl: 'https://sepolia.infura.io/v3/YOUR_INFURA_KEY'
    },
    421614: { // Arbitrum Sepolia
      address: '0x0000000071727De22E5E9d8BAf0edAc6f37da032',
      rpcUrl: 'https://sepolia-rollup.arbitrum.io/rpc'
    },
    84532: { // Base Sepolia
      address: '0x0000000071727De22E5E9d8BAf0edAc6f37da032',
      rpcUrl: 'https://sepolia.base.org'
    }
  }
  
  return paymasterConfigs[chainId as keyof typeof paymasterConfigs] || null
}
