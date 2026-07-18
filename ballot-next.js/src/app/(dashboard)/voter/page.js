'use client';

import { useState, useEffect } from 'react';
import { Vote, CheckCircle, Clock, Loader2 } from 'lucide-react';
import { Card, CardBody } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { formatAddress } from '../../../lib/helpers';
import { factoryService } from '../../../data/factoryService';
import { ballotService } from '../../../data/ballotService';
import { useWallet } from '../../../context/WalletContext';

export default function VoterPage() {
  const { account } = useWallet();
  const [ballots, setBallots] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const loadBallots = async () => {
      try {
        const ballotAddresses = await factoryService.getAllBallots();
        
        const voterBallots = await Promise.all(
          ballotAddresses.map(async (address) => {
            const [description, creator, proposals, results, voterInfo] = await Promise.all([
              factoryService.getBallotDescription(address),
              factoryService.getBallotCreator(address),
              ballotService.getProposals(address),
              ballotService.getResults(address),
              ballotService.getVoter(address, account),
            ]);
            
            return {
              address,
              description,
              creator,
              proposals,
              totalVotes: results.totalVotes,
              winner: results.winner,
              voterInfo,
            };
          })
        );
        
        setBallots(voterBallots);
      } catch (err) {
        console.error('Failed to load ballots:', err);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadBallots();
  }, [account]);
  
  const getVoteStatus = (voterInfo) => {
    if (!voterInfo) return { status: 'unknown', label: 'Unknown' };
    if (voterInfo.weight === 0) return { status: 'no_right', label: 'No Rights' };
    if (voterInfo.voted && voterInfo.delegate) return { status: 'delegated', label: 'Delegated' };
    if (voterInfo.voted) return { status: 'voted', label: 'Voted' };
    return { status: 'can_vote', label: 'Can Vote' };
  };
  
  const statusColors = {
    unknown: 'default',
    no_right: 'danger',
    delegated: 'warning',
    voted: 'success',
    can_vote: 'primary',
  };
  
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Voter Dashboard</h1>
        <p className="text-gray-600 mt-1">View ballots you can participate in</p>
      </div>
      
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : ballots.length === 0 ? (
        <Card>
          <CardBody className="text-center py-12">
            <Vote className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No ballots found</h3>
            <p className="text-gray-600">Check back later for available ballots</p>
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ballots.map((ballot) => {
            const voteStatus = getVoteStatus(ballot.voterInfo);
            
            return (
              <Card key={ballot.address} hover onClick={() => window.location.href = `/ballots/${ballot.address}`}>
                <CardBody className="space-y-4">
                  <div className="flex items-start justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                      {ballot.description}
                    </h3>
                    <Badge variant={statusColors[voteStatus.status]}>
                      {voteStatus.label}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-gray-500">
                    Created by: {formatAddress(ballot.creator)}
                  </p>
                  
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-gray-600">
                      {ballot.proposals?.length || 0} options
                    </span>
                    <span className="text-gray-600">
                      {ballot.totalVotes} votes
                    </span>
                  </div>
                  
                  {voteStatus.status === 'voted' && ballot.voterInfo?.vote !== undefined && (
                    <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-green-700">
                        Voted for: {ballot.proposals?.find(p => p.id === ballot.voterInfo.vote)?.name}
                      </span>
                    </div>
                  )}
                  
                  {voteStatus.status === 'can_vote' && (
                    <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                      <Clock className="w-4 h-4 text-blue-500" />
                      <span className="text-sm text-blue-700">You can vote in this ballot</span>
                    </div>
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}