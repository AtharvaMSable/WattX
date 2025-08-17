'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { useUser, useClerk } from '@clerk/nextjs';
import { useWeb3 } from '@/lib/web3/Web3Context';
import { formatAddress, formatEthAmount } from '@/lib/web3/utils';
import { SUPPORTED_NETWORKS } from '@/lib/web3/types';
import { Wallet, ExternalLink, Copy, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export const WalletButton: React.FC = () => {
  const { user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const { walletState, connectWallet, disconnectWallet } = useWeb3();
  const [copied, setCopied] = useState(false);
  const [isClient, setIsClient] = useState(false);

  // Handle client-side hydration
  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleConnectWallet = () => {
    if (!user) {
      // If no user is logged in, redirect to sign-up page
      router.push('/sign-up');
    } else {
      // If user is logged in, connect MetaMask
      connectWallet();
    }
  };

  const handleSignOut = () => {
    disconnectWallet();
    signOut();
  };

  const handleCopyAddress = () => {
    if (walletState.account) {
      navigator.clipboard.writeText(walletState.account);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getNetworkName = (chainId: number | null) => {
    if (!chainId) return 'Unknown Network';
    
    const network = Object.values(SUPPORTED_NETWORKS).find(
      network => network.chainId === chainId
    );
    
    return network ? network.name : `Chain ID: ${chainId}`;
  };

  const getExplorerUrl = (chainId: number | null, address: string) => {
    if (!chainId || !address) return '#';
    
    const network = Object.values(SUPPORTED_NETWORKS).find(
      network => network.chainId === chainId
    );
    
    return network ? `${network.blockExplorer}/address/${address}` : '#';
  };

  // Prevent hydration mismatch by showing a generic button on server
  if (!isClient) {
    return (
      <Button disabled className="flex items-center gap-2">
        <Wallet className="h-4 w-4" />
        Connect Wallet
      </Button>
    );
  }

  // If user is not authenticated with Clerk, show connect button
  if (!user) {
    return (
      <Button 
        onClick={handleConnectWallet}
        className="flex items-center gap-2"
      >
        <Wallet className="h-4 w-4" />
        Connect Wallet
      </Button>
    );
  }

  // If user is authenticated but wallet not connected
  if (!walletState.isConnected) {
    return (
      <Button 
        onClick={connectWallet}
        className="flex items-center gap-2"
      >
        <Wallet className="h-4 w-4" />
        Connect MetaMask
      </Button>
    );
  }

  // User is authenticated and wallet is connected - show combined interface
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <Wallet className="h-4 w-4" />
          {user.firstName || formatAddress(walletState.account || '')}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Account & Wallet Details</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {/* User Account Information */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Account</label>
            <div className="text-sm">
              <p className="font-medium">{user.firstName} {user.lastName}</p>
              <p className="text-muted-foreground">{user.primaryEmailAddress?.emailAddress}</p>
            </div>
          </div>

          {/* Wallet Address */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Wallet Address</label>
            <div className="flex items-center space-x-2">
              <code className="flex-1 rounded bg-muted px-2 py-1 text-xs">
                {walletState.account}
              </code>
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopyAddress}
                className="shrink-0"
              >
                {copied ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Balance */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Balance</label>
            <div className="text-2xl font-bold">
              {formatEthAmount(walletState.balance || '0')} ETH
            </div>
          </div>

          {/* Network */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Network</label>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
                {getNetworkName(walletState.chainId)}
              </span>
              {walletState.account && (
                <Button
                  size="sm"
                  variant="ghost"
                  asChild
                  className="h-8 px-2"
                >
                  <a
                    href={getExplorerUrl(walletState.chainId, walletState.account)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1"
                  >
                    <ExternalLink className="h-3 w-3" />
                    Explorer
                  </a>
                </Button>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-2 pt-4">
            <Button
              variant="outline"
              onClick={disconnectWallet}
              className="flex-1"
            >
              Disconnect Wallet
            </Button>
            <Button
              variant="destructive"
              onClick={handleSignOut}
              className="flex-1"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
