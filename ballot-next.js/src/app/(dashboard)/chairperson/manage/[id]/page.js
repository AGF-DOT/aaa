'use client';

import { useState, useEffect, use } from 'react';
import { ArrowLeft, Users, Vote, Plus, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '../../../../../components/ui/Button';
import { Card, CardBody } from '../../../../../components/ui/Card';
import { Input } from '../../../../../components/ui/Input';
import { Badge } from '../../../../../components/ui/Badge';
import { formatAddress } from '../../../../../lib/helpers';
import { factoryService } from '../../../../../data/factoryService';
import { ballotService } from '../../../../../data/ballotService';
import { useWallet } from '../../../../../context/WalletContext';

export default function ManageBallotPage({ params }) {
  const { account } = useWallet();
  const { id: ballotAddress } = use(params);
  
  const [ballot, setBallot] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [voters, setVoters] = useState([]);
  const [chairperson, setChairperson] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [grantAddress, setGrantAddress] = useState('');
  const [grantLoading, setGrantLoading] = useState(false);
  const [grantSuccess, setGrantSuccess] = useState(false);
  
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const [description, creator, proposalsData, chairpersonData] = await Promise.all([
          factoryService.getBallotDescription(ballotAddress),
          factoryService.getBallotCreator(ballotAddress),
          ballotService.getProposals(ballotAddress),
          ballotService.getChairperson(ballotAddress),
        ]);
        
        setBallot({ address: ballotAddress, description, creator });
        setProposals(proposalsData);
        setChairperson(chairpersonData);
      } catch (err) {
        setError('Failed to load ballot data');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, [ballotAddress]);
  
  const handleGrantRightToVote = async () => {
    if (!grantAddress.trim()) return;
    
    try {
      setGrantLoading(true);
      setError(null);
      
      const result = await ballotService.giveRightToVote(ballotAddress, grantAddress);
      
      if (result.success) {
        setGrantSuccess(true);
        setGrantAddress('');
        setTimeout(() => setGrantSuccess(false), 3000);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setGrantLoading(false);
    }
  };
  
  const isChairperson = account?.toLowerCase() === chairperson?.toLowerCase();
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Error</h3>
        <p className="text-gray-600">{error}</p>
      </div>
    );
  }
  
  if (!isChairperson) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <AlertCircle className="w-16 h-16 text-yellow-500 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h3>
        <p className="text-gray-600">You are not the chairperson of this ballot</p>
      </div>
    );
  }
  
  const totalVotes = proposals.reduce((sum, p) => sum + p.voteCount, 0);
  
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => window.history.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Ballot</h1>
          <p className="text-gray-600 mt-1">
            Contract: {formatAddress(ballotAddress)}
          </p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
              <p className="text-2xl font-bold text-gray-900">{proposals.length}</p>
              <p className="text-sm text-gray-600">Proposals</p>
            </div>
          </CardBody>
        </Card>
      </div>
      
      <Card>
        <CardBody className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">
            <Users className="w-5 h-5 inline-block mr-2" />
            Grant Voting Rights
          </h2>
          
          <p className="text-sm text-gray-600">
            As the chairperson, you can grant voting rights to other addresses.
          </p>
          
          <div className="flex gap-4">
            <Input
              placeholder="0x..."
              value={grantAddress}
              onChange={(e) => setGrantAddress(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={handleGrantRightToVote}
              disabled={!grantAddress || grantLoading}
              loading={grantLoading}
            >
              <Plus className="w-4 h-4 mr-2" />
              Grant Right
            </Button>
          </div>
          
          {grantSuccess && (
            <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="text-green-700">Voting rights granted successfully!</span>
            </div>
          )}
          
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <span className="text-red-700">{error}</span>
            </div>
          )}
        </CardBody>
      </Card>
      
      <Card>
        <CardBody>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Proposal Details</h2>
          
          <div className="space-y-4">
            {proposals.map((proposal) => (
              <div key={proposal.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">{proposal.name}</h3>
                </div>
                <Badge variant="primary">
                  {proposal.voteCount} votes
                </Badge>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}