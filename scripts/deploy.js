const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Deploying UMID Protocol...");
  
  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  // Deploy MerchantRegistry
  console.log("\n📋 Deploying MerchantRegistry...");
  const MerchantRegistry = await ethers.getContractFactory("MerchantRegistry");
  const registry = await MerchantRegistry.deploy();
  await registry.waitForDeployment();
  const registryAddress = await registry.getAddress();
  console.log("MerchantRegistry deployed to:", registryAddress);

  // Deploy UMIDRouter
  console.log("\n🔄 Deploying UMIDRouter...");
  const UMIDRouter = await ethers.getContractFactory("UMIDRouter");
  const router = await UMIDRouter.deploy(registryAddress);
  await router.waitForDeployment();
  const routerAddress = await router.getAddress();
  console.log("UMIDRouter deployed to:", routerAddress);

  // Deploy CrossChainRegistry
  console.log("\n🌐 Deploying CrossChainRegistry...");
  const CrossChainRegistry = await ethers.getContractFactory("CrossChainRegistry");
  const crossChainRegistry = await CrossChainRegistry.deploy();
  await crossChainRegistry.waitForDeployment();
  const crossChainRegistryAddress = await crossChainRegistry.getAddress();
  console.log("CrossChainRegistry deployed to:", crossChainRegistryAddress);

  // Set up router as authorized resolver
  console.log("\n🔗 Setting up authorizations...");
  const addResolverTx = await registry.addAuthorizedResolver(routerAddress);
  await addResolverTx.wait();
  console.log("Router authorized as resolver");

  // Add some supported tokens (USDC, USDT, etc.)
  console.log("\n💰 Setting up supported tokens...");
  
  // Note: These are example addresses - replace with actual token addresses for each network
  const supportedTokens = {
    // Base mainnet USDC
    "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913": true,
    // Add more tokens as needed
  };

  for (const [tokenAddress, supported] of Object.entries(supportedTokens)) {
    if (supported) {
      const setTokenTx = await router.setTokenSupport(tokenAddress, true);
      await setTokenTx.wait();
      console.log(`Token ${tokenAddress} added as supported`);
    }
  }

  // Add current chain to cross-chain registry
  const network = await ethers.provider.getNetwork();
  const addChainTx = await crossChainRegistry.addChain(network.chainId, registryAddress);
  await addChainTx.wait();
  console.log(`Chain ${network.chainId} added to cross-chain registry`);

  console.log("\n✅ Deployment completed successfully!");
  console.log("\n📊 Deployment Summary:");
  console.log("===================");
  console.log(`Network: ${network.name} (Chain ID: ${network.chainId})`);
  console.log(`MerchantRegistry: ${registryAddress}`);
  console.log(`UMIDRouter: ${routerAddress}`);
  console.log(`CrossChainRegistry: ${crossChainRegistryAddress}`);
  console.log(`Deployer: ${deployer.address}`);

  // Save deployment info
  const deploymentInfo = {
    network: network.name,
    chainId: network.chainId,
    deployer: deployer.address,
    contracts: {
      MerchantRegistry: registryAddress,
      UMIDRouter: routerAddress,
      CrossChainRegistry: crossChainRegistryAddress
    },
    timestamp: new Date().toISOString()
  };

  const fs = require('fs');
  const path = require('path');
  const deploymentsDir = path.join(__dirname, '..', 'deployments');
  
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }
  
  const filename = `${network.name}-${network.chainId}-${Date.now()}.json`;
  fs.writeFileSync(
    path.join(deploymentsDir, filename),
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log(`\n💾 Deployment info saved to: deployments/${filename}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
