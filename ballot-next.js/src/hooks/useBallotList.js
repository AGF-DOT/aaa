import { useState, useCallback, useEffect } from 'react';
import { factoryService } from '../data/factoryService';
import { ballotService } from '../data/ballotService';

export function useBallotList() {
  const [ballots, setBallots] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadBallots = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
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
      return ballotDetails;
    } catch (err) {
      setError(err.message);
      console.error('Failed to load ballot list:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refresh = useCallback(() => {
    loadBallots();
  }, [loadBallots]);

  useEffect(() => {
    loadBallots();
  }, [loadBallots]);

  return {
    ballots,
    isLoading,
    error,
    refresh,
  };
}