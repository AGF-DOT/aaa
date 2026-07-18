'use client';

import { useState } from 'react';
import { Users, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export function DelegationForm({ voterInfo, onDelegate, isLoading, error }) {
  const [delegateAddress, setDelegateAddress] = useState('');
  const [submitted, setSubmitted] = useState(false);
  
  const canDelegate = voterInfo?.weight > 0 && !voterInfo?.voted;
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (delegateAddress && onDelegate) {
      const result = await onDelegate(delegateAddress);
      if (result?.success) {
        setSubmitted(true);
      }
    }
  };
  
  if (!canDelegate) {
    return (
      <div className="p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2 text-gray-500">
          <Users className="w-5 h-5" />
          <span>You cannot delegate at this time</span>
        </div>
      </div>
    );
  }
  
  if (submitted) {
    return (
      <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg">
        <CheckCircle className="w-5 h-5 text-green-500" />
        <span className="text-green-700">Delegation successful!</span>
      </div>
    );
  }
  
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-900">
        <Users className="w-6 h-6 inline-block mr-2" />
        Delegate Your Vote
      </h2>
      
      <p className="text-sm text-gray-600">
        Delegate your voting rights to another address. The delegate will vote on your behalf.
      </p>
      
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <span className="text-sm text-red-700">{error}</span>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Delegate Address"
          type="text"
          placeholder="0x..."
          value={delegateAddress}
          onChange={(e) => setDelegateAddress(e.target.value)}
          required
        />
        
        <Button 
          type="submit" 
          disabled={!delegateAddress || isLoading}
          loading={isLoading}
          className="w-full"
        >
          Delegate Vote
        </Button>
      </form>
    </div>
  );
}