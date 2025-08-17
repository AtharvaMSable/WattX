'use client';

import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BorderBeam } from '@/components/ui/border-beam';
import { useWeb3 } from '@/lib/web3/Web3Context';
import { formatAddress, formatEthAmount, purchaseEnergyFromBlockchain } from '@/lib/web3/utils';
import { Loader2, Zap, Clock, User } from 'lucide-react';

const EnergyListings: React.FC = () => {
  const { energyListings, walletState, isLoading } = useWeb3();
  const [purchasingId, setPurchasingId] = useState<number | null>(null);

  const handlePurchase = async (listingId: number, amount: number, totalPrice: number) => {
    if (!walletState.isConnected) {
      alert('Please connect your wallet first');
      return;
    }

    setPurchasingId(listingId);
    try {
      const result = await purchaseEnergyFromBlockchain(listingId, amount, totalPrice);
      if (result.success) {
        alert(`Energy purchased successfully! Transaction: ${result.hash}`);
      } else {
        alert(`Transaction failed: ${result.error}`);
      }
    } catch (error) {
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setPurchasingId(null);
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading energy listings...</span>
      </div>
    );
  }

  if (energyListings.length === 0) {
    return (
      <div className="text-center py-8">
        <Zap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No energy listings available</p>
        <p className="text-sm text-muted-foreground">
          {walletState.isConnected 
            ? 'Be the first to list your energy!' 
            : 'Connect your wallet to view listings'
          }
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {energyListings.map((listing) => {
        const priceInEth = listing.pricePerKWh / Math.pow(10, 18);
        const totalPrice = priceInEth * listing.amount;
        const isPurchasing = purchasingId === listing.id;
        const isOwnListing = walletState.account === listing.seller;
        
        return (
          <Card key={listing.id} className="relative overflow-hidden">
            <BorderBeam />
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Energy Listing #{listing.id}
                </CardTitle>
                <Badge variant={listing.isActive ? "default" : "secondary"}>
                  {listing.isActive ? "Active" : "Sold"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>Seller: {formatAddress(listing.seller)}</span>
                {isOwnListing && (
                  <Badge variant="outline" className="ml-2">Your Listing</Badge>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Amount</p>
                  <p className="text-lg font-semibold">{listing.amount} kWh</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Price per kWh</p>
                  <p className="text-lg font-semibold">{priceInEth.toFixed(6)} ETH</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium">Total Price</p>
                <p className="text-xl font-bold text-primary">{totalPrice.toFixed(6)} ETH</p>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>Listed: {formatTimestamp(listing.timestamp)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full"
                onClick={() => handlePurchase(listing.id, listing.amount, totalPrice)}
                disabled={isPurchasing || !walletState.isConnected || isOwnListing || !listing.isActive}
              >
                {isPurchasing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : isOwnListing ? (
                  'Your Listing'
                ) : !walletState.isConnected ? (
                  'Connect Wallet to Buy'
                ) : !listing.isActive ? (
                  'Not Available'
                ) : (
                  `Buy Energy - ${totalPrice.toFixed(6)} ETH`
                )}
              </Button>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
};

export default EnergyListings;
