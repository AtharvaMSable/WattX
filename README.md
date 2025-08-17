# WattX - Decentralized Energy Trading Platform

WattX is a blockchain-based platform that enables decentralized energy trading, allowing users to buy, sell, and store energy through smart contracts. The platform leverages Web3 technology to create a transparent, secure, and efficient energy marketplace.

## 🚀 Features

### Core Functionality
- **Decentralized Energy Trading**: Buy and sell energy directly through smart contracts
- **Wallet Integration**: Connect MetaMask and other Web3 wallets
- **Real-time Listings**: View active energy listings with live pricing
- **Transparent Transactions**: All trades recorded on the blockchain
- **User-friendly Interface**: Modern, responsive design built with Next.js

### Blockchain Features
- **Smart Contract Integration**: Ethereum-based energy trading contracts
- **Multi-network Support**: Ethereum, Polygon, and testnets
- **Secure Transactions**: Non-custodial wallet interactions
- **Price Discovery**: Market-driven energy pricing

### Additional Features
- **User Authentication**: Clerk-based user management
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Dark Mode Support**: Built-in theme switching
- **Real-time Updates**: Live data synchronization

## 🛠️ Technology Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, Radix UI, Lucide Icons
- **Blockchain**: Ethereum, Smart Contracts (Solidity)
- **Web3**: MetaMask integration, Ethers.js compatible
- **Authentication**: Clerk
- **State Management**: React Context API
- **Animations**: Framer Motion

## 📋 Prerequisites

Before running this project, make sure you have:

- Node.js 18+ installed
- npm or yarn package manager
- MetaMask browser extension
- Git for version control

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/AtharvaMSable/WattX.git
cd WattX
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env.local` file in the root directory:

```env
# Clerk Authentication Keys
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here
CLERK_SECRET_KEY=your_clerk_secret_key_here

# Clerk URLs
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/trade
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/trade

# Application URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Blockchain Configuration (Optional)
NEXT_PUBLIC_ETHEREUM_RPC_URL=your_ethereum_rpc_url
NEXT_PUBLIC_CONTRACT_ADDRESS=your_smart_contract_address
```

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔧 Configuration

### Clerk Authentication Setup
1. Create a Clerk account at [clerk.dev](https://clerk.dev)
2. Create a new application
3. Copy the publishable and secret keys to your `.env.local` file

### MetaMask Setup
1. Install MetaMask browser extension
2. Create or import a wallet
3. Connect to your preferred network (Ethereum mainnet/testnet)

## 📁 Project Structure

```
WattX/
├── contracts/                 # Smart contracts
│   └── EnergyTrading.sol     # Main energy trading contract
├── src/
│   ├── app/                  # Next.js app directory
│   │   ├── (auth)/          # Authentication pages
│   │   ├── (dashboard)/     # Dashboard and trading pages
│   │   └── (marketing)/     # Landing pages
│   ├── components/          # React components
│   │   ├── trade/          # Trading-specific components
│   │   ├── ui/             # Reusable UI components
│   │   ├── web3/           # Web3 components
│   │   └── navigation/     # Navigation components
│   ├── lib/                # Utility libraries
│   │   └── web3/           # Web3 utilities and context
│   ├── constants/          # Application constants
│   ├── config/             # Configuration files
│   └── styles/             # Global styles
├── public/                 # Static assets
└── README.md
```

## 🌐 Smart Contract

The platform uses a Solidity smart contract (`EnergyTrading.sol`) that handles:

- Energy listing creation
- Energy purchases with ETH payments
- Listing management (cancel, update)
- Transaction history
- User portfolio tracking

### Key Contract Functions:
- `listEnergy(amount, pricePerKWh)`: List energy for sale
- `purchaseEnergy(listingId, amount)`: Buy energy from a listing
- `getActiveListings()`: Get all available energy listings
- `getUserListings(address)`: Get user's energy listings

## 🚀 Deployment

### Deploy to Vercel
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Smart Contract Deployment
1. Compile the contract using Hardhat or Remix
2. Deploy to your preferred network
3. Update contract address in environment variables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/AtharvaMSable/WattX/issues) page
2. Create a new issue with detailed information
3. Join our community discussions

## 👨‍💻 Author

**Atharva M Sable**
- GitHub: [@AtharvaMSable](https://github.com/AtharvaMSable)
- Repository: [WattX](https://github.com/AtharvaMSable/WattX)

## 🔮 Future Enhancements

- [ ] Integration with IoT devices for real-time energy monitoring
- [ ] Multi-token support (USDC, DAI, etc.)
- [ ] Energy storage marketplace
- [ ] Carbon credit trading
- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] Automated market making

## 🙏 Acknowledgments

- [Clerk](https://clerk.dev) for authentication
- [Radix UI](https://radix-ui.com) for UI components
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Next.js](https://nextjs.org) for the framework
- [Ethereum](https://ethereum.org) for blockchain infrastructure

---

**Built with ❤️ by [Atharva M Sable](https://github.com/AtharvaMSable) for a sustainable energy future**

🌟 **Star this repository if you found it helpful!** 🌟
