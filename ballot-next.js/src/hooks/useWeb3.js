import { useState, useEffect, useCallback } from 'react';
import { connectWallet, getProvider, getSigner, getChainId, switchNetwork } from '../lib/web3/utils';
import { CHAIN_IDS } from '../lib/constants';

export function useWeb3() {
  const [account, setAccount] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [chainId, setChainId] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const connect = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const connectedAccount = await connectWallet();
      const providerInstance = getProvider();
      const signerInstance = await getSigner(providerInstance);
      const chainIdValue = await getChainId(providerInstance);
      
      if (chainIdValue !== CHAIN_IDS.GOERLI) {
        await switchNetwork(CHAIN_IDS.GOERLI);
      }
      
      setAccount(connectedAccount);
      setIsConnected(true);
      setProvider(providerInstance);
      setSigner(signerInstance);
      setChainId(CHAIN_IDS.GOERLI);
      
      localStorage.setItem('ballot_wallet_connected', 'true');
    } catch (err) {
      setError(err.message);
      console.error('Web3 connection error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAccount(null);
    setIsConnected(false);
    setChainId(null);
    setProvider(null);
    setSigner(null);
    setError(null);
    localStorage.removeItem('ballot_wallet_connected');
  }, []);

  useEffect(() => {
    const init = async () => {
      const storedConnected = localStorage.getItem('ballot_wallet_connected');
      
      if (storedConnected && window.ethereum) {
        try {
          const providerInstance = getProvider();
          const signerInstance = await getSigner(providerInstance);
          const connectedAccount = await signerInstance.getAddress();
          const chainIdValue = await getChainId(providerInstance);
          
          setAccount(connectedAccount);
          setIsConnected(true);
          setProvider(providerInstance);
          setSigner(signerInstance);
          setChainId(chainIdValue);
        } catch (err) {
          console.error('Auto-connect failed:', err);
          localStorage.removeItem('ballot_wallet_connected');
        }
      }
    };

    init();

    const handleAccountsChanged = (accounts) => {
      if (accounts.length > 0) {
        setAccount(accounts[0]);
      } else {
        disconnect();
      }
    };

    const handleChainChanged = (newChainId) => {
      setChainId(parseInt(newChainId, 16));
    };

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, [disconnect]);

  return {
    account,
    isConnected,
    chainId,
    provider,
    signer,
    isLoading,
    error,
    connect,
    disconnect,
    isOnCorrectChain: chainId === CHAIN_IDS.GOERLI,
  };
}