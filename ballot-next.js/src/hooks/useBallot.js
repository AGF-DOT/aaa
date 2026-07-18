import { useState, useCallback, useEffect } from 'react';
import { ballotService } from '../data/ballotService';
import { useWallet } from '../context/WalletContext';

export function useBallot(ballotAddress) {
  const { account } = useWallet();
  const [proposals, setProposals] = useState([]);
  const [voterInfo, setVoterInfo] = useState(null);
  const [chairperson, setChairperson] = useState(null);
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [transactionStatus, setTransactionStatus] = useState(null);

  const loadBallotData = useCallback(async () => {
    if (!ballotAddress) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const [proposalsData, chairpersonData, voterData] = await Promise.all([
        ballotService.getProposals(ballotAddress),
        ballotService.getChairperson(ballotAddress),
        account ? ballotService.getVoter(ballotAddress, account) : null,
      ]);
      
      setProposals(proposalsData);
      setChairperson(chairpersonData);
      setVoterInfo(voterData);
    } catch (err) {
      setError(err.message);
      console.error('Failed to load ballot data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [ballotAddress, account]);

  const loadResults = useCallback(async () => {
    if (!ballotAddress) return;
    
    try {
      const resultsData = await ballotService.getResults(ballotAddress);
      setResults(resultsData);
      return resultsData;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [ballotAddress]);

  const vote = useCallback(async (proposalId) => {
    setIsLoading(true);
    setError(null);
    setTransactionStatus('pending');
    
    try {
      const result = await ballotService.vote(ballotAddress, proposalId);
      
      if (result.success) {
        setTransactionStatus({ success: true, hash: result.hash });
        await loadBallotData();
        await loadResults();
      } else {
        setTransactionStatus({ success: false, error: result.error });
        setError(result.error);
      }
      
      return result;
    } catch (err) {
      setError(err.message);
      setTransactionStatus({ success: false, error: err.message });
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [ballotAddress, loadBallotData, loadResults]);

  const delegate = useCallback(async (delegateTo) => {
    setIsLoading(true);
    setError(null);
    setTransactionStatus('pending');
    
    try {
      const result = await ballotService.delegate(ballotAddress, delegateTo);
      
      if (result.success) {
        setTransactionStatus({ success: true, hash: result.hash });
        await loadBallotData();
      } else {
        setTransactionStatus({ success: false, error: result.error });
        setError(result.error);
      }
      
      return result;
    } catch (err) {
      setError(err.message);
      setTransactionStatus({ success: false, error: err.message });
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [ballotAddress, loadBallotData]);

  const giveRightToVote = useCallback(async (voterAddress) => {
    setIsLoading(true);
    setError(null);
    setTransactionStatus('pending');
    
    try {
      const result = await ballotService.giveRightToVote(ballotAddress, voterAddress);
      
      if (result.success) {
        setTransactionStatus({ success: true, hash: result.hash });
      } else {
        setTransactionStatus({ success: false, error: result.error });
        setError(result.error);
      }
      
      return result;
    } catch (err) {
      setError(err.message);
      setTransactionStatus({ success: false, error: err.message });
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [ballotAddress]);

  useEffect(() => {
    loadBallotData();
    loadResults();
  }, [loadBallotData, loadResults]);

  const getUserVoteStatus = useCallback(() => {
    if (!voterInfo) return 'unknown';
    if (voterInfo.weight === 0) return 'no_right';
    if (voterInfo.voted && voterInfo.delegate) return 'delegated';
    if (voterInfo.voted) return 'voted';
    return 'can_vote';
  }, [voterInfo]);

  return {
    proposals,
    voterInfo,
    chairperson,
    results,
    isLoading,
    error,
    transactionStatus,
    vote,
    delegate,
    giveRightToVote,
    getUserVoteStatus,
    reload: loadBallotData,
  };
}