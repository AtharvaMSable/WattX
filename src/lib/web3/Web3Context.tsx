'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { WalletState, EnergyListing } from './types';
import {
  connectWallet,
  disconnectWallet,
  getWalletState,
  getEnergyListingsFromBlockchain,
} from './utils';

interface Web3ContextType {
  walletState: WalletState;
  energyListings: EnergyListing[];
  isLoading: boolean;
  error: string | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  refreshListings: () => Promise<void>;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

interface Web3ProviderProps {
  children: ReactNode;
}

export const Web3Provider: React.FC<Web3ProviderProps> = ({ children }) => {
  const [walletState, setWalletState] = useState<WalletState>({
    account: null,
    isConnected: false,
    chainId: null,
    balance: null,
  });
  const [energyListings, setEnergyListings] = useState<EnergyListing[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize wallet state on component mount
  useEffect(() => {
    const initializeWallet = async () => {
      try {
        const state = await getWalletState();
        setWalletState(state);
      } catch (error) {
        console.error('Error initializing wallet:', error);
      }
    };

    initializeWallet();
  }, []);

  // Load energy listings on wallet connection
  useEffect(() => {
    if (walletState.isConnected) {
      refreshListings();
    }
  }, [walletState.isConnected]);

  // Listen for account changes
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          handleDisconnectWallet();
        } else {
          setWalletState(prev => ({
            ...prev,
            account: accounts[0],
          }));
        }
      };

      const handleChainChanged = (chainId: string) => {
        setWalletState(prev => ({
          ...prev,
          chainId: parseInt(chainId, 16),
        }));
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        if (window.ethereum) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
      };
    }
  }, []);

  const handleConnectWallet = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const state = await connectWallet();
      setWalletState(state);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to connect wallet');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnectWallet = () => {
    const state = disconnectWallet();
    setWalletState(state);
    setEnergyListings([]);
  };

  const refreshListings = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const listings = await getEnergyListingsFromBlockchain();
      setEnergyListings(listings);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to load listings');
    } finally {
      setIsLoading(false);
    }
  };

  const value: Web3ContextType = {
    walletState,
    energyListings,
    isLoading,
    error,
    connectWallet: handleConnectWallet,
    disconnectWallet: handleDisconnectWallet,
    refreshListings,
  };

  return (
    <Web3Context.Provider value={value}>
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = (): Web3ContextType => {
  const context = useContext(Web3Context);
  if (context === undefined) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};
