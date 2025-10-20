import type { AppProps } from 'next/app'
import { WagmiConfig } from 'wagmi'
import '../styles/globals.css'
import { config } from '../lib/chain-abstraction'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <WagmiConfig config={config}>
      <Component {...pageProps} />
    </WagmiConfig>
  )
}
