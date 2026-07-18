'use client';

import { useState, useEffect, use, useCallback } from 'react';
import { ArrowLeft, Vote, Users, Trophy, Loader2, AlertCircle, RefreshCw, Clock, Coins, Sparkles, ShieldCheck, ShieldX } from 'lucide-react';
import { VotePanel } from '../../../../components/ballot/VotePanel';
import { DelegationForm } from '../../../../components/ballot/DelegationForm';
import { ResultChart } from '../../../../components/ballot/ResultChart';
import { GrantRightsForm } from '../../../../components/ballot/GrantRightsForm';
import { RevokeRightsForm } from '../../../../components/ballot/RevokeRightsForm';
import { AIAnalyzer } from '../../../../components/ai/AIAnalyzer';
import { TransactionToast } from '../../../../components/ui/TransactionToast';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';
import { Card, CardBody } from '../../../../components/ui/Card';
import { formatAddress } from '../../../../lib/helpers';
import { factoryService } from '../../../../data/factoryService';
import { ballotService } from '../../../../data/ballotService';
import { useWallet } from '../../../../context/WalletContext';
import { parseContractError } from '../../../../lib/errors';
import { VOTING_TYPE_LABEL } from '../../../../lib/web3/contracts';
import { useAIProposal } from '../../../../hooks/useAIProposal';

