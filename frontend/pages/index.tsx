import { useState } from 'react'
import { useAccount, useConnect } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import Head from 'next/head'
import Link from 'next/link'
import { 
  CreditCard, 
  QrCode, 
  Shield, 
  Zap, 
  Globe, 
  Users,
  ArrowRight,
  CheckCircle
} from 'lucide-react'

export default function Home() {
  const { address, isConnected } = useAccount()

  return (
    <>
      <Head>
        <title>UMID Protocol - ENS for Business Payments</title>
        <meta name="description" content="Universal Merchant ID Protocol - Zero Integration Required" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {/* Navigation */}
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <h1 className="text-2xl font-bold text-indigo-600">UMID</h1>
                </div>
                <div className="hidden md:ml-6 md:flex md:space-x-8">
                  <a href="#features" className="text-gray-500 hover:text-gray-900 px-3 py-2 text-sm font-medium">
                    Features
                  </a>
                  <a href="#how-it-works" className="text-gray-500 hover:text-gray-900 px-3 py-2 text-sm font-medium">
                    How It Works
                  </a>
                  <a href="#pricing" className="text-gray-500 hover:text-gray-900 px-3 py-2 text-sm font-medium">
                    Pricing
                  </a>
                </div>
              </div>
              <div className="flex items-center">
                <ConnectButton />
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              ENS for Business Payments
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Universal Merchant ID Protocol - Zero Integration Required. 
              Works with ANY existing wallet. No new apps needed.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link href="/merchant/dashboard">
                <button className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center gap-2">
                  Get Your Merchant ID
                  <ArrowRight className="w-5 h-5" />
                </button>
              </Link>
              <Link href="/pay">
                <button className="border border-indigo-600 text-indigo-600 px-8 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-colors">
                  Make a Payment
                </button>
              </Link>
            </div>

            {/* Key Benefits */}
            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <Zap className="w-8 h-8 text-indigo-600 mb-4 mx-auto" />
                <h3 className="font-semibold text-lg mb-2">Zero Integration</h3>
                <p className="text-gray-600">Works with MetaMask, Coinbase, Trust Wallet, and 100+ other wallets</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <Globe className="w-8 h-8 text-indigo-600 mb-4 mx-auto" />
                <h3 className="font-semibold text-lg mb-2">Multi-Chain</h3>
                <p className="text-gray-600">Works on Base, Polygon, Stellar, and more chains</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <Shield className="w-8 h-8 text-indigo-600 mb-4 mx-auto" />
                <h3 className="font-semibold text-lg mb-2">Secure</h3>
                <p className="text-gray-600">Smart contract based, fully decentralized</p>
              </div>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div id="how-it-works" className="bg-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
              <p className="text-xl text-gray-600">Simple, secure, and works with any wallet</p>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-6">For Merchants</h3>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="bg-indigo-100 rounded-full p-2">
                      <span className="text-indigo-600 font-bold">1</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">Register Your Business</h4>
                      <p className="text-gray-600">Get your unique Merchant ID (e.g., M-725890)</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="bg-indigo-100 rounded-full p-2">
                      <span className="text-indigo-600 font-bold">2</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">Link Your Wallets</h4>
                      <p className="text-gray-600">Connect your wallet addresses across multiple chains</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="bg-indigo-100 rounded-full p-2">
                      <span className="text-indigo-600 font-bold">3</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">Share Your ID</h4>
                      <p className="text-gray-600">Display your Merchant ID on invoices, QR codes, or websites</p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-6">For Customers</h3>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="bg-green-100 rounded-full p-2">
                      <span className="text-green-600 font-bold">1</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">Scan or Enter ID</h4>
                      <p className="text-gray-600">Scan QR code or enter Merchant ID</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="bg-green-100 rounded-full p-2">
                      <span className="text-green-600 font-bold">2</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">Use Your Wallet</h4>
                      <p className="text-gray-600">Open your existing wallet (MetaMask, Coinbase, etc.)</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="bg-green-100 rounded-full p-2">
                      <span className="text-green-600 font-bold">3</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">Pay Instantly</h4>
                      <p className="text-gray-600">Payment automatically routes to merchant's wallet</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div id="features" className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Why UMID?</h2>
              <p className="text-xl text-gray-600">Built for the real world</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="bg-white p-8 rounded-xl shadow-sm">
                <CreditCard className="w-12 h-12 text-indigo-600 mb-6" />
                <h3 className="text-xl font-bold text-gray-900 mb-4">No Wallet Integration Needed</h3>
                <p className="text-gray-600">Works with any existing wallet. No new apps to download or learn.</p>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-sm">
                <QrCode className="w-12 h-12 text-indigo-600 mb-6" />
                <h3 className="text-xl font-bold text-gray-900 mb-4">Universal QR Codes</h3>
                <p className="text-gray-600">Generate QR codes that work with any wallet app.</p>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-sm">
                <Globe className="w-12 h-12 text-indigo-600 mb-6" />
                <h3 className="text-xl font-bold text-gray-900 mb-4">Multi-Chain Support</h3>
                <p className="text-gray-600">Same Merchant ID works across Base, Polygon, Stellar, and more.</p>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-sm">
                <Users className="w-12 h-12 text-indigo-600 mb-6" />
                <h3 className="text-xl font-bold text-gray-900 mb-4">Business Focused</h3>
                <p className="text-gray-600">Built for real businesses with real payment needs.</p>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-sm">
                <Shield className="w-12 h-12 text-indigo-600 mb-6" />
                <h3 className="text-xl font-bold text-gray-900 mb-4">Secure & Decentralized</h3>
                <p className="text-gray-600">Smart contract based with no central point of failure.</p>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-sm">
                <Zap className="w-12 h-12 text-indigo-600 mb-6" />
                <h3 className="text-xl font-bold text-gray-900 mb-4">Instant Settlement</h3>
                <p className="text-gray-600">Payments settle immediately to your wallet.</p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-indigo-600 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-indigo-100 mb-8">
              Join thousands of merchants already using UMID
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/merchant/dashboard">
                <button className="bg-white text-indigo-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors">
                  Get Your Merchant ID
                </button>
              </Link>
              <Link href="/demo">
                <button className="border border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors">
                  Try Demo
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="bg-gray-900 text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h3 className="text-2xl font-bold mb-4">UMID Protocol</h3>
              <p className="text-gray-400 mb-8">Universal Merchant ID Protocol</p>
              <div className="flex justify-center space-x-6">
                <a href="#" className="text-gray-400 hover:text-white">Documentation</a>
                <a href="#" className="text-gray-400 hover:text-white">GitHub</a>
                <a href="#" className="text-gray-400 hover:text-white">Support</a>
                <a href="#" className="text-gray-400 hover:text-white">Privacy</a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  )
}
