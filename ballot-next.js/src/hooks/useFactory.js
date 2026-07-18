import { useState, useCallback } from 'react';
import { factoryService } from '../data/factoryService';

export function useFactory() {
  const [ballots, setBallots] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadBallots = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const allBallots = await factoryService.getAllBallotsWithInfo();
      setBallots(allBallots);
      return allBallots;
    } catch (err) {
      setError(err.message);
      console.error('Failed to load ballots:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createBallot = useCallback(async (proposalNames, description) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await factoryService.createBallot(proposalNames, description);
      
      if (result.success) {
        await loadBallots();
      } else {
        setError(result.error);
      }
      
      return result;
    } catch (err) {
      setError(err.message);
      console.error('Failed to create ballot:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [loadBallots]);

  const getBallotInfo = useCallback(async (index) => {
    try {
      return await factoryService.getBallotInfo(index);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const getBallotDescription = useCallback(async (ballotAddress) => {
    try {
      return await factoryService.getBallotDescription(ballotAddress);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const getBallotCreator = useCallback(async (ballotAddress) => {
    try {
      return await factoryService.getBallotCreator(ballotAddress);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  return {
    ballots,
    isLoading,
    error,
    loadBallots,
    createBallot,
    getBallotInfo,
    getBallotDescription,
    getBallotCreator,
  };
}