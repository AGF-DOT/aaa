import { ethers } from 'ethers';
import { CHAIN_IDS } from '../constants';

let provider = null;
let signer = null;

export function getEthereumProvider() {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('Ethereum provider not found');
  }
  
  if (!provider) {
    provider = new ethers.BrowserProvider(window.ethereum);
  }
  
  return provider;
}

export async function getCurrentSigner() {
  if (signer) {
    return signer;
  }
  
  const provider = getEthereumProvider();
  signer = await provider.getSigner();
  return signer;
}

export async function getCurrentAccount() {
  const provider = getEthereumProvider();
  const signer = await provider.getSigner();
  return signer.getAddress();
}

export async function getCurrentChainId() {
  const provider = getEthereumProvider();
  const network = await provider.getNetwork();
  return network.chainId;
}

export function isSupportedChain(chainId) {
  return Object.values(CHAIN_IDS).includes(chainId);
}

export function getDefaultChainId() {
  return CHAIN_IDS.MONAD_TESTNET;
}

export async function ensureCorrectChain(desiredChainId = CHAIN_IDS.MONAD_TESTNET) {
  const currentChainId = await getCurrentChainId();
  
  if (currentChainId !== desiredChainId) {
    await switchToChain(desiredChainId);
  }
  
  return currentChainId;
}

async function switchToChain(chainId) {
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${chainId.toString(16)}` }],
    });
  } catch (error) {
    if (error.code === 4902) {
      await addChain(chainId);
    } else {
      throw error;
    }
  }
}

async function addChain(chainId) {
  const chainConfig = getChainConfig(chainId);
  
  await window.ethereum.request({
    method: 'wallet_addEthereumChain',
    params: [chainConfig],
  });
}

function getChainConfig(chainId) {
  const configs = {
    [CHAIN_IDS.GOERLI]: {
      chainId: `0x${CHAIN_IDS.GOERLI.toString(16)}`,
      chainName: 'Goerli Testnet',
      nativeCurrency: {
        name: 'Goerli ETH',
        symbol: 'ETH',
        decimals: 18,
      },
      rpcUrls: ['https://goerli.infura.io/v3/YOUR_INFURA_KEY'],
      blockExplorerUrls: ['https://goerli.etherscan.io'],
    },
    [CHAIN_IDS.MUMBAI]: {
      chainId: `0x${CHAIN_IDS.MUMBAI.toString(16)}`,
      chainName: 'Polygon Mumbai',
      nativeCurrency: {
        name: 'MATIC',
        symbol: 'MATIC',
        decimals: 18,
      },
      rpcUrls: ['https://polygon-mumbai.g.alchemy.com/v2/YOUR_ALCHEMY_KEY'],
      blockExplorerUrls: ['https://mumbai.polygonscan.com'],
    },
    [CHAIN_IDS.MONAD_TESTNET]: {
      chainId: `0x${CHAIN_IDS.MONAD_TESTNET.toString(16)}`,
      chainName: 'Monad Testnet',
      nativeCurrency: {
        name: 'Monad',
        symbol: 'MON',
        decimals: 18,
      },
      rpcUrls: ['https://testnet-rpc.monad.xyz'],
      blockExplorerUrls: ['https://testnet.monadscan.com'],
    },
    [CHAIN_IDS.MONAD_MAINNET]: {
      chainId: `0x${CHAIN_IDS.MONAD_MAINNET.toString(16)}`,
      chainName: 'Monad Mainnet',
      nativeCurrency: {
        name: 'Monad',
        symbol: 'MON',
        decimals: 18,
      },
      rpcUrls: ['https://rpc.monad.xyz'],
      blockExplorerUrls: ['https://monadscan.com'],
    },
  };
  
  return configs[chainId];
}

export function subscribeToChainChanges(callback) {
  if (window.ethereum) {
    window.ethereum.on('chainChanged', (chainId) => {
      const numericChainId = parseInt(chainId, 16);
      provider = null;
      signer = null;
      callback(numericChainId);
    });
    
    window.ethereum.on('accountsChanged', () => {
      signer = null;
      callback(null, true);
    });
  }
}

export function unsubscribeFromChainChanges() {
  if (window.ethereum) {
    window.ethereum.removeAllListeners('chainChanged');
    window.ethereum.removeAllListeners('accountsChanged');
  }
}