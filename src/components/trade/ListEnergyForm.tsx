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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BorderBeam } from '@/components/ui/border-beam';
import { useWeb3 } from '@/lib/web3/Web3Context';
import { listEnergyOnBlockchain, ethToWei } from '@/lib/web3/utils';
import { Loader2, Zap, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

const ListEnergyForm: React.FC = () => {
  const { walletState, refreshListings } = useWeb3();
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!walletState.isConnected) {
      setError('Please connect your wallet first');
      return;
    }

    const amountNum = parseFloat(amount);
    const priceNum = parseFloat(price);

    if (isNaN(amountNum) || amountNum <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (isNaN(priceNum) || priceNum <= 0) {
      setError('Please enter a valid price');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await listEnergyOnBlockchain(amountNum, priceNum);
      
      if (result.success) {
        alert(`Energy listed successfully! Transaction: ${result.hash}`);
        setAmount('');
        setPrice('');
        // Refresh listings to show the new one
        await refreshListings();
      } else {
        setError(`Transaction failed: ${result.error}`);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculateTotalValue = () => {
    const amountNum = parseFloat(amount);
    const priceNum = parseFloat(price);
    
    if (isNaN(amountNum) || isNaN(priceNum)) {
      return '0';
    }
    
    return (amountNum * priceNum).toFixed(6);
  };

  return (
    <Card className="relative overflow-hidden">
      <BorderBeam />
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          List Your Energy
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!walletState.isConnected ? (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Connect your wallet to list energy for sale
            </AlertDescription>
          </Alert>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="amount">Amount (kWh)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="Enter amount in kWh"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>
            
            <div>
              <Label htmlFor="price">Price (ETH/kWh)</Label>
              <Input
                id="price"
                type="number"
                step="0.0001"
                min="0.0001"
                placeholder="Enter price per kWh"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>

            {amount && price && (
              <div className="rounded-lg bg-muted p-3">
                <p className="text-sm font-medium">Total Value</p>
                <p className="text-lg font-semibold text-primary">
                  {calculateTotalValue()} ETH
                </p>
                <p className="text-xs text-muted-foreground">
                  ({amount} kWh × {price} ETH/kWh)
                </p>
              </div>
            )}

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button 
              type="submit" 
              className="w-full"
              disabled={isSubmitting || !walletState.isConnected}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Listing Energy...
                </>
              ) : (
                'List Energy'
              )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
};

export default ListEnergyForm;
