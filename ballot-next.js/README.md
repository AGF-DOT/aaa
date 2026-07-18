# 🗳️ AI-Powered Decentralized Voting DApp

基于 Next.js 16 开发的去中心化投票应用，集成 AI 智能分析功能，支持 Monad 等多链网络。

## ✨ 核心特性

### 🤖 AI 智能分析
- **提案摘要**: AI 自动生成长提案的简洁摘要
- **关键信息提取**: 识别提案核心要点、风险与收益
- **投票建议**: 基于数据分析提供智能投票方向
- **Mock 模式**: 无需 API Key 即可体验完整 AI 功能

### 🔗 Web3 功能
- **多链支持**: Monad、Ethereum、Sepolia、Hardhat
- **钱包集成**: MetaMask、WalletConnect 等主流钱包
- **投票管理**: 创建投票、提案管理、实时统计
- **权限控制**: 主席/投票者角色权限管理

### 🎨 用户体验
- **响应式设计**: 支持桌面端和移动端
- **实时更新**: 链上数据自动刷新
- **国际化**: 支持中英文切换

---

## 🛠️ 技术栈

| 分类 | 技术 | 版本 |
|------|------|------|
| **前端框架** | Next.js | 16.2.6 |
| **UI 库** | React | 19.x |
| **样式** | Tailwind CSS | 4.x |
| **Web3** | Wagmi | 3.x |
| **Web3** | Viem | 2.x |
| **智能合约** | Solidity | 0.8.28 |
| **开发框架** | Hardhat | 2.x |
| **AI 服务** | OpenAI API | - |
| **图标** | Lucide React | - |
| **状态管理** | TanStack Query | 5.x |

---

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0
- MetaMask 钱包插件

### 安装依赖

```bash
npm install
```

### 配置环境变量

复制示例配置文件：

```bash
cp .env.local.example .env.local
```

编辑 `.env.local` 文件：

```env
# Web3 配置
NEXT_PUBLIC_WAGMI_PROJECT_ID=your_wagmi_project_id
NEXT_PUBLIC_CHAIN_ID=10143  # Monad 测试网

# 智能合约地址
NEXT_PUBLIC_BALLOT_FACTORY_ADDRESS=0xYourContractAddress

# AI 配置（可选，未配置将使用 Mock 数据）
NEXT_PUBLIC_AI_API_URL=https://api.openai.com/v1/chat/completions
NEXT_PUBLIC_AI_API_KEY=your_openai_api_key
NEXT_PUBLIC_AI_MODEL=gpt-3.5-turbo
NEXT_PUBLIC_ENABLE_AI_MOCK=true  # 设为 true 使用 Mock 数据
```

### 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

### 构建生产版本

```bash
npm run build
npm run start
```

---

## 🔗 支持的区块链网络

| 网络 | Chain ID | RPC URL | 状态 |
|------|----------|---------|------|
| **Monad Testnet** | 10143 | `https://testnet-rpc.monad.xyz` | ✅ 默认 |
| **Monad Mainnet** | 143 | `https://rpc.monad.xyz` | ✅ 支持 |
| **Ethereum** | 1 | `https://cloudflare-eth.com` | ✅ 支持 |
| **Sepolia** | 11155111 | `https://rpc.sepolia.org` | ✅ 支持 |
| **Hardhat Local** | 1337 | `http://localhost:8545` | ✅ 支持 |

### 配置 Monad 钱包

在 MetaMask 中添加 Monad 测试网：

1. 打开 MetaMask → 设置 → 网络
2. 点击"添加网络" → "手动添加网络"
3. 填写以下信息：

| 字段 | 值 |
|------|-----|
| 网络名称 | Monad Testnet |
| RPC URL | `https://testnet-rpc.monad.xyz` |
| Chain ID | `10143` |
| 货币符号 | MON |
| 区块浏览器 | `https://testnet.monadscan.com` |

---

## 📁 项目结构

```
dapp-2/
├── hardhat-Ballot/              # 智能合约
│   ├── contracts/               # Solidity 合约
│   │   ├── Ballot.sol          # 投票合约
│   │   └── BallotFactory.sol   # 工厂合约
│   ├── ignition/               # 部署配置
│   ├── scripts/                 # 脚本
│   └── hardhat.config.js       # Hardhat 配置
│
└── ballot-next.js/             # 前端应用
    ├── src/
    │   ├── app/                 # 页面路由
    │   │   ├── (public)/        # 公共页面
    │   │   │   ├── page.js      # 首页
    │   │   │   └── ballots/     # 投票相关页面
    │   │   └── (dashboard)/     # 仪表盘页面
    │   ├── components/          # UI 组件
    │   │   ├── ai/              # 🤖 AI 组件
    │   │   │   └── AIAnalyzer.jsx
    │   │   ├── ballot/          # 投票组件
    │   │   └── ui/              # 基础 UI 组件
    │   ├── hooks/               # React Hooks
    │   │   ├── useAIProposal.js # 🤖 AI Hook
    │   │   ├── useBallot.js
    │   │   └── useFactory.js
    │   ├── services/            # 服务层
    │   │   └── aiService.js     # 🤖 AI 服务
    │   ├── lib/                 # 工具库
    │   │   └── web3/            # Web3 工具
    │   └── context/             # Context
    └── package.json
```

---

## 🤖 AI 功能说明

