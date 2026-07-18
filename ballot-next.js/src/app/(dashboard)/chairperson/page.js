'use client';

import { useState, useEffect } from 'react';
import { Plus, Vote, Users, FileText, Loader2, Coins, Sparkles } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Card, CardBody } from '../../../components/ui/Card';
import { Modal } from '../../../components/ui/Modal';
import { Input, Textarea } from '../../../components/ui/Input';
import { Badge } from '../../../components/ui/Badge';
import { BallotCard } from '../../../components/ballot/BallotCard';
import { factoryService } from '../../../data/factoryService';
import { ballotService } from '../../../data/ballotService';
import { useWallet } from '../../../context/WalletContext';
import { VOTING_TYPE, VOTING_TYPE_LABEL } from '../../../lib/web3/contracts';

export default function ChairpersonPage() {
  const { account } = useWallet();
  const [ballots, setBallots] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [proposalNames, setProposalNames] = useState(['', '']);
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [votingType, setVotingType] = useState(VOTING_TYPE.STANDARD);
  const [erc20Token, setErc20Token] = useState('');
  const [erc721Token, setErc721Token] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const loadBallots = async () => {
    try {
      setIsLoading(true);
      const ballotAddresses = await factoryService.getAllBallots();
      
      const myBallots = [];
      for (const address of ballotAddresses) {
        const creator = await factoryService.getBallotCreator(address);
        if (creator.toLowerCase() === account.toLowerCase()) {
          const [description, proposals, results, votingType] = await Promise.all([
            factoryService.getBallotDescription(address),
            ballotService.getProposals(address),
            ballotService.getResults(address),
            factoryService.getBallotVotingType(address),
          ]);
          myBallots.push({
            address,
            description,
            creator,
            proposals,
            totalVotes: results.totalVotes,
            winner: results.winner,
            votingType,
          });
        }
      }
      
      setBallots(myBallots);
    } catch (err) {
      console.error('Failed to load ballots:', err);
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    loadBallots();
  }, []);
  
  const handleAddProposal = () => {
    setProposalNames([...proposalNames, '']);
  };
  
  const handleRemoveProposal = (index) => {
    if (proposalNames.length > 2) {
      setProposalNames(proposalNames.filter((_, i) => i !== index));
    }
  };
  
  const handleCreateBallot = async () => {
    if (!description.trim()) {
      setError('Please enter a description');
      return;
    }
    
    const validNames = proposalNames.filter(name => name.trim());
    if (validNames.length < 2) {
      setError('Please enter at least two proposals');
      return;
    }
    
    if (!startTime) {
      setError('Please select a start time');
      return;
    }
    
    if (!endTime) {
      setError('Please select an end time');
      return;
    }
    
    // ERC20或混合模式需要ERC20代币地址
    if ((votingType === VOTING_TYPE.ERC20 || votingType === VOTING_TYPE.ERC20_ERC721) && !erc20Token.trim()) {
      setError('Please enter ERC20 token address');
      return;
    }
    
    // ERC721或混合模式需要ERC721代币地址
    if ((votingType === VOTING_TYPE.ERC721 || votingType === VOTING_TYPE.ERC20_ERC721) && !erc721Token.trim()) {
      setError('Please enter ERC721 token address');
      return;
    }
    
    const startTimestamp = Math.floor(new Date(startTime).getTime() / 1000);
    const endTimestamp = Math.floor(new Date(endTime).getTime() / 1000);
    
    if (endTimestamp <= startTimestamp) {
      setError('End time must be after start time');
      return;
    }
    
    try {
      setCreateLoading(true);
      setError(null);
      
      const result = await factoryService.createBallot(
        validNames, 
        description, 
        startTimestamp, 
        endTimestamp,
        votingType,
        erc20Token.trim() || '0x0000000000000000000000000000000000000000',
        erc721Token.trim() || '0x0000000000000000000000000000000000000000'
      );
      
      if (result.success) {
        setShowCreateModal(false);
        setProposalNames(['', '']);
        setDescription('');
        setStartTime('');
        setEndTime('');
        setVotingType(VOTING_TYPE.STANDARD);
        setErc20Token('');
        setErc721Token('');
        await loadBallots();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCreateLoading(false);
    }
  };
  
  const needsErc20 = votingType === VOTING_TYPE.ERC20 || votingType === VOTING_TYPE.ERC20_ERC721;
  const needsErc721 = votingType === VOTING_TYPE.ERC721 || votingType === VOTING_TYPE.ERC20_ERC721;
  
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Chairperson Dashboard</h1>
          <p className="text-gray-600 mt-1">Create and manage your ballots</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Ballot
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Vote className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{ballots.length}</p>
              <p className="text-sm text-gray-600">Your Ballots</p>
            </div>
          </CardBody>
        </Card>
        
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {ballots.reduce((sum, b) => sum + b.proposals.length, 0)}
              </p>
              <p className="text-sm text-gray-600">Total Proposals</p>
            </div>
          </CardBody>
        </Card>
        
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <FileText className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {ballots.reduce((sum, b) => sum + b.totalVotes, 0)}
              </p>
              <p className="text-sm text-gray-600">Total Votes Received</p>
            </div>
          </CardBody>
        </Card>
      </div>
      
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">My Ballots</h2>
        
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : ballots.length === 0 ? (
          <Card>
            <CardBody className="text-center py-12">
              <Vote className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No ballots yet</h3>
              <p className="text-gray-600 mb-4">Create your first ballot to get started</p>
              <Button onClick={() => setShowCreateModal(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Ballot
              </Button>
            </CardBody>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ballots.map((ballot) => (
              <BallotCard 
                key={ballot.address} 
                ballot={ballot} 
                votingType={ballot.votingType}
                onClick={() => window.location.href = `/ballots/${ballot.address}`}
              />
            ))}
          </div>
        )}
      </div>
      
      <Modal 
        isOpen={showCreateModal} 
        onClose={() => {
          setShowCreateModal(false);
          setError(null);
        }}
        title="Create New Ballot"
      >
        <div className="space-y-4">
          <Textarea
            label="Description"
            placeholder="Describe what this ballot is about..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                min={startTime || new Date().toISOString().slice(0, 16)}
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Voting Type</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setVotingType(VOTING_TYPE.STANDARD)}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                  votingType === VOTING_TYPE.STANDARD
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                <Vote className="w-4 h-4" />
                <span className="text-sm font-medium">Standard</span>
              </button>
              <button
                type="button"
                onClick={() => setVotingType(VOTING_TYPE.ERC20)}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                  votingType === VOTING_TYPE.ERC20
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                <Coins className="w-4 h-4" />
                <span className="text-sm font-medium">ERC20 Token</span>
              </button>
              <button
                type="button"
                onClick={() => setVotingType(VOTING_TYPE.ERC721)}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                  votingType === VOTING_TYPE.ERC721
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-medium">ERC721 NFT</span>
              </button>
              <button
                type="button"
                onClick={() => setVotingType(VOTING_TYPE.ERC20_ERC721)}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                  votingType === VOTING_TYPE.ERC20_ERC721
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                <Coins className="w-4 h-4" />
                <span className="text-sm font-medium">Both (ERC20+ERC721)</span>
              </button>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              {votingType === VOTING_TYPE.STANDARD && 'Standard: Chairperson grants voting rights manually'}
              {votingType === VOTING_TYPE.ERC20 && 'ERC20: Voting weight equals token balance'}
              {votingType === VOTING_TYPE.ERC721 && 'ERC721: Only NFT holders can vote'}
              {votingType === VOTING_TYPE.ERC20_ERC721 && 'Both: Must hold both ERC20 tokens and ERC721 NFT'}
            </p>
          </div>
          
          {needsErc20 && (
            <Input
              label="ERC20 Token Address"
              placeholder="0x..."
              value={erc20Token}
              onChange={(e) => setErc20Token(e.target.value)}
            />
          )}
          
          {needsErc721 && (
            <Input
              label="ERC721 Token Address"
              placeholder="0x..."
              value={erc721Token}
              onChange={(e) => setErc721Token(e.target.value)}
            />
          )}
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-gray-700">Proposals</label>
              <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                onClick={handleAddProposal}
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Proposal
              </Button>
            </div>
            
            {proposalNames.map((name, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  placeholder={`Proposal ${index + 1}`}
                  value={name}
                  onChange={(e) => {
                    const newNames = [...proposalNames];
                    newNames[index] = e.target.value;
                    setProposalNames(newNames);
                  }}
                />
                {proposalNames.length > 2 && (
                  <button
                    onClick={() => handleRemoveProposal(index)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
          
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}
          
          <Button 
            onClick={handleCreateBallot} 
            disabled={createLoading}
            loading={createLoading}
            className="w-full"
          >
            Create Ballot
          </Button>
        </div>
      </Modal>
    </div>
  );
}