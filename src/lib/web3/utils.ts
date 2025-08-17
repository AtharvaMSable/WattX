/**
 * Web3 utility functions for blockchain interactions
 */

import { WalletState, TransactionResult, EnergyListing } from './types';

// Mock implementation for Web3 functionality
// In a real implementation, you would use ethers.js or web3.js

/**
 * Check if MetaMask is installed
 */
export const isMetaMaskInstalled = (): boolean => {
  return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
};

/**
 * Connect to MetaMask wallet
 */
export const connectWallet = async (): Promise<WalletState> => {
  try {
    if (!isMetaMaskInstalled()) {
      throw new Error('MetaMask is not installed');
    }

    // Request account access
    const accounts = await window.ethereum!.request({
      method: 'eth_requestAccounts',
    });

    if (accounts.length === 0) {
      throw new Error('No accounts found');
    }

    // Get network information
    const chainId = await window.ethereum!.request({
      method: 'eth_chainId',
    });

    // Get balance
    const balance = await window.ethereum!.request({
      method: 'eth_getBalance',
      params: [accounts[0], 'latest'],
    });

    return {
      account: accounts[0],
      isConnected: true,
      chainId: parseInt(chainId, 16),
      balance: balance,
    };
  } catch (error) {
    console.error('Error connecting wallet:', error);
    throw error;
  }
};

/**
 * Disconnect wallet
 */
export const disconnectWallet = (): WalletState => {
  return {
    account: null,
    isConnected: false,
    chainId: null,
    balance: null,
  };
};

/**
 * Get current wallet state
 */
export const getWalletState = async (): Promise<WalletState> => {
  try {
    if (!isMetaMaskInstalled()) {
      return disconnectWallet();
    }

    const accounts = await window.ethereum!.request({
      method: 'eth_accounts',
    });

    if (accounts.length === 0) {
      return disconnectWallet();
    }

    const chainId = await window.ethereum!.request({
      method: 'eth_chainId',
    });

    const balance = await window.ethereum!.request({
      method: 'eth_getBalance',
      params: [accounts[0], 'latest'],
    });

    return {
      account: accounts[0],
      isConnected: true,
      chainId: parseInt(chainId, 16),
      balance: balance,
    };
  } catch (error) {
    console.error('Error getting wallet state:', error);
    return disconnectWallet();
  }
};

/**
 * Format Ethereum address for display
 */
export const formatAddress = (address: string): string => {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

/**
 * Format ETH amount from wei
 */
export const formatEthAmount = (wei: string): string => {
  try {
    // Convert wei to ETH (1 ETH = 10^18 wei)
    const eth = parseInt(wei, 16) / Math.pow(10, 18);
    return eth.toFixed(4);
  } catch (error) {
    return '0.0000';
  }
};

/**
 * Convert ETH to wei
 */
export const ethToWei = (eth: number): string => {
  return (eth * Math.pow(10, 18)).toString();
};

/**
 * Switch to a specific network
 */
export const switchNetwork = async (chainId: number): Promise<boolean> => {
  try {
    await window.ethereum!.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${chainId.toString(16)}` }],
    });
    return true;
  } catch (error) {
    console.error('Error switching network:', error);
    return false;
  }
};

/**
 * Mock function to simulate smart contract interaction
 * In a real implementation, this would use ethers.js Contract instance
 */
export const listEnergyOnBlockchain = async (
  amount: number,
  pricePerKWh: number
): Promise<TransactionResult> => {
  try {
    // Mock transaction simulation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const mockHash = `0x${Math.random().toString(16).substr(2, 64)}`;
    
    return {
      hash: mockHash,
      success: true,
    };
  } catch (error) {
    return {
      hash: '',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

/**
 * Mock function to simulate energy purchase
 */
export const purchaseEnergyFromBlockchain = async (
  listingId: number,
  amount: number,
  totalPrice: number
): Promise<TransactionResult> => {
  try {
    // Mock transaction simulation
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const mockHash = `0x${Math.random().toString(16).substr(2, 64)}`;
    
    return {
      hash: mockHash,
      success: true,
    };
  } catch (error) {
    return {
      hash: '',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

/**
 * Mock function to get energy listings from blockchain
 */
export const getEnergyListingsFromBlockchain = async (): Promise<EnergyListing[]> => {
  // Mock data - in real implementation, this would call the smart contract
  return [
    {
      id: 1,
      seller: '0x1234567890abcdef1234567890abcdef12345678',
      amount: 100,
      pricePerKWh: 0.05 * Math.pow(10, 18), // 0.05 ETH in wei
      isActive: true,
      timestamp: Date.now() - 3600000, // 1 hour ago
    },
    {
      id: 2,
      seller: '0x8765432109876543210987654321098765432109',
      amount: 50,
      pricePerKWh: 0.06 * Math.pow(10, 18), // 0.06 ETH in wei
      isActive: true,
      timestamp: Date.now() - 7200000, // 2 hours ago
    },
    {
      id: 3,
      seller: '0x2468135792468135792468135792468135792468',
      amount: 200,
      pricePerKWh: 0.04 * Math.pow(10, 18), // 0.04 ETH in wei
      isActive: true,
      timestamp: Date.now() - 10800000, // 3 hours ago
    },
  ];
};

// Declare global ethereum object for TypeScript
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>;
      on: (event: string, callback: (...args: any[]) => void) => void;
      removeListener: (event: string, callback: (...args: any[]) => void) => void;
    };
  }
}