### AI 服务架构

```
┌─────────────────────────────────────────────────────────┐
│                    AI-Powered Voting                      │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐ │
│  │   UI Layer   │    │  Hook Layer  │    │ Service Layer│ │
│  │  AIAnalyzer  │ ←  │ useAIProposal│ ←  │  aiService   │ │
│  └─────────────┘    └─────────────┘    └─────────────┘ │
│                                               │         │
│                          ┌────────────────────┘         │
│                          ▼                              │
│              ┌─────────────────────────┐                │
│              │     AI Provider          │                │
│              │  ┌───────────────────┐  │                │
│              │  │   OpenAI API      │  │                │
│              │  └───────────────────┘  │                │
│              │  ┌───────────────────┐  │                │
│              │  │   Mock Data       │  │  ← 备用方案    │
│              │  └───────────────────┘  │                │
│              └─────────────────────────┘                │
└─────────────────────────────────────────────────────────┘
```

### 使用 AI 分析

1. 访问投票详情页面 `/ballots/[id]`
2. 找到"AI 智能分析"卡片
3. 点击"开始 AI 分析"按钮
4. 查看分析结果：
   - 📝 提案摘要
   - 📊 关键要点
   - ⚠️ 风险提示
   - ✅ 潜在收益
   - 🎯 投票建议

### Mock 数据示例

当未配置 API Key 时，AI 服务使用 Mock 数据：

```javascript
{
  summary: "这是一个关于 DAO 治理改进的提案...",
  keyPoints: [
    "提案引入 quadratic voting 机制",
    "预计提升 30% 选民参与度",
    "实施周期为 3 个月"
  ],
  risks: ["新机制需要学习成本"],
  benefits: ["更公平的投票权重"],
  recommendation: "support",  // support | oppose | abstain
  confidence: 0.78,
  explanation: "提案设计合理，能有效解决治理痛点"
}
```

---

## 📄 智能合约部署

### 编译合约

```bash
cd hardhat-Ballot
npx hardhat compile
```

### 部署到 Monad 测试网

1. 配置 `.env` 文件：

```env
MONAD_TESTNET_RPC_URL=https://testnet-rpc.monad.xyz
DEPLOYER_PRIVATE_KEY=your_private_key
MONADSCAN_API_KEY=your_monadscan_api_key
```

2. 部署合约：

```bash
npx hardhat ignition deploy ./ignition/modules/BallotFactory.js --network monadTestnet
```

3. 验证合约：

```bash
npx hardhat verify --network monadTestnet <CONTRACT_ADDRESS>
```

### 获取测试代币

从 Monad 测试网水龙头获取测试代币：
- [Monad Faucet](https://faucet.monad.xyz)

---

## 📱 页面路由

| 路径 | 说明 |
|------|------|
| `/` | 首页 |
| `/ballots` | 投票列表 |
| `/ballots/[id]` | 投票详情（含 AI 分析） |
| `/chairperson` | 主席面板 |
| `/chairperson/manage/[id]` | 投票管理 |
| `/voter` | 投票者面板 |
| `/dashboard` | 仪表盘 |
| `/dashboard/settings` | 设置 |

---

## ⚙️ 环境变量

| 变量名 | 必需 | 说明 | 默认值 |
|--------|------|------|--------|
| `NEXT_PUBLIC_WAGMI_PROJECT_ID` | ✅ | WalletConnect Project ID | - |
| `NEXT_PUBLIC_CHAIN_ID` | ✅ | 区块链网络 ID | `10143` |
| `NEXT_PUBLIC_BALLOT_FACTORY_ADDRESS` | ✅ | 工厂合约地址 | - |
| `NEXT_PUBLIC_AI_API_URL` | ❌ | AI API 端点 | - |
| `NEXT_PUBLIC_AI_API_KEY` | ❌ | AI API Key | - |
| `NEXT_PUBLIC_AI_MODEL` | ❌ | AI 模型名称 | `gpt-3.5-turbo` |
| `NEXT_PUBLIC_ENABLE_AI_MOCK` | ❌ | 启用 Mock 数据 | `true` |

---

## 🔧 开发命令

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 生产构建
npm run build

# 启动生产服务器
npm run start

# 代码检查
npm run lint
```

---

## 🐛 常见问题

### Q: 连接钱包时出错？
A: 确保已安装 MetaMask，并添加了正确的网络配置。

### Q: AI 分析返回 Mock 数据？
A: 这是正常的。未配置 API Key 时会使用 Mock 数据。如需真实 AI 分析，请配置 `NEXT_PUBLIC_AI_API_KEY`。

### Q: 合约地址如何获取？
A: 部署合约后会在控制台输出，或在区块浏览器查询。

### Q: 如何切换网络？
A: 修改 `.env.local` 中的 `NEXT_PUBLIC_CHAIN_ID` 后重启开发服务器。

---

## 📚 相关文档

- [Monad Developer Docs](https://docs.monad.xyz)
- [Next.js Documentation](https://nextjs.org/docs)
- [Wagmi Documentation](https://wagmi.sh)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)

---

## 📝 项目提交

详见 [PROTOTYPE_PLAN.md](../PROTOTYPE_PLAN.md) 和 [WEEKLY_SUBMISSION.md](../WEEKLY_SUBMISSION.md)。

---

## 📄 License

[MIT License](./LICENSE)
