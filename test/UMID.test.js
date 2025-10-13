const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("UMID Protocol", function () {
  let registry, router, crossChainRegistry;
  let owner, merchant, customer;
  let merchantID = "M-725890";
  let businessName = "Test Store";
  let category = "Retail";
  let website = "https://teststore.com";

  beforeEach(async function () {
    [owner, merchant, customer] = await ethers.getSigners();

    // Deploy contracts
    const MerchantRegistry = await ethers.getContractFactory("MerchantRegistry");
    registry = await MerchantRegistry.deploy();
    await registry.waitForDeployment();

    const UMIDRouter = await ethers.getContractFactory("UMIDRouter");
    router = await UMIDRouter.deploy(await registry.getAddress());
    await router.waitForDeployment();

    const CrossChainRegistry = await ethers.getContractFactory("CrossChainRegistry");
    crossChainRegistry = await CrossChainRegistry.deploy();
    await crossChainRegistry.waitForDeployment();

    // Set up authorizations
    await registry.addAuthorizedResolver(await router.getAddress());
  });

  describe("Merchant Registration", function () {
    it("Should register a new merchant", async function () {
      await registry.registerMerchant(
        merchantID,
        merchant.address,
        businessName,
        category,
        website
      );

      const merchantInfo = await registry.getMerchantInfo(merchantID);
      expect(merchantInfo.walletAddress).to.equal(merchant.address);
      expect(merchantInfo.businessName).to.equal(businessName);
      expect(merchantInfo.category).to.equal(category);
      expect(merchantInfo.website).to.equal(website);
      expect(merchantInfo.verified).to.be.false;
      expect(merchantInfo.active).to.be.true;
    });

    it("Should prevent duplicate merchant IDs", async function () {
      await registry.registerMerchant(
        merchantID,
        merchant.address,
        businessName,
        category,
        website
      );

      await expect(
        registry.registerMerchant(
          merchantID,
          customer.address,
          "Another Store",
          "Food",
          "https://another.com"
        )
      ).to.be.revertedWith("Merchant ID already exists");
    });

    it("Should prevent duplicate wallet addresses", async function () {
      await registry.registerMerchant(
        merchantID,
        merchant.address,
        businessName,
        category,
        website
      );

      await expect(
        registry.registerMerchant(
          "M-123456",
          merchant.address,
          "Another Store",
          "Food",
          "https://another.com"
        )
      ).to.be.revertedWith("Wallet already registered");
    });
  });

  describe("Payment Processing", function () {
    beforeEach(async function () {
      // Register a merchant first
      await registry.registerMerchant(
        merchantID,
        merchant.address,
        businessName,
        category,
        website
      );
    });

    it("Should process native token payment", async function () {
      const paymentAmount = ethers.parseEther("1.0");
      const initialBalance = await ethers.provider.getBalance(merchant.address);

      await router.payMerchant(merchantID, "INV-001", {
        value: paymentAmount,
        from: customer.address
      });

      const finalBalance = await ethers.provider.getBalance(merchant.address);
      expect(finalBalance - initialBalance).to.equal(paymentAmount);
    });

    it("Should handle payment with fees", async function () {
      // Set fee to 1% (100 basis points)
      await router.updateFeePercentage(100);
      await router.updateFeeCollector(owner.address);

      const paymentAmount = ethers.parseEther("1.0");
      const feeAmount = ethers.parseEther("0.01");
      const merchantAmount = ethers.parseEther("0.99");

      const initialMerchantBalance = await ethers.provider.getBalance(merchant.address);
      const initialOwnerBalance = await ethers.provider.getBalance(owner.address);

      await router.payMerchant(merchantID, "INV-002", {
        value: paymentAmount,
        from: customer.address
      });

      const finalMerchantBalance = await ethers.provider.getBalance(merchant.address);
      const finalOwnerBalance = await ethers.provider.getBalance(owner.address);

      expect(finalMerchantBalance - initialMerchantBalance).to.equal(merchantAmount);
      expect(finalOwnerBalance - initialOwnerBalance).to.equal(feeAmount);
    });

    it("Should prevent payment to inactive merchant", async function () {
      // Deactivate merchant
      await registry.deactivateMerchant(merchantID);

      const paymentAmount = ethers.parseEther("1.0");
      await expect(
        router.payMerchant(merchantID, "INV-003", {
          value: paymentAmount,
          from: customer.address
        })
      ).to.be.revertedWith("Merchant not active");
    });

    it("Should prevent payment to non-existent merchant", async function () {
      const paymentAmount = ethers.parseEther("1.0");
      await expect(
        router.payMerchant("M-NONEXISTENT", "INV-004", {
          value: paymentAmount,
          from: customer.address
        })
      ).to.be.revertedWith("Merchant not found");
    });
  });

  describe("Merchant Management", function () {
    beforeEach(async function () {
      await registry.registerMerchant(
        merchantID,
        merchant.address,
        businessName,
        category,
        website
      );
    });

    it("Should allow merchant to update wallet", async function () {
      const newWallet = customer.address;
      
      await registry.connect(merchant).updateWallet(merchantID, newWallet);
      
      const merchantInfo = await registry.getMerchantInfo(merchantID);
      expect(merchantInfo.walletAddress).to.equal(newWallet);
    });

    it("Should allow merchant to update business info", async function () {
      const newBusinessName = "Updated Store";
      const newCategory = "Technology";
      const newWebsite = "https://updated.com";

      await registry.connect(merchant).updateMerchantInfo(
        merchantID,
        newBusinessName,
        newCategory,
        newWebsite
      );

      const merchantInfo = await registry.getMerchantInfo(merchantID);
      expect(merchantInfo.businessName).to.equal(newBusinessName);
      expect(merchantInfo.category).to.equal(newCategory);
      expect(merchantInfo.website).to.equal(newWebsite);
    });

    it("Should allow owner to verify merchant", async function () {
      await registry.verifyMerchant(merchantID, true);
      
      const merchantInfo = await registry.getMerchantInfo(merchantID);
      expect(merchantInfo.verified).to.be.true;
    });

    it("Should prevent unauthorized wallet updates", async function () {
      await expect(
        registry.connect(customer).updateWallet(merchantID, customer.address)
      ).to.be.revertedWith("Not authorized to update");
    });
  });

  describe("Cross-Chain Registry", function () {
    it("Should add supported chains", async function () {
      const chainId = 1; // Ethereum mainnet
      const registryAddress = await registry.getAddress();

      await crossChainRegistry.addChain(chainId, registryAddress);
      
      const chainData = await crossChainRegistry.supportedChains(chainId);
      expect(chainData.registryAddress).to.equal(registryAddress);
      expect(chainData.isActive).to.be.true;
    });

    it("Should add merchant to chain", async function () {
      const chainId = 1;
      const registryAddress = await registry.getAddress();
      
      await crossChainRegistry.addChain(chainId, registryAddress);
      await crossChainRegistry.addMerchantToChain(merchantID, chainId, merchant.address);
      
      const merchantWallet = await crossChainRegistry.getMerchantWallet(merchantID, chainId);
      expect(merchantWallet).to.equal(merchant.address);
    });

    it("Should get merchant chains", async function () {
      const chainId1 = 1;
      const chainId2 = 137; // Polygon
      const registryAddress = await registry.getAddress();
      
      await crossChainRegistry.addChain(chainId1, registryAddress);
      await crossChainRegistry.addChain(chainId2, registryAddress);
      
      await crossChainRegistry.addMerchantToChain(merchantID, chainId1, merchant.address);
      await crossChainRegistry.addMerchantToChain(merchantID, chainId2, merchant.address);
      
      const chains = await crossChainRegistry.getMerchantChains(merchantID);
      expect(chains.length).to.equal(2);
      expect(chains).to.include(chainId1);
      expect(chains).to.include(chainId2);
    });
  });

  describe("Batch Payments", function () {
    beforeEach(async function () {
      // Register multiple merchants
      await registry.registerMerchant(
        "M-001",
        merchant.address,
        "Store 1",
        "Retail",
        "https://store1.com"
      );
      
      await registry.registerMerchant(
        "M-002",
        customer.address,
        "Store 2", 
        "Food",
        "https://store2.com"
      );
    });

    it("Should process batch payments", async function () {
      const amounts = [ethers.parseEther("0.5"), ethers.parseEther("1.0")];
      const merchantIDs = ["M-001", "M-002"];
      const references = ["INV-001", "INV-002"];
      const totalAmount = ethers.parseEther("1.5");

      const initialBalance1 = await ethers.provider.getBalance(merchant.address);
      const initialBalance2 = await ethers.provider.getBalance(customer.address);

      await router.batchPayMerchants(merchantIDs, amounts, references, {
        value: totalAmount,
        from: customer.address
      });

      const finalBalance1 = await ethers.provider.getBalance(merchant.address);
      const finalBalance2 = await ethers.provider.getBalance(customer.address);

      expect(finalBalance1 - initialBalance1).to.equal(amounts[0]);
      expect(finalBalance2 - initialBalance2).to.equal(amounts[1]);
    });
  });

  describe("Access Control", function () {
    it("Should only allow owner to update fees", async function () {
      await expect(
        router.connect(merchant).updateFeePercentage(100)
      ).to.be.revertedWith("Only owner can call this function");
    });

    it("Should only allow owner to add chains", async function () {
      await expect(
        crossChainRegistry.connect(merchant).addChain(1, await registry.getAddress())
      ).to.be.revertedWith("Only owner can call this function");
    });
  });
});
