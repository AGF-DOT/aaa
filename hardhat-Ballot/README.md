# Ballot Smart Contract

基于 Hardhat 开发的去中心化投票智能合约系统，支持多种投票模式（标准投票、ERC20 代币投票、ERC721 NFT 投票、混合投票）。

## 功能特性

- ✅ **多种投票模式**：支持标准投票、ERC20 代币权重投票、ERC721 NFT 身份投票、混合投票
- ✅ **委托投票**：支持将投票权委托给其他地址
- ✅ **时间控制**：支持设置投票开始和结束时间
- ✅ **权限管理**：主席可授权/撤销投票者权限
- ✅ **实时统计**：实时计算获胜提案
- ✅ **工厂模式**：通过工厂合约批量创建投票合约

## 投票类型

| 类型 | 说明 | 权重计算 |
|------|------|----------|
| `STANDARD` | 标准投票模式，需主席手动授权 | 授权后权重为 1 |
| `ERC20` | 基于 ERC20 代币余额投票 | 代币余额即为权重 |
| `ERC721` | 基于 ERC721 NFT 持有投票 | NFT 数量即为权重 |
| `ERC20_ERC721` | ERC20 + ERC721 叠加投票 | 代币余额 + NFT 数量 |

## 技术栈

- **框架**: Hardhat 2.x
- **语言**: Solidity 0.8.x
- **测试**: Chai + Hardhat Toolbox
- **部署**: Hardhat Ignition
- **类型生成**: TypeChain

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖

```bash
npm install
```

### 编译合约

```bash
npx hardhat compile
```

### 运行测试

```bash
npx hardhat test
```

### 生成 TypeChain 类型

```bash
npx hardhat typechain
```

## 部署指南

### 本地节点部署

```bash
# 启动本地节点
npx hardhat node

# 在另一个终端部署
npx hardhat ignition deploy ./ignition/modules/BallotFactory.js --network localhost
```

### 测试网部署

1. 创建 `.env` 文件：

```bash
cp .env.example .env
```

2. 配置环境变量：

```env
SEPOLIA_URL=your-sepolia-rpc-url
PRIVATE_KEY=your-private-key
```

3. 部署到测试网：

```bash
npx hardhat ignition deploy ./ignition/modules/BallotFactory.js --network sepolia
```

## 目录结构

```
hardhat-Ballot/
├── contracts/                 # 智能合约源码
│   ├── Ballot.sol             # 投票合约
│   ├── BallotFactory.sol      # 投票工厂合约
│   ├── interfaces/            # 接口定义
│   │   ├── IERC20.sol
│   │   └── IERC721.sol
│   ├── Lock.sol               # 示例锁合约
│   ├── SimpleNFT.sol          # 简单 NFT 合约
│   ├── TestERC20.sol          # 测试 ERC20 合约
│   └── TestNFT.sol            # 测试 NFT 合约
├── ignition/                  # 部署模块
│   ├── modules/
│   │   ├── Ballot.js
│   │   ├── BallotFactory.js
│   │   ├── DeployWithBallot.js
│   │   └── Lock.js
│   └── deployments/           # 部署记录
├── scripts/                   # 辅助脚本
│   ├── createBallot.js        # 创建投票脚本
│   ├── deployFactory.js       # 部署工厂脚本
│   ├── deployTestERC20.js     # 部署测试 ERC20
│   ├── deployTestNFT.js       # 部署测试 NFT
│   ├── mintNFT.js             # 铸造 NFT 脚本
│   └── checkNFTBalance.js     # 检查 NFT 余额
├── test/                      # 测试文件
│   ├── Ballot.js              # 投票合约测试
│   ├── BallotFactory.js       # 工厂合约测试
│   ├── Lock.js                # 锁合约测试
│   └── TestTokens.js          # 代币测试
├── hardhat.config.js          # Hardhat 配置
└── package.json               # 项目依赖
```

## 合约 API

### Ballot 合约

| 函数 | 权限 | 说明 |
|------|------|------|
| `vote(uint proposal)` | 投票者 | 投票给指定提案 |
| `delegate(address to)` | 投票者 | 委托投票权给其他地址 |
| `giveRightToVote(address voter)` | 主席 | 授权投票权（仅标准模式） |
| `revokeRightToVote(address voter)` | 主席 | 撤销投票权（仅标准模式） |
| `winningProposal()` | 公开 | 获取获胜提案索引 |
| `winnerName()` | 公开 | 获取获胜提案名称 |
| `isActive()` | 公开 | 检查投票是否进行中 |
| `isPending()` | 公开 | 检查投票是否尚未开始 |
| `isEnded()` | 公开 | 检查投票是否已结束 |
| `getVotingWeight(address voter)` | 公开 | 获取投票者权重 |
| `hasVotingRights(address voter)` | 公开 | 检查是否有投票权 |

### BallotFactory 合约

| 函数 | 权限 | 说明 |
|------|------|------|
| `createBallot(bytes32[] proposalNames, string description, uint startTime, uint endTime)` | 公开 | 创建标准投票 |
| `createBallotWithToken(bytes32[] proposalNames, string description, uint startTime, uint endTime, VotingType votingType, address erc20Token, address erc721Token)` | 公开 | 创建带代币的投票 |
| `getAllBallots()` | 公开 | 获取所有投票合约地址 |
| `getBallotInfo(uint index)` | 公开 | 获取投票完整信息 |
| `getBallotCount()` | 公开 | 获取投票数量 |

## 事件

### Ballot 合约事件

| 事件 | 触发条件 |
|------|----------|
| `VoterRegistered(address voter)` | 投票者被授权 |
| `Voted(address voter, uint proposal, uint weight)` | 投票成功 |
| `Delegated(address delegator, address delegatee)` | 委托成功 |
| `BallotStarted(uint startTime, uint endTime, VotingType votingType)` | 投票创建 |
| `RightRevoked(address voter, address revokedBy)` | 投票权被撤销 |

### BallotFactory 合约事件

| 事件 | 触发条件 |
|------|----------|
| `BallotCreated(address ballotAddress, address creator, uint proposalCount, string description, uint startTime, uint endTime, VotingType votingType, address erc20Token, address erc721Token)` | 投票创建成功 |

## 测试覆盖率

```bash
npx hardhat coverage
```

## 许可证

[GPL-3.0](LICENSE)