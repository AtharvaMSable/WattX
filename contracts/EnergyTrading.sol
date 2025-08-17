// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title EnergyTrading Smart Contract
 * @dev A smart contract for decentralized energy trading
 */
contract EnergyTrading {
    struct EnergyListing {
        uint256 id;
        address seller;
        uint256 amount; // in kWh
        uint256 pricePerKWh; // in wei
        bool isActive;
        uint256 timestamp;
    }

    struct EnergyTransaction {
        uint256 listingId;
        address buyer;
        address seller;
        uint256 amount;
        uint256 totalPrice;
        uint256 timestamp;
    }

    mapping(uint256 => EnergyListing) public listings;
    mapping(address => uint256[]) public userListings;
    mapping(address => uint256[]) public userTransactions;
    
    uint256 public nextListingId = 1;
    uint256 public nextTransactionId = 1;
    
    EnergyTransaction[] public transactions;
    
    event EnergyListed(
        uint256 indexed listingId,
        address indexed seller,
        uint256 amount,
        uint256 pricePerKWh
    );
    
    event EnergyPurchased(
        uint256 indexed listingId,
        uint256 indexed transactionId,
        address indexed buyer,
        address seller,
        uint256 amount,
        uint256 totalPrice
    );
    
    event ListingCancelled(uint256 indexed listingId);
    
    modifier onlyActiveListing(uint256 _listingId) {
        require(listings[_listingId].isActive, "Listing is not active");
        _;
    }
    
    modifier onlyListingOwner(uint256 _listingId) {
        require(listings[_listingId].seller == msg.sender, "Not the listing owner");
        _;
    }

    /**
     * @dev List energy for sale
     * @param _amount Amount of energy in kWh
     * @param _pricePerKWh Price per kWh in wei
     */
    function listEnergy(uint256 _amount, uint256 _pricePerKWh) external {
        require(_amount > 0, "Amount must be greater than 0");
        require(_pricePerKWh > 0, "Price must be greater than 0");
        
        uint256 listingId = nextListingId++;
        
        listings[listingId] = EnergyListing({
            id: listingId,
            seller: msg.sender,
            amount: _amount,
            pricePerKWh: _pricePerKWh,
            isActive: true,
            timestamp: block.timestamp
        });
        
        userListings[msg.sender].push(listingId);
        
        emit EnergyListed(listingId, msg.sender, _amount, _pricePerKWh);
    }

    /**
     * @dev Purchase energy from a listing
     * @param _listingId ID of the listing to purchase from
     * @param _amount Amount of energy to purchase
     */
    function purchaseEnergy(uint256 _listingId, uint256 _amount) 
        external 
        payable 
        onlyActiveListing(_listingId) 
    {
        EnergyListing storage listing = listings[_listingId];
        
        require(_amount > 0, "Amount must be greater than 0");
        require(_amount <= listing.amount, "Not enough energy available");
        require(msg.sender != listing.seller, "Cannot buy your own energy");
        
        uint256 totalPrice = _amount * listing.pricePerKWh;
        require(msg.value >= totalPrice, "Insufficient payment");
        
        // Update listing
        listing.amount -= _amount;
        if (listing.amount == 0) {
            listing.isActive = false;
        }
        
        // Record transaction
        uint256 transactionId = nextTransactionId++;
        transactions.push(EnergyTransaction({
            listingId: _listingId,
            buyer: msg.sender,
            seller: listing.seller,
            amount: _amount,
            totalPrice: totalPrice,
            timestamp: block.timestamp
        }));
        
        userTransactions[msg.sender].push(transactionId - 1);
        userTransactions[listing.seller].push(transactionId - 1);
        
        // Transfer payment to seller
        payable(listing.seller).transfer(totalPrice);
        
        // Refund excess payment
        if (msg.value > totalPrice) {
            payable(msg.sender).transfer(msg.value - totalPrice);
        }
        
        emit EnergyPurchased(
            _listingId,
            transactionId - 1,
            msg.sender,
            listing.seller,
            _amount,
            totalPrice
        );
    }

    /**
     * @dev Cancel an active listing
     * @param _listingId ID of the listing to cancel
     */
    function cancelListing(uint256 _listingId) 
        external 
        onlyListingOwner(_listingId) 
        onlyActiveListing(_listingId) 
    {
        listings[_listingId].isActive = false;
        emit ListingCancelled(_listingId);
    }

    /**
     * @dev Get all active listings
     */
    function getActiveListings() external view returns (EnergyListing[] memory) {
        uint256 activeCount = 0;
        
        // Count active listings
        for (uint256 i = 1; i < nextListingId; i++) {
            if (listings[i].isActive) {
                activeCount++;
            }
        }
        
        // Create array of active listings
        EnergyListing[] memory activeListings = new EnergyListing[](activeCount);
        uint256 index = 0;
        
        for (uint256 i = 1; i < nextListingId; i++) {
            if (listings[i].isActive) {
                activeListings[index] = listings[i];
                index++;
            }
        }
        
        return activeListings;
    }

    /**
     * @dev Get user's listings
     * @param _user Address of the user
     */
    function getUserListings(address _user) external view returns (uint256[] memory) {
        return userListings[_user];
    }

    /**
     * @dev Get user's transactions
     * @param _user Address of the user
     */
    function getUserTransactions(address _user) external view returns (uint256[] memory) {
        return userTransactions[_user];
    }

    /**
     * @dev Get transaction details
     * @param _transactionId ID of the transaction
     */
    function getTransaction(uint256 _transactionId) 
        external 
        view 
        returns (EnergyTransaction memory) 
    {
        require(_transactionId < transactions.length, "Transaction does not exist");
        return transactions[_transactionId];
    }

    /**
     * @dev Get total number of transactions
     */
    function getTotalTransactions() external view returns (uint256) {
        return transactions.length;
    }
}
