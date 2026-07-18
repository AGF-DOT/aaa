'use client';

import { useState } from 'react';
import { Vote, CheckCircle, AlertCircle, Coins, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { ProposalList } from './ProposalList';
import { Badge } from '../ui/Badge';
import { VOTING_TYPE_LABEL } from '../../lib/web3/contracts';

export function VotePanel({ 
  proposals, 
  totalVotes, 
  voterInfo, 
  votingWeight,
  hasVotingRights,
  onVote, 
  isLoading, 
  error,
  votingType
}) {
  const [selectedProposal, setSelectedProposal] = useState(null);
  
  const formatVotingWeight = (weight) => {
    if (!weight) return '0';
    
    // 处理科学计数法格式（如 "1e+22"）
    let weightStr = String(weight);
    
    // 纯字符串处理科学计数法，避免数字运算导致精度问题
    const sciMatch = weightStr.match(/^([\d.]+)[eE]([+-]?\d+)$/);
    if (sciMatch) {
      const base = sciMatch[1];
      const exponent = parseInt(sciMatch[2]);
      
      // 分离整数和小数部分
      let integerPart = base.includes('.') ? base.split('.')[0] : base;
      let decimalPart = base.includes('.') ? base.split('.')[1] : '';
      
      // 移除前导零
      integerPart = integerPart.replace(/^0+/, '') || '0';
      
      // 计算总位数
      const totalDigits = integerPart.length + decimalPart.length;
      
      if (exponent >= totalDigits) {
        // 指数足够大，直接在末尾加零
        weightStr = integerPart + decimalPart + '0'.repeat(exponent - totalDigits);
      } else if (exponent >= integerPart.length) {
        // 指数在小数部分范围内
        const takeFromDecimal = exponent - integerPart.length;
        weightStr = integerPart + decimalPart.slice(0, takeFromDecimal) + decimalPart.slice(takeFromDecimal);
      } else {
        // 指数在整数部分范围内
        weightStr = integerPart.slice(0, exponent) + integerPart.slice(exponent) + decimalPart;
      }
    }
    
    // 转换为 BigInt（处理可能的小数点）
    let weightBigInt = BigInt(weightStr.replace('.', ''));
    
    // 对于 ERC20，需要除以 10^18
    if (votingType === 1 || votingType === 3) {
      const decimals = BigInt('1000000000000000000'); // 10^18 as BigInt
      const whole = weightBigInt / decimals;
      const remainder = weightBigInt % decimals;
      if (remainder === 0n) {
        return whole.toString();
      }
      return `${whole.toString()}.${remainder.toString().padStart(18, '0').slice(0, 4)}`;
    }
    return weightBigInt.toString();
  };
  
  const canVote = hasVotingRights && !voterInfo?.voted;
  const hasVoted = voterInfo?.voted && !voterInfo?.delegate;
  const hasDelegated = voterInfo?.voted && voterInfo?.delegate;
  
  const handleVote = async () => {
    if (selectedProposal !== null && onVote) {
      await onVote(selectedProposal);
    }
  };
  
  const votingTypeName = VOTING_TYPE_LABEL[votingType] || 'Unknown';
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">
          <Vote className="w-6 h-6 inline-block mr-2" />
          Vote
        </h2>
        
        <div className="flex items-center gap-2">
          {votingType !== 0 && (
            <Badge variant="outline">{votingTypeName}</Badge>
          )}
          
          {hasVoted && (
            <Badge variant="success">Already Voted</Badge>
          )}
          
          {hasDelegated && (
            <Badge variant="warning">Delegated</Badge>
          )}
          
          {!hasVotingRights && voterInfo && (
            <Badge variant="danger">No Voting Rights</Badge>
          )}
        </div>
      </div>
      
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <span className="text-sm text-red-700">{error}</span>
        </div>
      )}
      
      {votingWeight > 0 && (
        <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {votingType === 1 ? (
                <Coins className="w-5 h-5 text-blue-500" />
              ) : votingType === 2 ? (
                <Sparkles className="w-5 h-5 text-purple-500" />
              ) : votingType === 3 ? (
                <div className="flex gap-1">
                  <Coins className="w-5 h-5 text-blue-500" />
                  <Sparkles className="w-5 h-5 text-purple-500" />
                </div>
              ) : (
                <Vote className="w-5 h-5 text-gray-500" />
              )}
              <span className="text-sm text-gray-600">Your Voting Weight</span>
            </div>
            <span className="text-2xl font-bold text-gray-900">{formatVotingWeight(votingWeight)}</span>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {votingType === 1 && 'Based on your ERC20 token balance'}
            {votingType === 2 && 'Based on your ERC721 NFT holdings'}
            {votingType === 3 && 'Combined weight from ERC20 tokens and ERC721 NFTs'}
            {votingType === 0 && 'Manually granted voting weight'}
          </p>
        </div>
      )}
      
      {!hasVotingRights && voterInfo && (
        <div className="flex items-center gap-2 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-orange-500" />
          <span className="text-sm text-orange-700">
            {votingType === 1 && 'You need to hold ERC20 tokens to vote'}
            {votingType === 2 && 'You need to hold ERC721 NFTs to vote'}
            {votingType === 3 && 'You need to hold both ERC20 tokens and ERC721 NFTs to vote'}
            {votingType === 0 && 'The chairperson has not granted you voting rights'}
          </span>
        </div>
      )}
      
      <ProposalList 
        proposals={proposals}
        totalVotes={totalVotes}
        selectedId={selectedProposal}
        onSelect={canVote ? setSelectedProposal : undefined}
      />
      
      {canVote && (
        <Button 
          onClick={handleVote}
          disabled={selectedProposal === null || isLoading}
          loading={isLoading}
          className="w-full"
        >
          {selectedProposal === null ? 'Select a proposal first' : 'Confirm Vote'}
        </Button>
      )}
      
      {hasVoted && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
          <CheckCircle className="w-5 h-5 text-green-500" />
          <span className="text-sm text-green-700">
            You voted for: {proposals?.find(p => p.id === voterInfo?.vote)?.name || 'Unknown'}
          </span>
        </div>
      )}
      
      {hasDelegated && (
        <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <Vote className="w-5 h-5 text-yellow-500" />
          <span className="text-sm text-yellow-700">
            You delegated your vote to another address
          </span>
        </div>
      )}
    </div>
  );
}