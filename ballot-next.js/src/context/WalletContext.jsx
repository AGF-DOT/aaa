'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { connectWallet, getProvider, getSigner, getChainId } from '../lib/web3/utils';

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [chainId, setChainId] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const connect = useCallback(async () => {
    setIsLoading(true);
    try {
      const connectedAccount = await connectWallet();
      const providerInstance = getProvider();
      const signerInstance = await getSigner(providerInstance);
      const chainIdValue = await getChainId(providerInstance);
      
      setAccount(connectedAccount);
      setIsConnected(true);
      setProvider(providerInstance);
      setSigner(signerInstance);
      setChainId(chainIdValue);
      
      localStorage.setItem('ballot_wallet_connected', 'true');
    } catch (error) {
      console.error('Failed to connect wallet:', error);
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
    localStorage.removeItem('ballot_wallet_connected');
  }, []);

  useEffect(() => {
    const checkConnection = async () => {
      const wasConnected = localStorage.getItem('ballot_wallet_connected');
      if (wasConnected && window.ethereum) {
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
        } catch (error) {
          console.error('Auto-connect failed:', error);
          localStorage.removeItem('ballot_wallet_connected');
        }
      }
    };

    checkConnection();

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

  const value = {
    account,
    isConnected,
    chainId,
    provider,
    signer,
    isLoading,
    connect,
    disconnect,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}