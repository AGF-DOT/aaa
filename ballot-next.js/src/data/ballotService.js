import { getBallotContract } from '../lib/web3/contracts';
import { callContract, sendTransaction } from '../lib/web3/utils';
import { parseBytes32String } from '../lib/helpers';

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

export function createBallotService(provider) {
  return {
    async getChairperson(ballotAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'chairperson');
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    },

    async getStartTime(ballotAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'startTime');
      
      if (result.success) {
        return toNumber(result.data) * 1000;
      }
      throw new Error(result.error);
    },

    async getEndTime(ballotAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'endTime');
      
      if (result.success) {
        return toNumber(result.data) * 1000;
      }
      throw new Error(result.error);
    },

    async getVotingType(ballotAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'votingType');
      
      if (result.success) {
        return toNumber(result.data);
      }
      throw new Error(result.error);
    },

    async getErc20Token(ballotAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'erc20Token');
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    },

    async getErc721Token(ballotAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'erc721Token');
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    },

    async getVotingWeight(ballotAddress, voterAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'getVotingWeight', voterAddress);
      
      if (result.success) {
        // 返回字符串以保持精度，避免科学计数法
        return BigInt(result.data).toString();
      }
      throw new Error(result.error);
    },

    async hasVotingRights(ballotAddress, voterAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'hasVotingRights', voterAddress);
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    },

    async revokeRightToVote(ballotAddress, voterAddress) {
      if (typeof window !== 'undefined' && window.ethereum) {
        const { ethers } = await import('ethers');
        const signer = await ethers.BrowserProvider(window.ethereum).getSigner();
        const contract = getBallotContract(ballotAddress, signer);
        const result = await callContract(contract, 'revokeRightToVote', voterAddress);
        
        if (result.success) {
          return { success: true, hash: result.hash };
        }
        return { success: false, error: result.error };
      }
      return { success: false, error: 'Ethereum provider not available' };
    },

    async isActive(ballotAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'isActive');
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    },

    async isPending(ballotAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'isPending');
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    },

    async isEnded(ballotAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'isEnded');
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    },

    async getProposals(ballotAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      
      const proposals = [];
      let i = 0;
      
      while (true) {
        try {
          const result = await callContract(contract, 'proposals', i);
          
          if (result.success) {
            const name = parseBytes32String(result.data[0]);
            if (!name) break;
            
            proposals.push({
              id: i,
              name,
              voteCount: toNumber(result.data[1]),
            });
            i++;
          } else {
            break;
          }
        } catch {
          break;
        }
      }
      
      return proposals;
    },

    async getVoter(ballotAddress, voterAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'voters', voterAddress);
      
      if (result.success) {
        return {
          address: voterAddress,
          weight: toNumber(result.data[0]),
          voted: result.data[1],
          delegate: result.data[2] === '0x0000000000000000000000000000000000000000' ? null : result.data[2],
          vote: result.data[1] ? toNumber(result.data[3]) : undefined,
        };
      }
      throw new Error(result.error);
    },

    async vote(ballotAddress, proposalId, signer) {
      const contract = getBallotContract(ballotAddress, signer);
      return sendTransaction(contract, 'vote', proposalId);
    },

    async delegate(ballotAddress, delegateTo, signer) {
      const contract = getBallotContract(ballotAddress, signer);
      return sendTransaction(contract, 'delegate', delegateTo);
    },

    async giveRightToVote(ballotAddress, voterAddress, signer) {
      const contract = getBallotContract(ballotAddress, signer);
      return sendTransaction(contract, 'giveRightToVote', voterAddress);
    },

    async winningProposal(ballotAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'winningProposal');
      
      if (result.success) {
        return result.data.toNumber();
      }
      throw new Error(result.error);
    },

    async winnerName(ballotAddress) {
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'winnerName');
      
      if (result.success) {
        return parseBytes32String(result.data);
      }
      throw new Error(result.error);
    },

    async getResults(ballotAddress) {
      const proposals = await this.getProposals(ballotAddress);
      const totalVotes = proposals.reduce((sum, p) => sum + p.voteCount, 0);
      const winnerIndex = await this.winningProposal(ballotAddress);
      
      return {
        proposals,
        totalVotes,
        winner: proposals[winnerIndex],
        winnerIndex,
      };
    },

    async getUserVoteStatus(ballotAddress, userAddress) {
      const hasRights = await this.hasVotingRights(ballotAddress, userAddress);
      
      if (!hasRights) {
        return 'no_right';
      }
      
      const voter = await this.getVoter(ballotAddress, userAddress);
      
      if (voter.voted && voter.delegate) {
        return 'delegated';
      }
      
      if (voter.voted) {
        return 'voted';
      }
      
      return 'can_vote';
    },
  };
}

