// Web3 utility types and interfaces
export interface EnergyListing {
  id: number;
  seller: string;
  amount: number;
  pricePerKWh: number;
  isActive: boolean;
  timestamp: number;
}

export interface EnergyTransaction {
  listingId: number;
  buyer: string;
  seller: string;
  amount: number;
  totalPrice: number;
  timestamp: number;
}

export interface ContractConfig {
  address: string;
  abi: any[];
}

export interface WalletState {
  account: string | null;
  isConnected: boolean;
  chainId: number | null;
  balance: string | null;
}

export interface TransactionResult {
  hash: string;
  success: boolean;
  error?: string;
}

// Contract ABI for the EnergyTrading smart contract
export const ENERGY_TRADING_ABI = [
  // Events
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "name": "listingId", "type": "uint256"},
      {"indexed": true, "name": "seller", "type": "address"},
      {"indexed": false, "name": "amount", "type": "uint256"},
      {"indexed": false, "name": "pricePerKWh", "type": "uint256"}
    ],
    "name": "EnergyListed",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "name": "listingId", "type": "uint256"},
      {"indexed": true, "name": "transactionId", "type": "uint256"},
      {"indexed": true, "name": "buyer", "type": "address"},
      {"indexed": false, "name": "seller", "type": "address"},
      {"indexed": false, "name": "amount", "type": "uint256"},
      {"indexed": false, "name": "totalPrice", "type": "uint256"}
    ],
    "name": "EnergyPurchased",
    "type": "event"
  },
  // Functions
  {
    "inputs": [
      {"name": "_amount", "type": "uint256"},
      {"name": "_pricePerKWh", "type": "uint256"}
    ],
    "name": "listEnergy",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"name": "_listingId", "type": "uint256"},
      {"name": "_amount", "type": "uint256"}
    ],
    "name": "purchaseEnergy",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getActiveListings",
    "outputs": [
      {
        "components": [
          {"name": "id", "type": "uint256"},
          {"name": "seller", "type": "address"},
          {"name": "amount", "type": "uint256"},
          {"name": "pricePerKWh", "type": "uint256"},
          {"name": "isActive", "type": "bool"},
          {"name": "timestamp", "type": "uint256"}
        ],
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"name": "_user", "type": "address"}],
    "name": "getUserListings",
    "outputs": [{"name": "", "type": "uint256[]"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"name": "_transactionId", "type": "uint256"}],
    "name": "getTransaction",
    "outputs": [
      {
        "components": [
          {"name": "listingId", "type": "uint256"},
          {"name": "buyer", "type": "address"},
          {"name": "seller", "type": "address"},
          {"name": "amount", "type": "uint256"},
          {"name": "totalPrice", "type": "uint256"},
          {"name": "timestamp", "type": "uint256"}
        ],
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

// Network configurations
export const SUPPORTED_NETWORKS = {
  ETHEREUM_MAINNET: {
    chainId: 1,
    name: 'Ethereum Mainnet',
    rpcUrl: 'https://mainnet.infura.io/v3/',
    blockExplorer: 'https://etherscan.io'
  },
  POLYGON_MAINNET: {
    chainId: 137,
    name: 'Polygon Mainnet',
    rpcUrl: 'https://polygon-rpc.com',
    blockExplorer: 'https://polygonscan.com'
  },
  GOERLI_TESTNET: {
    chainId: 5,
    name: 'Goerli Testnet',
    rpcUrl: 'https://goerli.infura.io/v3/',
    blockExplorer: 'https://goerli.etherscan.io'
  },
  SEPOLIA_TESTNET: {
    chainId: 11155111,
    name: 'Sepolia Testnet',
    rpcUrl: 'https://sepolia.infura.io/v3/',
    blockExplorer: 'https://sepolia.etherscan.io'
  }
} as const;

export type NetworkName = keyof typeof SUPPORTED_NETWORKS;
