// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title CrossChainRegistry
 * @dev Manages merchant registrations across multiple chains
 * @notice Syncs merchant data between different blockchain networks
 */
contract CrossChainRegistry {
    struct ChainData {
        address registryAddress;
        bool isActive;
        uint256 lastSync;
    }

    struct MerchantChainData {
        string merchantID;
        address walletAddress;
        uint256 chainId;
        bool isActive;
        uint256 registeredAt;
    }

    // Chain management
    mapping(uint256 => ChainData) public supportedChains;
    mapping(string => mapping(uint256 => address)) public merchantWallets; // merchantID => chainId => wallet
    mapping(string => uint256[]) public merchantChains; // merchantID => array of chainIds
    
    address public owner;
    address public oracle; // For cross-chain sync
    
    // Events
    event ChainAdded(uint256 indexed chainId, address registryAddress, uint256 timestamp);
    event ChainRemoved(uint256 indexed chainId, uint256 timestamp);
    event MerchantAddedToChain(string indexed merchantID, uint256 indexed chainId, address wallet, uint256 timestamp);
    event MerchantRemovedFromChain(string indexed merchantID, uint256 indexed chainId, uint256 timestamp);
    event CrossChainSync(string indexed merchantID, uint256 fromChain, uint256 toChain, uint256 timestamp);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier onlyOracle() {
        require(msg.sender == oracle || msg.sender == owner, "Only oracle can call this function");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @dev Add a supported chain
     * @param chainId The chain identifier
     * @param registryAddress The registry contract address on that chain
     */
    function addChain(uint256 chainId, address registryAddress) public onlyOwner {
        require(chainId != 0, "Invalid chain ID");
        require(registryAddress != address(0), "Invalid registry address");
        
        supportedChains[chainId] = ChainData({
            registryAddress: registryAddress,
            isActive: true,
            lastSync: block.timestamp
        });
        
        emit ChainAdded(chainId, registryAddress, block.timestamp);
    }

    /**
     * @dev Remove a supported chain
     * @param chainId The chain identifier
     */
    function removeChain(uint256 chainId) public onlyOwner {
        require(supportedChains[chainId].isActive, "Chain not active");
        supportedChains[chainId].isActive = false;
        emit ChainRemoved(chainId, block.timestamp);
    }

    /**
     * @dev Add merchant wallet for a specific chain
     * @param merchantID The merchant identifier
     * @param chainId The chain identifier
     * @param walletAddress The wallet address on that chain
     */
    function addMerchantToChain(
        string memory merchantID,
        uint256 chainId,
        address walletAddress
    ) public onlyOracle {
        require(supportedChains[chainId].isActive, "Chain not supported");
        require(walletAddress != address(0), "Invalid wallet address");
        
        merchantWallets[merchantID][chainId] = walletAddress;
        
        // Add chain to merchant's chain list if not already present
        bool chainExists = false;
        for (uint256 i = 0; i < merchantChains[merchantID].length; i++) {
            if (merchantChains[merchantID][i] == chainId) {
                chainExists = true;
                break;
            }
        }
        
        if (!chainExists) {
            merchantChains[merchantID].push(chainId);
        }
        
        emit MerchantAddedToChain(merchantID, chainId, walletAddress, block.timestamp);
    }

    /**
     * @dev Remove merchant from a chain
     * @param merchantID The merchant identifier
     * @param chainId The chain identifier
     */
    function removeMerchantFromChain(string memory merchantID, uint256 chainId) public onlyOracle {
        require(merchantWallets[merchantID][chainId] != address(0), "Merchant not on chain");
        
        delete merchantWallets[merchantID][chainId];
        
        // Remove chain from merchant's chain list
        for (uint256 i = 0; i < merchantChains[merchantID].length; i++) {
            if (merchantChains[merchantID][i] == chainId) {
                merchantChains[merchantID][i] = merchantChains[merchantID][merchantChains[merchantID].length - 1];
                merchantChains[merchantID].pop();
                break;
            }
        }
        
        emit MerchantRemovedFromChain(merchantID, chainId, block.timestamp);
    }

    /**
     * @dev Get merchant wallet for a specific chain
     * @param merchantID The merchant identifier
     * @param chainId The chain identifier
     * @return The wallet address on that chain
     */
    function getMerchantWallet(string memory merchantID, uint256 chainId) public view returns (address) {
        return merchantWallets[merchantID][chainId];
    }

    /**
     * @dev Get all chains where merchant is registered
     * @param merchantID The merchant identifier
     * @return Array of chain IDs
     */
    function getMerchantChains(string memory merchantID) public view returns (uint256[] memory) {
        return merchantChains[merchantID];
    }

    /**
     * @dev Check if merchant is registered on a chain
     * @param merchantID The merchant identifier
     * @param chainId The chain identifier
     * @return True if merchant is registered on that chain
     */
    function isMerchantOnChain(string memory merchantID, uint256 chainId) public view returns (bool) {
        return merchantWallets[merchantID][chainId] != address(0);
    }

    /**
     * @dev Get chain registry address
     * @param chainId The chain identifier
     * @return The registry contract address
     */
    function getChainRegistry(uint256 chainId) public view returns (address) {
        return supportedChains[chainId].registryAddress;
    }

    /**
     * @dev Update oracle address
     * @param newOracle The new oracle address
     */
    function updateOracle(address newOracle) public onlyOwner {
        require(newOracle != address(0), "Invalid oracle address");
        oracle = newOracle;
    }

    /**
     * @dev Sync merchant data across chains (oracle function)
     * @param merchantID The merchant identifier
     * @param fromChain Source chain ID
     * @param toChain Destination chain ID
     * @param walletAddress The wallet address to sync
     */
    function syncMerchantAcrossChains(
        string memory merchantID,
        uint256 fromChain,
        uint256 toChain,
        address walletAddress
    ) public onlyOracle {
        require(supportedChains[fromChain].isActive, "Source chain not supported");
        require(supportedChains[toChain].isActive, "Destination chain not supported");
        require(walletAddress != address(0), "Invalid wallet address");
        
        merchantWallets[merchantID][toChain] = walletAddress;
        
        // Add chain to merchant's chain list if not already present
        bool chainExists = false;
        for (uint256 i = 0; i < merchantChains[merchantID].length; i++) {
            if (merchantChains[merchantID][i] == toChain) {
                chainExists = true;
                break;
            }
        }
        
        if (!chainExists) {
            merchantChains[merchantID].push(toChain);
        }
        
        emit CrossChainSync(merchantID, fromChain, toChain, block.timestamp);
    }

    /**
     * @dev Get all supported chains
     * @return Array of chain IDs
     */
    function getSupportedChains() public view returns (uint256[] memory) {
        uint256[] memory chains = new uint256[](10); // Assuming max 10 chains
        uint256 count = 0;
        
        for (uint256 i = 1; i <= 1000; i++) { // Check first 1000 chain IDs
            if (supportedChains[i].isActive) {
                chains[count] = i;
                count++;
                if (count >= 10) break;
            }
        }
        
        // Resize array to actual count
        uint256[] memory result = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            result[i] = chains[i];
        }
        
        return result;
    }
}