export default function BallotDetailPage({ params }) {
  const { account } = useWallet();
  const { id: ballotAddress } = use(params);
  
  const [ballot, setBallot] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [voterInfo, setVoterInfo] = useState(null);
  const [chairperson, setChairperson] = useState(null);
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('vote');
  const [transactionStatus, setTransactionStatus] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [status, setStatus] = useState('loading'); // loading, pending, active, ended
  const [votingType, setVotingType] = useState(0);
  const [erc20Token, setErc20Token] = useState(null);
  const [erc721Token, setErc721Token] = useState(null);
  const [votingWeight, setVotingWeight] = useState(0);
  const [hasVotingRights, setHasVotingRights] = useState(false);
  
  const {
    isAnalyzing: isAIAnalyzing,
    analysisResult: aiAnalysisResult,
    error: aiError,
    hasAnalyzed: hasAIAnalyzed,
    isAIEnabled,
    runAnalysis: runAIAnalysis,
    refreshAnalysis: refreshAIAnalysis,
  } = useAIProposal();
  
  const loadBallotData = useCallback(async () => {
    if (!ballotAddress) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const [description, creator, proposalsData, chairpersonData, resultsData, startTimeData, endTimeData, statusData, votingTypeData, erc20TokenData, erc721TokenData] = await Promise.all([
        factoryService.getBallotDescription(ballotAddress),
        factoryService.getBallotCreator(ballotAddress),
        ballotService.getProposals(ballotAddress),
        ballotService.getChairperson(ballotAddress),
        ballotService.getResults(ballotAddress),
        ballotService.getStartTime(ballotAddress),
        ballotService.getEndTime(ballotAddress),
        ballotService.isActive(ballotAddress),
        factoryService.getBallotVotingType(ballotAddress),
        factoryService.getBallotErc20Token(ballotAddress),
        factoryService.getBallotErc721Token(ballotAddress),
      ]);
      
      setBallot({ address: ballotAddress, description, creator });
      setProposals(proposalsData);
      setChairperson(chairpersonData);
      setResults(resultsData);
      setStartTime(startTimeData);
      setEndTime(endTimeData);
      setVotingType(votingTypeData);
      setErc20Token(erc20TokenData);
      setErc721Token(erc721TokenData);
      
      const now = Date.now();
      if (now < startTimeData) {
        setStatus('pending');
      } else if (now > endTimeData) {
        setStatus('ended');
      } else {
        setStatus('active');
      }
      
      if (account) {
        const [voterData, weight, rights] = await Promise.all([
          ballotService.getVoter(ballotAddress, account),
          ballotService.getVotingWeight(ballotAddress, account),
          ballotService.hasVotingRights(ballotAddress, account),
        ]);
        setVoterInfo(voterData);
        setVotingWeight(weight);
        setHasVotingRights(rights);
      } else {
        setVoterInfo(null);
        setVotingWeight(0);
        setHasVotingRights(false);
      }
    } catch (err) {
      const parsedError = parseContractError(err);
      setError(parsedError.message);
      console.error('Error loading ballot:', err);
    } finally {
      setIsLoading(false);
    }
  }, [ballotAddress, account]);
  
  const formatWeight = (weight, type) => {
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
    if (type === 1 || type === 3) {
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
  
  useEffect(() => {
    loadBallotData();
    
    // 只有在投票活跃时才自动刷新
    if (status === 'active') {
      const refreshInterval = setInterval(() => {
        loadBallotData();
      }, 60000); // 延长到 60 秒，减少跳动
      
      return () => {
        clearInterval(refreshInterval);
      };
    }
  }, [ballotAddress, account, status, loadBallotData]);
  
  useEffect(() => {
    if (!endTime) return;
    
    const updateCountdown = () => {
      const now = Date.now();
      const remaining = endTime - now;
      
      if (remaining <= 0) {
        setTimeRemaining(null);
        setStatus('ended');
        return;
      }
      
      const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
      const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
      
      // 只在值变化时才更新状态
      setTimeRemaining(prev => {
        const newValue = { days, hours, minutes, seconds };
        // 如果值相同，不更新（避免重渲染）
        if (prev && prev.days === days && prev.hours === hours && 
            prev.minutes === minutes && prev.seconds === seconds) {
          return prev;
        }
        return newValue;
      });
    };
    
    updateCountdown();
    const countdownInterval = setInterval(updateCountdown, 1000);
    
    return () => {
      clearInterval(countdownInterval);
    };
  }, [endTime]);
  
  const handleVote = async (proposalId) => {
    try {
      setError(null);
      setTransactionStatus('pending');
      
      const result = await ballotService.vote(ballotAddress, proposalId);
      
      if (result.success) {
        setTransactionStatus({ success: true, hash: result.hash });
        const updatedVoter = await ballotService.getVoter(ballotAddress, account);
        const updatedResults = await ballotService.getResults(ballotAddress);
        const updatedWeight = await ballotService.getVotingWeight(ballotAddress, account);
        setVoterInfo(updatedVoter);
        setResults(updatedResults);
        setVotingWeight(updatedWeight);
      } else {
        const parsedError = parseContractError(result.error);
        setTransactionStatus({ success: false, error: parsedError.message });
        setError(parsedError.message);
      }
    } catch (err) {
      const parsedError = parseContractError(err);
      setTransactionStatus({ success: false, error: parsedError.message });
      setError(parsedError.message);
    }
  };
  
  const handleDelegate = async (delegateTo) => {
    try {
      setError(null);
      setTransactionStatus('pending');
      
      const result = await ballotService.delegate(ballotAddress, delegateTo);
      
      if (result.success) {
        setTransactionStatus({ success: true, hash: result.hash });
        const updatedVoter = await ballotService.getVoter(ballotAddress, account);
        setVoterInfo(updatedVoter);
      } else {
        const parsedError = parseContractError(result.error);
        setTransactionStatus({ success: false, error: parsedError.message });
        setError(parsedError.message);
      }
    } catch (err) {
      const parsedError = parseContractError(err);
      setTransactionStatus({ success: false, error: parsedError.message });
      setError(parsedError.message);
    }
  };
  
  const handleGrantRightSuccess = () => {
    loadBallotData();
  };
  
  const handleRevokeRightSuccess = () => {
    loadBallotData();
  };
  
  const handleRefresh = () => {
    loadBallotData();
  };
  
  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }
  
  const totalVotes = results?.totalVotes || 0;
  const isChairperson = account?.toLowerCase() === chairperson?.toLowerCase();
  const votingTypeName = VOTING_TYPE_LABEL[votingType] || 'Unknown';
  
  const getVotingTypeBadge = () => {
    switch (votingType) {
      case 1: // ERC20
        return <Badge variant="secondary" className="flex items-center gap-1"><Coins className="w-3 h-3" />{votingTypeName}</Badge>;
      case 2: // ERC721
        return <Badge variant="outline" className="flex items-center gap-1"><Sparkles className="w-3 h-3" />{votingTypeName}</Badge>;
      case 3: // ERC20_ERC721
        return <Badge className="flex items-center gap-1"><Coins className="w-3 h-3" />{votingTypeName}</Badge>;
      default: // STANDARD
        return <Badge variant="ghost">{votingTypeName}</Badge>;
    }
  };
  
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{ballot?.description}</h1>
            <p className="text-gray-600 mt-1">
              Contract: {formatAddress(ballotAddress)}
            </p>
          </div>
        </div>
        <Button 
          variant="outline" 
          onClick={handleRefresh}
          loading={isLoading}
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Vote className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{totalVotes}</p>
              <p className="text-sm text-gray-600">Total Votes</p>
            </div>
          </CardBody>
        </Card>
        
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{proposals?.length}</p>
              <p className="text-sm text-gray-600">Proposals</p>
            </div>
          </CardBody>
        </Card>
        
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Trophy className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {results?.winner?.name || '-'}
              </p>
              <p className="text-sm text-gray-600">Leading</p>
            </div>
          </CardBody>
        </Card>
        
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className={`p-3 rounded-lg ${hasVotingRights ? 'bg-green-100' : 'bg-gray-100'}`}>
              {hasVotingRights ? (
                <ShieldCheck className="w-6 h-6 text-green-600" />
              ) : (
                <ShieldX className="w-6 h-6 text-gray-400" />
              )}
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{formatWeight(votingWeight, votingType)}</p>
              <p className="text-sm text-gray-600">Your Voting Weight</p>
            </div>
          </CardBody>
        </Card>
      </div>
      
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <Badge variant={isChairperson ? 'success' : 'default'}>
          {isChairperson ? 'Chairperson' : 'Voter'}
        </Badge>
        <Badge 
          variant={status === 'active' ? 'success' : status === 'pending' ? 'warning' : 'danger'}
        >
          {status === 'active' ? 'Voting Active' : status === 'pending' ? 'Pending' : 'Ended'}
        </Badge>
        {getVotingTypeBadge()}
        {hasVotingRights ? (
          <Badge variant="success" className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" />
            Has Voting Rights
          </Badge>
        ) : (
          <Badge variant="outline" className="flex items-center gap-1">
            <ShieldX className="w-3 h-3" />
            No Voting Rights
          </Badge>
        )}
      </div>
      
      {votingType !== 0 && (
        <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-3">Voting Configuration</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {votingType === 1 || votingType === 3 ? (
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-blue-500" />
                <div>
                  <p className="text-xs text-gray-500">ERC20 Token</p>
                  <p className="text-sm font-medium">{formatAddress(erc20Token)}</p>
                </div>
              </div>
            ) : null}
            {votingType === 2 || votingType === 3 ? (
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-500" />
                <div>
                  <p className="text-xs text-gray-500">ERC721 Token</p>
                  <p className="text-sm font-medium">{formatAddress(erc721Token)}</p>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
      
      {status === 'active' && timeRemaining && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-blue-800">Time Remaining</span>
            </div>
            <div className="flex gap-2">
              <div className="text-center">
                <span className="text-2xl font-bold text-blue-600">{timeRemaining.days}</span>
                <span className="text-xs text-blue-500 block">days</span>
              </div>
              <span className="text-2xl font-bold text-blue-400">:</span>
              <div className="text-center">
                <span className="text-2xl font-bold text-blue-600">{String(timeRemaining.hours).padStart(2, '0')}</span>
                <span className="text-xs text-blue-500 block">hrs</span>
              </div>
              <span className="text-2xl font-bold text-blue-400">:</span>
              <div className="text-center">
                <span className="text-2xl font-bold text-blue-600">{String(timeRemaining.minutes).padStart(2, '0')}</span>
                <span className="text-xs text-blue-500 block">min</span>
              </div>
              <span className="text-2xl font-bold text-blue-400">:</span>
              <div className="text-center">
                <span className="text-2xl font-bold text-blue-600">{String(timeRemaining.seconds).padStart(2, '0')}</span>
                <span className="text-xs text-blue-500 block">sec</span>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {status === 'pending' && startTime && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-yellow-600" />
            <span className="font-medium text-yellow-800">Voting starts at:</span>
            <span className="text-yellow-700">{new Date(startTime).toLocaleString()}</span>
          </div>
        </div>
      )}
      
      {status === 'ended' && endTime && (
        <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-gray-600" />
            <span className="font-medium text-gray-800">Voting ended at:</span>
            <span className="text-gray-700">{new Date(endTime).toLocaleString()}</span>
          </div>
        </div>
      )}
      
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <span className="text-red-700">{error}</span>
          </div>
        </div>
      )}
      
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-8">
          {[
            { id: 'vote', label: 'Vote' },
            { id: 'delegate', label: 'Delegate' },
            { id: 'grant', label: 'Grant Rights', showOnlyIfChairperson: true },
            { id: 'revoke', label: 'Revoke Rights', showOnlyIfChairperson: true },
            { id: 'results', label: 'Results' },
          ]
            .filter((tab) => !tab.showOnlyIfChairperson || isChairperson)
            .map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-2 font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
        </nav>
      </div>
      
      <AIAnalyzer
        ballot={ballot}
        proposals={proposals}
        totalVotes={totalVotes}
        votingType={votingType}
        timeRemaining={timeRemaining}
        isAnalyzing={isAIAnalyzing}
        analysisResult={aiAnalysisResult}
        error={aiError}
        hasAnalyzed={hasAIAnalyzed}
        isAIEnabled={isAIEnabled}
        onAnalyze={runAIAnalysis}
        onRefresh={() => refreshAIAnalysis({
          ballot,
          proposals,
          totalVotes,
          votingType,
          timeRemaining,
        })}
      />
      
      {activeTab === 'vote' && (
        <VotePanel 
          proposals={proposals}
          totalVotes={totalVotes}
          voterInfo={voterInfo}
          votingWeight={votingWeight}
          hasVotingRights={hasVotingRights}
          onVote={handleVote}
          isLoading={isLoading}
          error={error}
          votingType={votingType}
        />
      )}
      
      {activeTab === 'delegate' && (
        <DelegationForm 
          voterInfo={voterInfo}
          onDelegate={handleDelegate}
          isLoading={isLoading}
          error={error}
          votingType={votingType}
        />
      )}
      
      {activeTab === 'grant' && isChairperson && votingType === 0 && (
        <GrantRightsForm 
          ballotAddress={ballotAddress}
          onSuccess={handleGrantRightSuccess}
        />
      )}
      
      {activeTab === 'revoke' && isChairperson && votingType === 0 && (
        <RevokeRightsForm 
          ballotAddress={ballotAddress}
          onRevokeSuccess={handleRevokeRightSuccess}
        />
      )}
      
      {activeTab === 'results' && (
        <ResultChart 
          proposals={proposals}
          totalVotes={totalVotes}
          winnerIndex={results?.winnerIndex}
        />
      )}
      
      <TransactionToast 
        transaction={transactionStatus} 
        onClose={() => setTransactionStatus(null)} 
      />
    </div>
  );
}