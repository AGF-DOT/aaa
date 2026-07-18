import { useEffect, useCallback, useState } from 'react';
import { getBallotContract } from '../lib/web3/contracts';

export function useBlockchainEvents(ballotAddress, signerOrProvider, eventTypes = []) {
  const [events, setEvents] = useState([]);
  const [isListening, setIsListening] = useState(false);

  const addEvent = useCallback((event) => {
    setEvents(prev => [event, ...prev].slice(0, 50));
  }, []);

  useEffect(() => {
    if (!ballotAddress || !signerOrProvider) return;

    const contract = getBallotContract(ballotAddress, signerOrProvider);
    let listeners = [];

    const setupListeners = async () => {
      setIsListening(true);

      if (eventTypes.includes('Voted') || eventTypes.length === 0) {
        const voteListener = contract.on('Voted', (voter, proposal, event) => {
          addEvent({
            type: 'Voted',
            voter,
            proposal: proposal.toNumber(),
            txHash: event.transactionHash,
            timestamp: new Date().toLocaleString(),
          });
        });
        listeners.push(voteListener);
      }

      if (eventTypes.includes('Delegated') || eventTypes.length === 0) {
        const delegateListener = contract.on('Delegated', (delegator, delegatee, event) => {
          addEvent({
            type: 'Delegated',
            delegator,
            delegatee,
            txHash: event.transactionHash,
            timestamp: new Date().toLocaleString(),
          });
        });
        listeners.push(delegateListener);
      }

      if (eventTypes.includes('VoterRegistered') || eventTypes.length === 0) {
        const registerListener = contract.on('VoterRegistered', (voter, event) => {
          addEvent({
            type: 'VoterRegistered',
            voter,
            txHash: event.transactionHash,
            timestamp: new Date().toLocaleString(),
          });
        });
        listeners.push(registerListener);
      }
    };

    setupListeners();

    return () => {
      listeners.forEach(listener => listener.remove());
      setIsListening(false);
    };
  }, [ballotAddress, signerOrProvider, eventTypes, addEvent]);

  return { events, isListening, addEvent };
}
