import { getBallotFactoryContract, VOTING_TYPE } from '../lib/web3/contracts';
import { callContract, sendTransaction } from '../lib/web3/utils';

function toNumber(value) {
  if (typeof value === 'number') {
    return value;
  } else if (value && typeof value.toNumber === 'function') {
    return value.toNumber();
  } else if (typeof value === 'bigint') {
    return Number(value);
  }
  return 0;
}

export function createFactoryService(provider) {
  return {
    async createBallot(proposalNames, description, startTime, endTime, signer, votingType = VOTING_TYPE.STANDARD, erc20Token = '0x0000000000000000000000000000000000000000', erc721Token = '0x0000000000000000000000000000000000000000') {
      const contract = getBallotFactoryContract(signer);
      const { ethers } = await import('ethers');
      const encodedNames = proposalNames.map(name => ethers.encodeBytes32String(name));
      
      if (votingType === VOTING_TYPE.STANDARD) {
        return sendTransaction(contract, 'createBallot', encodedNames, description, startTime, endTime);
      } else {
        return sendTransaction(contract, 'createBallotWithToken', encodedNames, description, startTime, endTime, votingType, erc20Token, erc721Token);
      }
    },

    async getBallotCount() {
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallotCount');
      
      if (result.success) {
        return toNumber(result.data);
      }
      throw new Error(result.error);
    },

    async getBallot(index) {
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallot', index);
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    },

    async getAllBallots() {
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getAllBallots');
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    },

    async getBallotInfo(index) {
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallotInfo', index);
      
      if (result.success) {
        return {
          ballotAddress: result.data[0],
          description: result.data[1],
          creator: result.data[2],
          votingType: toNumber(result.data[3]),
          erc20Token: result.data[4],
          erc721Token: result.data[5],
        };
      }
      throw new Error(result.error);
    },

    async getBallotDescription(ballotAddress) {
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallotDescription', ballotAddress);
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    },

    async getBallotCreator(ballotAddress) {
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallotCreator', ballotAddress);
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    },

    async getBallotVotingType(ballotAddress) {
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallotVotingType', ballotAddress);
      
      if (result.success) {
        return toNumber(result.data);
      }
      throw new Error(result.error);
    },

    async getBallotErc20Token(ballotAddress) {
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallotErc20Token', ballotAddress);
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    },

    async getBallotErc721Token(ballotAddress) {
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallotErc721Token', ballotAddress);
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    },

    async getAllBallotsWithInfo() {
      const count = await this.getBallotCount();
      const ballots = [];
      
      for (let i = 0; i < count; i++) {
        const info = await this.getBallotInfo(i);
        ballots.push(info);
      }
      
      return ballots;
    },
  };
}

export const factoryService = {
  async createBallot(proposalNames, description, startTime, endTime, votingType = VOTING_TYPE.STANDARD, erc20Token = '0x0000000000000000000000000000000000000000', erc721Token = '0x0000000000000000000000000000000000000000') {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = getBallotFactoryContract(signer);
      const encodedNames = proposalNames.map(name => ethers.encodeBytes32String(name));
      
      if (votingType === VOTING_TYPE.STANDARD) {
        return sendTransaction(contract, 'createBallot', encodedNames, description, startTime, endTime);
      } else {
        return sendTransaction(contract, 'createBallotWithToken', encodedNames, description, startTime, endTime, votingType, erc20Token, erc721Token);
      }
    }
    throw new Error('Ethereum provider not available');
  },

  async getBallotCount() {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallotCount');
      
      if (result.success) {
        return toNumber(result.data);
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getBallot(index) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallot', index);
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getAllBallots() {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getAllBallots');
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getBallotInfo(index) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallotInfo', index);
      
      if (result.success) {
        return {
          ballotAddress: result.data[0],
          description: result.data[1],
          creator: result.data[2],
          votingType: toNumber(result.data[3]),
          erc20Token: result.data[4],
          erc721Token: result.data[5],
        };
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getBallotDescription(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallotDescription', ballotAddress);
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getBallotCreator(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallotCreator', ballotAddress);
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getBallotVotingType(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallotVotingType', ballotAddress);
      
      if (result.success) {
        return toNumber(result.data);
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getBallotErc20Token(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallotErc20Token', ballotAddress);
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getBallotErc721Token(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotFactoryContract(provider);
      const result = await callContract(contract, 'getBallotErc721Token', ballotAddress);
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getAllBallotsWithInfo() {
    const count = await this.getBallotCount();
    const ballots = [];
    
    for (let i = 0; i < count; i++) {
      const info = await this.getBallotInfo(i);
      ballots.push(info);
    }
    
    return ballots;
  },
};