export const CHAIN_IDS = {
  MAINNET: 1,
  GOERLI: 5,
  POLYGON: 137,
  MUMBAI: 80001,
  MONAD_TESTNET: 10143,
  MONAD_MAINNET: 143,
};

export const NETWORK_CONFIGS = {
  [CHAIN_IDS.GOERLI]: {
    chainId: CHAIN_IDS.GOERLI,
    chainName: 'Goerli Testnet',
    rpcUrl: 'https://goerli.infura.io/v3/YOUR_INFURA_KEY',
    nativeCurrency: {
      name: 'Goerli Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    blockExplorerUrls: ['https://goerli.etherscan.io'],
  },
  [CHAIN_IDS.MUMBAI]: {
    chainId: CHAIN_IDS.MUMBAI,
    chainName: 'Polygon Mumbai',
    rpcUrl: 'https://polygon-mumbai.g.alchemy.com/v2/YOUR_ALCHEMY_KEY',
    nativeCurrency: {
      name: 'Polygon',
      symbol: 'MATIC',
      decimals: 18,
    },
    blockExplorerUrls: ['https://mumbai.polygonscan.com'],
  },
  [CHAIN_IDS.MONAD_TESTNET]: {
    chainId: CHAIN_IDS.MONAD_TESTNET,
    chainName: 'Monad Testnet',
    rpcUrl: 'https://testnet-rpc.monad.xyz',
    nativeCurrency: {
      name: 'Monad',
      symbol: 'MON',
      decimals: 18,
    },
    blockExplorerUrls: ['https://testnet.monadscan.com'],
  },
  [CHAIN_IDS.MONAD_MAINNET]: {
    chainId: CHAIN_IDS.MONAD_MAINNET,
    chainName: 'Monad Mainnet',
    rpcUrl: 'https://rpc.monad.xyz',
    nativeCurrency: {
      name: 'Monad',
      symbol: 'MON',
      decimals: 18,
    },
    blockExplorerUrls: ['https://monadscan.com'],
  },
};

export const BALLOT_STORAGE_KEYS = {
  WALLET_CONNECTED: 'ballot_wallet_connected',
  LAST_BALLOT: 'ballot_last_ballot',
  USER_PREFERENCES: 'ballot_user_preferences',
};

export const BALLOT_ERRORS = {
  NO_VOTE_RIGHT: 'You have no right to vote',
  ALREADY_VOTED: 'Already voted',
  INVALID_PROPOSAL: 'Invalid proposal index',
  SELF_DELEGATION: 'Self-delegation is disallowed',
  DELEGATION_LOOP: 'Found loop in delegation',
  NO_RIGHT_TO_VOTE: 'Has no right to vote',
  ONLY_CHAIRPERSON: 'Only chairperson can give right to vote',
  VOTER_ALREADY_VOTED: 'The voter already voted',
  MIN_PROPOSALS: 'At least two proposals required',
  EMPTY_DESCRIPTION: 'Description cannot be empty',
  INDEX_OUT_OF_BOUNDS: 'Index out of bounds',
};

export const VOTE_STATUS = {
  NOT_VOTED: 'not_voted',
  VOTED: 'voted',
  DELEGATED: 'delegated',
};