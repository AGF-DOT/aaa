'use client';

import { useState, useEffect } from 'react';
import { Vote, TrendingUp, Users, ArrowRight, Loader2, Wallet, Network, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { BallotCard } from '../../components/ballot/BallotCard';
import { factoryService } from '../../data/factoryService';
import { ballotService } from '../../data/ballotService';
import { useWallet } from '../../context/WalletContext';
import { formatAddress } from '../../lib/helpers';

export default function Home() {
  const { isConnected, connect, account, provider, isLoading: walletLoading, chainId } = useWallet();
  const [ballots, setBallots] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userVoteStatus, setUserVoteStatus] = useState([]);
  const [networkName, setNetworkName] = useState('Unknown');
  
  const getNetworkName = (chainId) => {
    const networks = {
      1: 'Mainnet',
      5: 'Goerli',
      1337: 'Hardhat',
      31337: 'Localhost',
    };
    return networks[chainId] || `Chain ${chainId}`;
  };
  
  useEffect(() => {
    if (chainId) {
      setNetworkName(getNetworkName(chainId));
    }
  }, [chainId]);
  
  useEffect(() => {
    const loadData = async () => {
      if (walletLoading) {
        return;
      }
      
      if (!isConnected) {
        setIsLoading(false);
        return;
      }
      
      try {
        const ballotAddresses = await factoryService.getAllBallots();
        
        const ballotDetails = await Promise.all(
          ballotAddresses.map(async (address) => {
            const [description, creator, proposals, results] = await Promise.all([
              factoryService.getBallotDescription(address),
              factoryService.getBallotCreator(address),
              ballotService.getProposals(address),
              ballotService.getResults(address),
            ]);
            
            let userStatus = null;
            if (account) {
              try {
                const voter = await ballotService.getVoter(address, account);
                userStatus = {
                  hasRight: voter.weight > 0,
                  hasVoted: voter.voted,
                  hasDelegated: voter.delegate !== null,
                  vote: voter.vote,
                  delegate: voter.delegate,
                };
              } catch {
                userStatus = null;
              }
            }
            
            return {
              address,
              description,
              creator,
              proposals,
              totalVotes: results.totalVotes,
              winner: results.winner,
              userStatus,
            };
          })
        );
        
        setBallots(ballotDetails);
        
        const statusCounts = ballotDetails.reduce((acc, ballot) => {
          if (!ballot.userStatus) return acc;
          if (ballot.userStatus.hasVoted && !ballot.userStatus.hasDelegated) acc.voted++;
          else if (ballot.userStatus.hasDelegated) acc.delegated++;
          else if (ballot.userStatus.hasRight) acc.canVote++;
          else acc.noRight++;
          return acc;
        }, { voted: 0, delegated: 0, canVote: 0, noRight: 0 });
        
        setUserVoteStatus(statusCounts);
      } catch (err) {
        setError('Failed to load ballots. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, [isConnected, walletLoading, account]);
  
  const stats = [
    { label: 'Active Ballots', value: ballots.length, icon: Vote, color: 'bg-blue-100 text-blue-600' },
    { label: 'Total Votes', value: ballots.reduce((sum, b) => sum + b.totalVotes, 0), icon: TrendingUp, color: 'bg-green-100 text-green-600' },
    { label: 'Proposals', value: ballots.reduce((sum, b) => sum + b.proposals.length, 0), icon: Users, color: 'bg-purple-100 text-purple-600' },
  ];
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isConnected && (
          <div className="mb-8 p-4 bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-gray-900">{formatAddress(account)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Network className="w-5 h-5 text-green-600" />
                  <span className="text-gray-600">{networkName}</span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant={userVoteStatus.canVote > 0 ? 'warning' : 'default'}>
                  <Clock className="w-3 h-3 mr-1" />
                  Can Vote: {userVoteStatus.canVote}
                </Badge>
                <Badge variant="success">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Voted: {userVoteStatus.voted}
                </Badge>
                <Badge variant="secondary">
                  Delegated: {userVoteStatus.delegated}
                </Badge>
                {userVoteStatus.noRight > 0 && (
                  <Badge variant="danger">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    No Right: {userVoteStatus.noRight}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        )}
        
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
            <Vote className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Decentralized Voting System
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Secure, transparent, and immutable voting on the blockchain. 
            Create ballots, vote, and delegate with confidence.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" href="/ballots">
              Explore Ballots
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button size="lg" variant="secondary" href="/dashboard/chairperson">
              Create a Ballot
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardBody className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg ${stat.color.split(' ')[0]}`}>
                    <Icon className={`w-6 h-6 ${stat.color.split(' ')[1]}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-sm text-gray-600">{stat.label}</p>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
        
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-gray-900">Latest Ballots</h2>
            <Button variant="ghost" href="/ballots">
              View All
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : !isConnected ? (
            <div className="text-center py-12">
              <Wallet className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Connect Wallet to View Ballots</h3>
              <p className="text-gray-600 mb-4">Connect your wallet to explore available ballots and check your voting status</p>
              <Button onClick={connect}>
                <Wallet className="w-4 h-4 mr-2" />
                Connect Wallet
              </Button>
            </div>
          ) : error ? (
            <div className="text-center py-12 text-gray-500">
              <Vote className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>{error}</p>
            </div>
          ) : ballots.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Vote className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No ballots created yet. Be the first!</p>
              <Button href="/dashboard/chairperson" className="mt-4">
                Create Your First Ballot
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ballots.map((ballot) => (
                <BallotCard 
                  key={ballot.address} 
                  ballot={ballot} 
                  onClick={() => window.location.href = `/ballots/${ballot.address}`}
                />
              ))}
            </div>
          )}
        </section>
      </section>
    </div>
  );
}