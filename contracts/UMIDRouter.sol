// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/**
 * @title UMIDRouter
 * @dev Payment router contract for UMID Protocol
 * @notice Routes payments to merchants based on their ID
 */
contract UMIDRouter {
    using SafeERC20 for IERC20;

    MerchantRegistry public registry;
    address public owner;
    
    // Fee structure
    uint256 public feePercentage = 0; // Start with 0 fees (basis points)
    address public feeCollector;
    
    // Supported tokens
    mapping(address => bool) public supportedTokens;
    
    // Events
    event PaymentForwarded(
        string indexed merchantID,
        address indexed from,
        address indexed to,
        uint256 amount,
        string reference,
        address token,
        uint256 timestamp
    );
    
    event FeeUpdated(uint256 oldFee, uint256 newFee, uint256 timestamp);
    event FeeCollectorUpdated(address oldCollector, address newCollector, uint256 timestamp);
    event TokenSupportUpdated(address token, bool supported, uint256 timestamp);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    constructor(address _registry) {
        registry = MerchantRegistry(_registry);
        owner = msg.sender;
        feeCollector = msg.sender;
    }

    /**
     * @dev Pay merchant with native token (ETH, MATIC, etc.)
     * @param merchantID The merchant identifier
     * @param reference Payment reference (invoice number, etc.)
     */
    function payMerchant(
        string memory merchantID,
        string memory reference
    ) public payable {
        require(msg.value > 0, "Payment amount must be greater than 0");
        
        address merchantWallet = registry.resolve(merchantID);
        require(merchantWallet != address(0), "Merchant not found");
        require(registry.isMerchantActive(merchantID), "Merchant not active");

        uint256 fee = 0;
        if (feePercentage > 0) {
            fee = (msg.value * feePercentage) / 10000;
        }
        
        uint256 amountToMerchant = msg.value - fee;
        
        // Forward payment to merchant
        (bool success, ) = merchantWallet.call{value: amountToMerchant}("");
        require(success, "Transfer to merchant failed");
        
        // Send fee to collector if any
        if (fee > 0) {
            (bool feeSuccess, ) = feeCollector.call{value: fee}("");
            require(feeSuccess, "Fee transfer failed");
        }
        
        emit PaymentForwarded(
            merchantID,
            msg.sender,
            merchantWallet,
            amountToMerchant,
            reference,
            address(0), // Native token
            block.timestamp
        );
    }

    /**
     * @dev Pay merchant with ERC20 token
     * @param merchantID The merchant identifier
     * @param tokenAddress The ERC20 token address
     * @param amount The amount to pay
     * @param reference Payment reference
     */
    function payMerchantToken(
        string memory merchantID,
        address tokenAddress,
        uint256 amount,
        string memory reference
    ) public {
        require(amount > 0, "Payment amount must be greater than 0");
        require(supportedTokens[tokenAddress], "Token not supported");
        
        address merchantWallet = registry.resolve(merchantID);
        require(merchantWallet != address(0), "Merchant not found");
        require(registry.isMerchantActive(merchantID), "Merchant not active");

        IERC20 token = IERC20(tokenAddress);
        
        // Calculate fees
        uint256 fee = 0;
        if (feePercentage > 0) {
            fee = (amount * feePercentage) / 10000;
        }
        
        uint256 amountToMerchant = amount - fee;
        
        // Transfer tokens from customer to this contract
        token.safeTransferFrom(msg.sender, address(this), amount);
        
        // Transfer to merchant
        token.safeTransfer(merchantWallet, amountToMerchant);
        
        // Transfer fee to collector if any
        if (fee > 0) {
            token.safeTransfer(feeCollector, fee);
        }
        
        emit PaymentForwarded(
            merchantID,
            msg.sender,
            merchantWallet,
            amountToMerchant,
            reference,
            tokenAddress,
            block.timestamp
        );
    }

    /**
     * @dev Batch payment to multiple merchants
     * @param merchantIDs Array of merchant IDs
     * @param amounts Array of amounts
     * @param references Array of payment references
     */
    function batchPayMerchants(
        string[] memory merchantIDs,
        uint256[] memory amounts,
        string[] memory references
    ) public payable {
        require(merchantIDs.length == amounts.length, "Arrays length mismatch");
        require(merchantIDs.length == references.length, "Arrays length mismatch");
        require(merchantIDs.length > 0, "No payments to process");
        
        uint256 totalAmount = 0;
        for (uint256 i = 0; i < amounts.length; i++) {
            totalAmount += amounts[i];
        }
        require(msg.value >= totalAmount, "Insufficient payment amount");
        
        for (uint256 i = 0; i < merchantIDs.length; i++) {
            address merchantWallet = registry.resolve(merchantIDs[i]);
            require(merchantWallet != address(0), "Merchant not found");
            require(registry.isMerchantActive(merchantIDs[i]), "Merchant not active");
            
            uint256 fee = 0;
            if (feePercentage > 0) {
                fee = (amounts[i] * feePercentage) / 10000;
            }
            
            uint256 amountToMerchant = amounts[i] - fee;
            
            // Forward payment
            (bool success, ) = merchantWallet.call{value: amountToMerchant}("");
            require(success, "Transfer failed");
            
            // Send fee if any
            if (fee > 0) {
                (bool feeSuccess, ) = feeCollector.call{value: fee}("");
                require(feeSuccess, "Fee transfer failed");
            }
            
            emit PaymentForwarded(
                merchantIDs[i],
                msg.sender,
                merchantWallet,
                amountToMerchant,
                references[i],
                address(0),
                block.timestamp
            );
        }
    }

    /**
     * @dev Update fee percentage (owner only)
     * @param newFeePercentage New fee percentage in basis points (100 = 1%)
     */
    function updateFeePercentage(uint256 newFeePercentage) public onlyOwner {
        require(newFeePercentage <= 1000, "Fee cannot exceed 10%");
        uint256 oldFee = feePercentage;
        feePercentage = newFeePercentage;
        emit FeeUpdated(oldFee, newFeePercentage, block.timestamp);
    }

    /**
     * @dev Update fee collector address
     * @param newFeeCollector New fee collector address
     */
    function updateFeeCollector(address newFeeCollector) public onlyOwner {
        require(newFeeCollector != address(0), "Invalid fee collector");
        address oldCollector = feeCollector;
        feeCollector = newFeeCollector;
        emit FeeCollectorUpdated(oldCollector, newFeeCollector, block.timestamp);
    }

    /**
     * @dev Add or remove supported token
     * @param tokenAddress Token contract address
     * @param supported Whether token is supported
     */
    function setTokenSupport(address tokenAddress, bool supported) public onlyOwner {
        supportedTokens[tokenAddress] = supported;
        emit TokenSupportUpdated(tokenAddress, supported, block.timestamp);
    }

    /**
     * @dev Emergency withdraw (owner only)
     * @param tokenAddress Token address (address(0) for native)
     * @param amount Amount to withdraw
     */
    function emergencyWithdraw(address tokenAddress, uint256 amount) public onlyOwner {
        if (tokenAddress == address(0)) {
            // Native token
            (bool success, ) = owner.call{value: amount}("");
            require(success, "Withdraw failed");
        } else {
            // ERC20 token
            IERC20 token = IERC20(tokenAddress);
            token.safeTransfer(owner, amount);
        }
    }

    /**
     * @dev Get payment quote
     * @param amount Payment amount
     * @return netAmount Amount merchant will receive
     * @return feeAmount Fee amount
     */
    function getPaymentQuote(uint256 amount) public view returns (uint256 netAmount, uint256 feeAmount) {
        if (feePercentage == 0) {
            return (amount, 0);
        }
        
        feeAmount = (amount * feePercentage) / 10000;
        netAmount = amount - feeAmount;
    }

    /**
     * @dev Check if merchant exists and is active
     * @param merchantID The merchant identifier
     * @return True if merchant exists and is active
     */
    function isMerchantActive(string memory merchantID) public view returns (bool) {
        return registry.isMerchantActive(merchantID);
    }

    /**
     * @dev Get merchant wallet address
     * @param merchantID The merchant identifier
     * @return The merchant's wallet address
     */
    function getMerchantWallet(string memory merchantID) public view returns (address) {
        return registry.resolve(merchantID);
    }

    // Fallback function to receive ETH
    receive() external payable {
        // Allow contract to receive ETH
    }
}
