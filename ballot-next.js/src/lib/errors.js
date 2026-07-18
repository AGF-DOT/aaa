export const ERROR_CODES = {
  NO_PROVIDER: 'NO_PROVIDER',
  NOT_CONNECTED: 'NOT_CONNECTED',
  NO_VOTING_RIGHT: 'NO_VOTING_RIGHT',
  ALREADY_VOTED: 'ALREADY_VOTED',
  DELEGATION_CYCLE: 'DELEGATION_CYCLE',
  INVALID_ADDRESS: 'INVALID_ADDRESS',
  TRANSACTION_REJECTED: 'TRANSACTION_REJECTED',
  NETWORK_ERROR: 'NETWORK_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
};

export const ERROR_MESSAGES = {
  [ERROR_CODES.NO_PROVIDER]: 'Ethereum provider not available. Please install MetaMask.',
  [ERROR_CODES.NOT_CONNECTED]: 'Please connect your wallet first.',
  [ERROR_CODES.NO_VOTING_RIGHT]: 'You do not have voting rights for this ballot.',
  [ERROR_CODES.ALREADY_VOTED]: 'You have already voted in this ballot.',
  [ERROR_CODES.DELEGATION_CYCLE]: 'Delegation would create a cycle. Please choose a different address.',
  [ERROR_CODES.INVALID_ADDRESS]: 'Invalid Ethereum address format.',
  [ERROR_CODES.TRANSACTION_REJECTED]: 'Transaction rejected by user.',
  [ERROR_CODES.NETWORK_ERROR]: 'Network error. Please check your connection.',
  [ERROR_CODES.UNKNOWN_ERROR]: 'An unknown error occurred.',
};

export function parseContractError(error) {
  if (!error) return { code: ERROR_CODES.UNKNOWN_ERROR, message: ERROR_MESSAGES.UNKNOWN_ERROR };

  const message = error.message || error.toString();

  if (message.includes('Has no right to vote')) {
    return { code: ERROR_CODES.NO_VOTING_RIGHT, message: ERROR_MESSAGES.NO_VOTING_RIGHT };
  }

  if (message.includes('Already voted')) {
    return { code: ERROR_CODES.ALREADY_VOTED, message: ERROR_MESSAGES.ALREADY_VOTED };
  }

  if (message.includes('revert') || message.includes('rejected')) {
    return { code: ERROR_CODES.TRANSACTION_REJECTED, message: ERROR_MESSAGES.TRANSACTION_REJECTED };
  }

  if (message.includes('cycle') || message.includes('Circular')) {
    return { code: ERROR_CODES.DELEGATION_CYCLE, message: ERROR_MESSAGES.DELEGATION_CYCLE };
  }

  if (message.includes('Invalid address') || message.includes('invalid address')) {
    return { code: ERROR_CODES.INVALID_ADDRESS, message: ERROR_MESSAGES.INVALID_ADDRESS };
  }

  if (message.includes('network') || message.includes('connection')) {
    return { code: ERROR_CODES.NETWORK_ERROR, message: ERROR_MESSAGES.NETWORK_ERROR };
  }

  if (message.includes('provider') || message.includes('window.ethereum')) {
    return { code: ERROR_CODES.NO_PROVIDER, message: ERROR_MESSAGES.NO_PROVIDER };
  }

  return { code: ERROR_CODES.UNKNOWN_ERROR, message: message };
}

export function validateAddress(address) {
  if (!address) return { valid: false, error: 'Address is required' };
  if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return { valid: false, error: ERROR_MESSAGES.INVALID_ADDRESS };
  }
  return { valid: true, error: null };
}
