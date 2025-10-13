// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title MerchantRegistry
 * @dev Core registry contract for UMID Protocol
 * @notice Maps merchant IDs to wallet addresses and business metadata
 */
contract MerchantRegistry {
    struct Merchant {
        address walletAddress;
        string businessName;
        string category;
        string website;
        bool verified;
        uint256 registeredAt;
        uint256 lastUpdated;
        bool active;
    }

    // Core mappings
    mapping(string => Merchant) public merchants;
    mapping(address => string) public walletToMerchantID;
    mapping(string => bool) public merchantIDExists;
    
    // Admin controls
    address public owner;
    mapping(address => bool) public authorizedResolvers;
    
    // Events
    event MerchantRegistered(
        string indexed merchantID,
        address indexed wallet,
        string businessName,
        uint256 timestamp
    );
    
    event MerchantUpdated(
        string indexed merchantID,
        address indexed oldWallet,
        address indexed newWallet,
        uint256 timestamp
    );
    
    event MerchantVerified(
        string indexed merchantID,
        bool verified,
        uint256 timestamp
    );
    
    event MerchantDeactivated(
        string indexed merchantID,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier onlyAuthorized() {
        require(
            msg.sender == owner || authorizedResolvers[msg.sender],
            "Not authorized"
        );
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @dev Register a new merchant
     * @param merchantID The unique merchant identifier (e.g., "M-725890")
     * @param walletAddress The merchant's wallet address
     * @param businessName The business name
     * @param category Business category
     * @param website Business website
     */
    function registerMerchant(
        string memory merchantID,
        address walletAddress,
        string memory businessName,
        string memory category,
        string memory website
    ) public {
        require(bytes(merchantID).length > 0, "Merchant ID cannot be empty");
        require(walletAddress != address(0), "Invalid wallet address");
        require(bytes(businessName).length > 0, "Business name required");
        require(!merchantIDExists[merchantID], "Merchant ID already exists");
        require(walletToMerchantID[walletAddress] == "", "Wallet already registered");

        merchants[merchantID] = Merchant({
            walletAddress: walletAddress,
            businessName: businessName,
            category: category,
            website: website,
            verified: false,
            registeredAt: block.timestamp,
            lastUpdated: block.timestamp,
            active: true
        });

        merchantIDExists[merchantID] = true;
        walletToMerchantID[walletAddress] = merchantID;

        emit MerchantRegistered(merchantID, walletAddress, businessName, block.timestamp);
    }

    /**
     * @dev Update merchant wallet address
     * @param merchantID The merchant identifier
     * @param newWalletAddress The new wallet address
     */
    function updateWallet(string memory merchantID, address newWalletAddress) public {
        require(merchantIDExists[merchantID], "Merchant not found");
        require(newWalletAddress != address(0), "Invalid wallet address");
        require(merchants[merchantID].active, "Merchant not active");
        
        // Only merchant or owner can update
        require(
            msg.sender == merchants[merchantID].walletAddress || msg.sender == owner,
            "Not authorized to update"
        );

        address oldWallet = merchants[merchantID].walletAddress;
        
        // Clear old wallet mapping
        walletToMerchantID[oldWallet] = "";
        
        // Update merchant
        merchants[merchantID].walletAddress = newWalletAddress;
        merchants[merchantID].lastUpdated = block.timestamp;
        
        // Set new wallet mapping
        walletToMerchantID[newWalletAddress] = merchantID;

        emit MerchantUpdated(merchantID, oldWallet, newWalletAddress, block.timestamp);
    }

    /**
     * @dev Update merchant information
     * @param merchantID The merchant identifier
     * @param businessName New business name
     * @param category New category
     * @param website New website
     */
    function updateMerchantInfo(
        string memory merchantID,
        string memory businessName,
        string memory category,
        string memory website
    ) public {
        require(merchantIDExists[merchantID], "Merchant not found");
        require(merchants[merchantID].active, "Merchant not active");
        require(
            msg.sender == merchants[merchantID].walletAddress || msg.sender == owner,
            "Not authorized to update"
        );

        merchants[merchantID].businessName = businessName;
        merchants[merchantID].category = category;
        merchants[merchantID].website = website;
        merchants[merchantID].lastUpdated = block.timestamp;
    }

    /**
     * @dev Resolve merchant ID to wallet address
     * @param merchantID The merchant identifier
     * @return The wallet address
     */
    function resolve(string memory merchantID) public view returns (address) {
        require(merchantIDExists[merchantID], "Merchant not found");
        require(merchants[merchantID].active, "Merchant not active");
        return merchants[merchantID].walletAddress;
    }

    /**
     * @dev Get merchant information
     * @param merchantID The merchant identifier
     * @return Merchant struct
     */
    function getMerchantInfo(string memory merchantID) public view returns (Merchant memory) {
        require(merchantIDExists[merchantID], "Merchant not found");
        return merchants[merchantID];
    }

    /**
     * @dev Check if merchant exists and is active
     * @param merchantID The merchant identifier
     * @return True if merchant exists and is active
     */
    function isMerchantActive(string memory merchantID) public view returns (bool) {
        return merchantIDExists[merchantID] && merchants[merchantID].active;
    }

    /**
     * @dev Verify a merchant (admin only)
     * @param merchantID The merchant identifier
     * @param verified Verification status
     */
    function verifyMerchant(string memory merchantID, bool verified) public onlyOwner {
        require(merchantIDExists[merchantID], "Merchant not found");
        merchants[merchantID].verified = verified;
        emit MerchantVerified(merchantID, verified, block.timestamp);
    }

    /**
     * @dev Deactivate a merchant
     * @param merchantID The merchant identifier
     */
    function deactivateMerchant(string memory merchantID) public onlyOwner {
        require(merchantIDExists[merchantID], "Merchant not found");
        merchants[merchantID].active = false;
        emit MerchantDeactivated(merchantID, block.timestamp);
    }

    /**
     * @dev Add authorized resolver
     * @param resolver Address of the resolver contract
     */
    function addAuthorizedResolver(address resolver) public onlyOwner {
        authorizedResolvers[resolver] = true;
    }

    /**
     * @dev Remove authorized resolver
     * @param resolver Address of the resolver contract
     */
    function removeAuthorizedResolver(address resolver) public onlyOwner {
        authorizedResolvers[resolver] = false;
    }

    /**
     * @dev Transfer ownership
     * @param newOwner Address of the new owner
     */
    function transferOwnership(address newOwner) public onlyOwner {
        require(newOwner != address(0), "Invalid new owner");
        owner = newOwner;
    }
}
