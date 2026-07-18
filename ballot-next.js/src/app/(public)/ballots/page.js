'use client';

import { useState, useEffect } from 'react';
import { Vote, Search, Filter, Loader2, AlertTriangle } from 'lucide-react';
import { BallotCard } from '../../../components/ballot/BallotCard';
import { factoryService } from '../../../data/factoryService';
import { ballotService } from '../../../data/ballotService';
import { useWallet } from '../../../context/WalletContext';

export default function BallotsPage() {
  const [ballots, setBallots] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);
  const { isConnected, connect } = useWallet();
  
  useEffect(() => {
    const loadBallots = async () => {
      // 重置状态
      setIsLoading(true);
      setError(null);
      
      if (!isConnected) {
        setError('Please connect your wallet to view ballots');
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
            
            return {
              address,
              description,
              creator,
              proposals,
              totalVotes: results.totalVotes,
              winner: results.winner,
            };
          })
        );
        
        setBallots(ballotDetails);
      } catch (err) {
        console.error('Failed to load ballots:', err);
        setError('Failed to load ballots. Please check your wallet connection and network.');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadBallots();
  }, [isConnected]);
  
  const filteredBallots = ballots.filter((ballot) =>
    ballot.description.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">All Ballots</h1>
          <p className="text-gray-600 mt-1">
            {ballots.length} ballots found
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search ballots..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>
      </div>
      
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <AlertTriangle className="w-16 h-16 mx-auto text-yellow-500 mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Error</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          {!isConnected && (
            <button
              onClick={connect}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Connect Wallet
            </button>
          )}
        </div>
      ) : filteredBallots.length === 0 ? (
        <div className="text-center py-12">
          <Vote className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No ballots found</h3>
          <p className="text-gray-600">
            {searchTerm ? 'No ballots match your search' : 'No ballots have been created yet'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBallots.map((ballot) => (
            <BallotCard 
              key={ballot.address} 
              ballot={ballot} 
              onClick={() => window.location.href = `/ballots/${ballot.address}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}