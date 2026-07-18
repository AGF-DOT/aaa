'use client';

import { useState } from 'react';
import { ShieldX, AlertCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export function RevokeRightsForm({ ballotAddress, onRevokeSuccess }) {
  const [voterAddress, setVoterAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!voterAddress) {
      setError('Please enter a voter address');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { ballotService } = await import('../../data/ballotService');
      const result = await ballotService.revokeRightToVote(ballotAddress, voterAddress);

      if (result.success) {
        setVoterAddress('');
        onRevokeSuccess?.();
      } else {
        setError(result.error || 'Failed to revoke voting rights');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Revoke Voting Rights</h2>
        <p className="text-gray-600">
          Remove voting rights from a voter (only available in Standard voting mode)
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <span className="text-red-700">{error}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Voter Address
          </label>
          <Input
            type="text"
            value={voterAddress}
            onChange={(e) => setVoterAddress(e.target.value)}
            placeholder="0x..."
            disabled={isLoading}
          />
          <p className="mt-2 text-sm text-gray-500">
            Enter the address of the voter whose rights you want to revoke
          </p>
        </div>

        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-2">Important Notes:</h4>
          <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
            <li>Only the chairperson can revoke voting rights</li>
            <li>Cannot revoke rights from voters who have already voted</li>
            <li>If the voter has delegated their vote, the delegation will be cancelled</li>
            <li>This action cannot be undone</li>
          </ul>
        </div>

        <Button 
          type="submit" 
          loading={isLoading}
          variant="primary"
          className="w-full"
        >
          <ShieldX className="w-4 h-4 mr-2" />
          Revoke Voting Rights
        </Button>
      </form>
    </div>
  );
}