export const ballotService = {
  async getChairperson(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'chairperson');
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getStartTime(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'startTime');
      
      if (result.success) {
        return toNumber(result.data) * 1000;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getEndTime(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'endTime');
      
      if (result.success) {
        return toNumber(result.data) * 1000;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getVotingType(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'votingType');
      
      if (result.success) {
        return toNumber(result.data);
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getErc20Token(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'erc20Token');
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getErc721Token(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'erc721Token');
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getVotingWeight(ballotAddress, voterAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'getVotingWeight', voterAddress);
      
      if (result.success) {
        return toNumber(result.data);
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async hasVotingRights(ballotAddress, voterAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'hasVotingRights', voterAddress);
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async isActive(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'isActive');
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async isPending(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'isPending');
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async isEnded(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'isEnded');
      
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getProposals(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      
      const proposals = [];
      let i = 0;
      
      while (true) {
        try {
          const result = await callContract(contract, 'proposals', i);
          
          if (result.success) {
            const name = parseBytes32String(result.data[0]);
            if (!name) break;
            
            proposals.push({
              id: i,
              name,
              voteCount: toNumber(result.data[1]),
            });
            i++;
          } else {
            break;
          }
        } catch {
          break;
        }
      }
      
      return proposals;
    }
    throw new Error('Ethereum provider not available');
  },

  async getVoter(ballotAddress, voterAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'voters', voterAddress);
      
      if (result.success) {
        return {
          address: voterAddress,
          weight: toNumber(result.data[0]),
          voted: result.data[1],
          delegate: result.data[2] === '0x0000000000000000000000000000000000000000' ? null : result.data[2],
          vote: result.data[1] ? toNumber(result.data[3]) : undefined,
        };
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async vote(ballotAddress, proposalId) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = getBallotContract(ballotAddress, signer);
      return sendTransaction(contract, 'vote', proposalId);
    }
    throw new Error('Ethereum provider not available');
  },

  async delegate(ballotAddress, delegateTo) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = getBallotContract(ballotAddress, signer);
      return sendTransaction(contract, 'delegate', delegateTo);
    }
    throw new Error('Ethereum provider not available');
  },

  async giveRightToVote(ballotAddress, voterAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = getBallotContract(ballotAddress, signer);
      return sendTransaction(contract, 'giveRightToVote', voterAddress);
    }
    throw new Error('Ethereum provider not available');
  },

  async winningProposal(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'winningProposal');
      
      if (result.success) {
        const data = result.data;
        if (typeof data === 'number') {
          return data;
        } else if (data && typeof data.toNumber === 'function') {
          return data.toNumber();
        } else if (typeof data === 'bigint') {
          return Number(data);
        }
        throw new Error('Invalid winningProposal return type');
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async winnerName(ballotAddress) {
    if (typeof window !== 'undefined' && window.ethereum) {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = getBallotContract(ballotAddress, provider);
      const result = await callContract(contract, 'winnerName');
      
      if (result.success) {
        return parseBytes32String(result.data);
      }
      throw new Error(result.error);
    }
    throw new Error('Ethereum provider not available');
  },

  async getResults(ballotAddress) {
    const proposals = await this.getProposals(ballotAddress);
    const totalVotes = proposals.reduce((sum, p) => sum + p.voteCount, 0);
    const winnerIndex = await this.winningProposal(ballotAddress);
    
    return {
      proposals,
      totalVotes,
      winner: proposals[winnerIndex],
      winnerIndex,
    };
  },

  async getUserVoteStatus(ballotAddress, userAddress) {
    const hasRights = await this.hasVotingRights(ballotAddress, userAddress);
    
    if (!hasRights) {
      return 'no_right';
    }
    
    const voter = await this.getVoter(ballotAddress, userAddress);
    
    if (voter.voted && voter.delegate) {
      return 'delegated';
    }
    
    if (voter.voted) {
      return 'voted';
    }
    
    return 'can_vote';
  },
};