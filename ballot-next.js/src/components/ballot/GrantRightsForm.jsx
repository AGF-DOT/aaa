'use client';

import { useState } from 'react';
import { Shield, CheckCircle, AlertCircle, UserPlus } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { ballotService } from '../../data/ballotService';

export function GrantRightsForm({ ballotAddress, onSuccess }) {
  const [voterAddress, setVoterAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [grantedList, setGrantedList] = useState([]);

  const handleGrantRight = async () => {
    if (!voterAddress.trim()) {
      setError('Please enter a valid address');
      return;
    }

    // 验证地址格式
    if (!/^0x[a-fA-F0-9]{40}$/.test(voterAddress.trim())) {
      setError('Invalid Ethereum address format');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setSuccess(null);

      const result = await ballotService.giveRightToVote(ballotAddress, voterAddress.trim());

      if (result.success) {
        setSuccess(`Successfully granted voting rights to ${voterAddress.trim()}`);
        setGrantedList(prev => [...prev, voterAddress.trim()]);
        setVoterAddress('');
        
        if (onSuccess) {
          onSuccess();
        }
      } else {
        setError(result.error || 'Failed to grant voting rights');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckStatus = async () => {
    if (!voterAddress.trim()) {
      setError('Please enter an address to check');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const voter = await ballotService.getVoter(ballotAddress, voterAddress.trim());
      
      if (voter.weight > 0) {
        setSuccess(`Address ${voterAddress.trim()} already has voting rights (weight: ${voter.weight})`);
      } else {
        setError(`Address ${voterAddress.trim()} does not have voting rights yet`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">
          <Shield className="w-6 h-6 inline-block mr-2" />
          Grant Voting Rights
        </h2>
        <Badge variant="success">Chairperson Only</Badge>
      </div>

      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-700">
          <UserPlus className="w-4 h-4 inline-block mr-2" />
          As the chairperson, you can grant voting rights to any Ethereum address.
          Each address with voting rights can vote once.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <span className="text-sm text-red-700">{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
          <CheckCircle className="w-5 h-5 text-green-500" />
          <span className="text-sm text-green-700">{success}</span>
        </div>
      )}

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Address to Grant Voting Rights
          </label>
          <Input
            type="text"
            placeholder="0x1234...abcd"
            value={voterAddress}
            onChange={(e) => {
              setVoterAddress(e.target.value);
              setError(null);
              setSuccess(null);
            }}
            disabled={isLoading}
            className="font-mono text-sm"
          />
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleGrantRight}
            disabled={isLoading || !voterAddress.trim()}
            loading={isLoading}
            className="flex-1"
          >
            Grant Right
          </Button>
          <Button
            variant="outline"
            onClick={handleCheckStatus}
            disabled={isLoading || !voterAddress.trim()}
            className="flex-1"
          >
            Check Status
          </Button>
        </div>
      </div>

      {grantedList.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Recently Granted:</h3>
          <div className="flex flex-wrap gap-2">
            {grantedList.map((addr, index) => (
              <Badge key={index} variant="secondary" className="font-mono text-xs">
                {addr.slice(0, 10)}...{addr.slice(-4)}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
