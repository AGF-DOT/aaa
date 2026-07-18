import { ethers } from 'ethers';
import { getErrorMessage } from '../helpers';

export async function connectWallet() {
  if (!window.ethereum) {
    throw new Error('MetaMask is not installed');
  }

  try {
    const accounts = await window.ethereum.request({
      method: 'eth_requestAccounts',
    });
    return accounts[0];
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

export function getProvider() {
  if (!window.ethereum) {
    return null;
  }
  return new ethers.BrowserProvider(window.ethereum);
}

export async function getSigner(provider) {
  try {
    return await provider.getSigner();
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

export async function getChainId(provider) {
  try {
    const network = await provider.getNetwork();
    return network.chainId;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

export async function switchNetwork(chainId) {
  if (!window.ethereum) {
    throw new Error('MetaMask is not installed');
  }

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${chainId.toString(16)}` }],
    });
  } catch (error) {
    if (error.code === 4902) {
      throw new Error('Network not available in wallet');
    }
    throw new Error(getErrorMessage(error));
  }
}

export function createContract(address, abi, signerOrProvider) {
  return new ethers.Contract(address, abi, signerOrProvider);
}

export async function sendTransaction(contract, methodName, ...args) {
  try {
    if (!contract) {
      return {
        success: false,
        error: 'Contract instance is undefined',
      };
    }

    if (typeof contract[methodName] !== 'function') {
      return {
        success: false,
        error: `Method "${methodName}" not found on contract`,
      };
    }

    const tx = await contract[methodName](...args);
    const receipt = await tx.wait();
    return {
      success: true,
      hash: receipt.hash,
      receipt,
    };
  } catch (error) {
    return {
      success: false,
      error: getErrorMessage(error),
    };
  }
}

export async function callContract(contract, methodName, ...args) {
  try {
    if (!contract) {
      return {
        success: false,
        error: 'Contract instance is undefined',
      };
    }

    if (typeof contract[methodName] !== 'function') {
      return {
        success: false,
        error: `Method "${methodName}" not found on contract`,
      };
    }

    console.log('Calling contract method:', methodName, 'with args:', args);
    console.log('Contract address:', contract[methodName]);
    const result = await contract[methodName](...args);
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    return {
      success: false,
      error: getErrorMessage(error),
    };
  }
}

export function listenForEvent(contract, eventName, callback) {
  contract.on(eventName, (...args) => {
    callback(args);
  });
  
  return () => {
    contract.removeListener(eventName, callback);
  };
}

export function encodeProposalNames(names) {
  return names.map(name => ethers.encodeBytes32String(name));
}

export function decodeProposalName(bytes32) {
  return ethers.decodeBytes32String(bytes32);
}