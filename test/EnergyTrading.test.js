const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("EnergyTrading", function () {
  let EnergyTrading;
  let energyTrading;
  let owner;
  let seller;
  let buyer;
  let addrs;

  beforeEach(async function () {
    // Get the ContractFactory and Signers here
    EnergyTrading = await ethers.getContractFactory("EnergyTrading");
    [owner, seller, buyer, ...addrs] = await ethers.getSigners();

    // Deploy a new contract for each test
    energyTrading = await EnergyTrading.deploy();
    await energyTrading.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should deploy successfully", async function () {
      expect(await energyTrading.getAddress()).to.be.properAddress;
    });

    it("Should initialize with correct values", async function () {
      expect(await energyTrading.nextListingId()).to.equal(1);
      expect(await energyTrading.nextTransactionId()).to.equal(1);
    });
  });

  describe("Energy Listing", function () {
    it("Should allow users to list energy", async function () {
      const amount = 100;
      const pricePerKWh = ethers.parseEther("0.05");

      await expect(energyTrading.connect(seller).listEnergy(amount, pricePerKWh))
        .to.emit(energyTrading, "EnergyListed")
        .withArgs(1, seller.address, amount, pricePerKWh);

      const listing = await energyTrading.listings(1);
      expect(listing.seller).to.equal(seller.address);
      expect(listing.amount).to.equal(amount);
      expect(listing.pricePerKWh).to.equal(pricePerKWh);
      expect(listing.isActive).to.be.true;
    });

    it("Should reject zero amount", async function () {
      const amount = 0;
      const pricePerKWh = ethers.parseEther("0.05");

      await expect(
        energyTrading.connect(seller).listEnergy(amount, pricePerKWh)
      ).to.be.revertedWith("Amount must be greater than 0");
    });

    it("Should reject zero price", async function () {
      const amount = 100;
      const pricePerKWh = 0;

      await expect(
        energyTrading.connect(seller).listEnergy(amount, pricePerKWh)
      ).to.be.revertedWith("Price must be greater than 0");
    });
  });

  describe("Energy Purchase", function () {
    beforeEach(async function () {
      // List energy before each purchase test
      const amount = 100;
      const pricePerKWh = ethers.parseEther("0.05");
      await energyTrading.connect(seller).listEnergy(amount, pricePerKWh);
    });

    it("Should allow users to purchase energy", async function () {
      const purchaseAmount = 50;
      const pricePerKWh = ethers.parseEther("0.05");
      const totalPrice = pricePerKWh * BigInt(purchaseAmount);

      await expect(
        energyTrading.connect(buyer).purchaseEnergy(1, purchaseAmount, {
          value: totalPrice
        })
      )
        .to.emit(energyTrading, "EnergyPurchased")
        .withArgs(1, 0, buyer.address, seller.address, purchaseAmount, totalPrice);

      const listing = await energyTrading.listings(1);
      expect(listing.amount).to.equal(50); // Remaining amount
      expect(listing.isActive).to.be.true;
    });

    it("Should deactivate listing when fully purchased", async function () {
      const purchaseAmount = 100;
      const pricePerKWh = ethers.parseEther("0.05");
      const totalPrice = pricePerKWh * BigInt(purchaseAmount);

      await energyTrading.connect(buyer).purchaseEnergy(1, purchaseAmount, {
        value: totalPrice
      });

      const listing = await energyTrading.listings(1);
      expect(listing.amount).to.equal(0);
      expect(listing.isActive).to.be.false;
    });

    it("Should reject insufficient payment", async function () {
      const purchaseAmount = 50;
      const insufficientPayment = ethers.parseEther("1.0"); // Less than required

      await expect(
        energyTrading.connect(buyer).purchaseEnergy(1, purchaseAmount, {
          value: insufficientPayment
        })
      ).to.be.revertedWith("Insufficient payment");
    });

    it("Should prevent self-purchase", async function () {
      const purchaseAmount = 50;
      const pricePerKWh = ethers.parseEther("0.05");
      const totalPrice = pricePerKWh * BigInt(purchaseAmount);

      await expect(
        energyTrading.connect(seller).purchaseEnergy(1, purchaseAmount, {
          value: totalPrice
        })
      ).to.be.revertedWith("Cannot buy your own energy");
    });

    it("Should refund excess payment", async function () {
      const purchaseAmount = 50;
      const pricePerKWh = ethers.parseEther("0.05");
      const totalPrice = pricePerKWh * BigInt(purchaseAmount);
      const excessPayment = totalPrice + ethers.parseEther("1.0");

      const initialBalance = await ethers.provider.getBalance(buyer.address);
      
      const tx = await energyTrading.connect(buyer).purchaseEnergy(1, purchaseAmount, {
        value: excessPayment
      });
      
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * tx.gasPrice;
      const finalBalance = await ethers.provider.getBalance(buyer.address);

      // Check that only the exact amount was deducted (plus gas)
      expect(initialBalance - finalBalance).to.equal(totalPrice + gasUsed);
    });
  });

  describe("Listing Management", function () {
    beforeEach(async function () {
      // List energy before each test
      const amount = 100;
      const pricePerKWh = ethers.parseEther("0.05");
      await energyTrading.connect(seller).listEnergy(amount, pricePerKWh);
    });

    it("Should allow listing owner to cancel", async function () {
      await expect(energyTrading.connect(seller).cancelListing(1))
        .to.emit(energyTrading, "ListingCancelled")
        .withArgs(1);

      const listing = await energyTrading.listings(1);
      expect(listing.isActive).to.be.false;
    });

    it("Should reject cancellation by non-owner", async function () {
      await expect(
        energyTrading.connect(buyer).cancelListing(1)
      ).to.be.revertedWith("Not the listing owner");
    });
  });

  describe("View Functions", function () {
    it("Should return active listings", async function () {
      // List multiple energies
      await energyTrading.connect(seller).listEnergy(100, ethers.parseEther("0.05"));
      await energyTrading.connect(addrs[0]).listEnergy(200, ethers.parseEther("0.06"));
      
      // Cancel one listing
      await energyTrading.connect(seller).cancelListing(1);

      const activeListings = await energyTrading.getActiveListings();
      expect(activeListings.length).to.equal(1);
      expect(activeListings[0].id).to.equal(2);
    });

    it("Should return user listings", async function () {
      await energyTrading.connect(seller).listEnergy(100, ethers.parseEther("0.05"));
      await energyTrading.connect(seller).listEnergy(200, ethers.parseEther("0.06"));

      const userListings = await energyTrading.getUserListings(seller.address);
      expect(userListings.length).to.equal(2);
      expect(userListings[0]).to.equal(1);
      expect(userListings[1]).to.equal(2);
    });

    it("Should track transaction count", async function () {
      await energyTrading.connect(seller).listEnergy(100, ethers.parseEther("0.05"));
      
      expect(await energyTrading.getTotalTransactions()).to.equal(0);
      
      await energyTrading.connect(buyer).purchaseEnergy(1, 50, {
        value: ethers.parseEther("2.5")
      });
      
      expect(await energyTrading.getTotalTransactions()).to.equal(1);
    });
  });
});
