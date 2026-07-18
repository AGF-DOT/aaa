# 📋 每周提交 - AI 智能提案分析器

**提交时间**: 2026-07-18  
**项目名称**: AI 驱动的 Web3 投票 DApp  
**状态**: ✅ 部分跑通（核心功能已完成，部署测试中）

---

## 📄 文档链接

**核心文档**: [OpenAI Chat Completions API Documentation](https://platform.openai.com/docs/api-reference/chat)

**相关文档**:
- [Monad Developer Documentation](https://docs.monad.xyz/)
- [Next.js 16 Documentation](https://nextjs.org/docs)

---

## 🤖 我让 AI 帮我理解了什么

### 1. OpenAI Chat Completions API 核心概念

通过 AI 辅助理解了 OpenAI API 的关键特性：
- **消息结构**: `messages` 数组支持 `system`、`user`、`assistant` 三种角色
- **参数配置**: `model`（模型选择）、`temperature`（创造性控制）、`max_tokens`（输出长度）
- **响应格式**: 返回 `choices` 数组，包含生成的内容和完成原因

### 2. API 调用的最佳实践

- 如何构造有效的 Prompt 来生成 JSON 格式的结构化输出
- 错误处理：API Key 无效、网络超时、速率限制等场景
- Mock 模式设计：如何在没有真实 API Key 时提供演示功能

### 3. Web3 + AI 集成模式

- 前端如何调用 AI API 并处理异步响应
- React 状态管理与 AI 请求的配合
- 如何将链上数据（投票、提案）传递给 AI 进行分析

---

## 💻 AI 生成的代码骨架 / 技术方案

### 1. AI 服务层 (`src/services/aiService.js`)

```javascript
// AI 服务核心架构
class AIService {
  // 核心方法
  async analyzeProposal(data)  // 分析提案
  async generateSummary(text)  // 生成摘要
  async getRecommendation(metrics)  // 获取投票建议
  
  // Mock 模式
  private generateMockAnalysis(data)  // 生成模拟数据
}
```

**技术方案**:
- 使用 `fetch` 直接调用 OpenAI API
- 支持环境变量配置（API URL、Key、模型）
- 自动降级到 Mock 模式（未配置 API Key 时）
- 统一的错误处理和响应解析

### 2. React Hook (`src/hooks/useAIProposal.js`)

```javascript
// AI 分析状态管理
const {
  isAnalyzing,      // 是否正在分析
  analysisResult,   // 分析结果
  error,            // 错误信息
  hasAnalyzed,      // 是否已分析过
  analyze,          // 执行分析
  reset,            // 重置状态
} = useAIProposal()
```

**技术方案**:
- 使用 `useState` 管理多个状态
- 使用 `useCallback` 优化函数引用
- 自动处理加载状态和错误状态
- 支持刷新重新分析

### 3. UI 组件 (`src/components/ai/AIAnalyzer.jsx`)

**组件结构**:
```
AIAnalyzer
├── 头部区域
│   ├── 图标 + 标题
│   ├── 状态提示（AI 模式/Mock 模式）
│   └── 操作按钮（分析/重新分析）
├── 加载状态
│   ├── Spinner 动画
│   └── 骨架屏（3 条占位线）
├── 结果展示
│   ├── Mock 提示（黄色警告框）
│   ├── 提案摘要（紫色卡片）
│   ├── 关键要点（蓝色列表）
│   ├── 风险与收益（双栏布局）
│   └── 投票建议（底部固定）
└── 错误提示（红色警告框）
```

---

## 🔧 我手动修改了什么

### 1. 修复 React 渲染错误

**问题**: `Runtime NotFoundError - Failed to execute 'insertBefore' on 'Node'`

**原因**: 使用 Fragment (`<>...</>`) 包裹条件渲染内容时，React 在状态切换时无法正确识别 DOM 节点。

**修改内容**:
```jsx
// ❌ AI 生成的代码（有问题）
{isAnalyzing ? (
  <>
    <Loader2 className="..." />
    分析中...
  </>
) : (
  <>
    <Bot className="..." />
    开始 AI 分析
  </>
)}

// ✅ 我修改后的代码（添加 key 属性和真实元素）
{isAnalyzing ? (
  <span key="analyzing" className="flex items-center">
    <Loader2 className="..." />
    分析中...
  </span>
) : (
  <span key="idle" className="flex items-center">
    <Bot className="..." />
    开始 AI 分析
  </span>
)}
```

### 2. 修复模块导入路径

**问题**: 文件层级计算错误导致 `Module not found`

**修改的文件**:
- `src/app/(public)/ballots/[id]/page.js` - 修正为 `../../../../`（4 层）
- `src/app/(dashboard)/chairperson/manage/[id]/page.js` - 修正为 `../../../../../`（5 层）

### 3. 修复依赖问题

| 问题 | 解决方案 |
|------|----------|
| `lucide-react` 版本错误 (1.16.0 → 0.499.0) | 更新 package.json 并重新安装 |
| 缺少 `@adraffy/ens-normalize` | 手动安装 |
| 缺少 `@alloc/quick-lru` | 手动安装 |
| 缺少 `@swc/helpers` | 手动安装 |
| 缺少 `aes-js` | 手动安装 |

### 4. 禁用实验性功能

**问题**: Next.js 16 的 `reactCompiler: true` 与 Turbopack 冲突

**修改**:
```javascript
// next.config.mjs
const nextConfig = {
  // reactCompiler: true,  // 已禁用
};
```

### 5. 优化 Prompt 设计

AI 生成的 Prompt 太简单，我手动优化为结构化提示：

```javascript
// 我优化后的 Prompt 模板
const prompt = `你是一个专业的区块链治理分析师。

请分析以下投票提案，生成结构化的分析结果：

提案内容: ${proposalContent}
投票数据: ${votingMetrics}

请以 JSON 格式返回:
{
  "summary": "100字以内的摘要",
  "keyPoints": ["要点1", "要点2"],
  "risks": ["风险1", "风险2"],
  "benefits": ["收益1", "收益2"],
  "recommendation": "support|oppose|abstain",
  "confidence": 0.85,
  "explanation": "建议理由"
}`;
```

---

## ✅ 当前是否跑通

**状态**: 🟡 部分跑通

### 已完成 ✅

| 功能 | 状态 | 说明 |
|------|------|------|
| 智能合约部署 | ✅ | Monad 测试网已部署，地址: `0x...` |
| 钱包连接 | ✅ | MetaMask 成功连接 Monad 测试网 |
| AI 分析 UI | ✅ | 完整的界面，支持 Mock 模式 |
| Mock 数据分析 | ✅ | 无需 API Key 即可演示 |
| 项目构建 | ✅ | `npm run build` 成功 |
| 开发服务器 | ✅ | `npm run dev` 正常运行 |

### 待完成 ⏳

| 功能 | 状态 | 说明 |
|------|------|------|
| 真实 AI API 调用 | ⏳ | 需要配置 OpenAI API Key |
| 端到端测试 | ⏳ | 创建提案 → AI 分析 → 投票完整流程 |
| 部署到线上 | ⏳ | Vercel 部署（可选） |

---

## 🚧 如果没跑通，卡在哪里

### 阻塞点 1: 缺少真实 API Key

**问题**: 没有 OpenAI API Key，无法测试真实 AI 功能

**影响**: 只能使用 Mock 数据，无法展示真实的 AI 分析能力

**解决方案**: 
- 申请 OpenAI API Key（需要海外信用卡）
- 或使用免费/替代服务（如 Groq、Together AI）

### 阻塞点 2: 端到端流程测试

**问题**: 需要手动测试完整流程（部署合约 → 创建提案 → AI 分析 → 投票）

**影响**: 无法确认所有组件集成正确

**下一步**: 
1. 部署合约到 Monad 测试网
2. 配置合约地址到前端
3. 创建测试提案
4. 测试 AI 分析功能
5. 执行投票

### 阻塞点 3: 部分依赖问题

**问题**: Turbopack 在开发模式下仍有警告（不影响生产构建）

**影响**: 开发体验略受影响，但功能正常

**解决方案**: 
- 已禁用 `reactCompiler`
- 生产构建使用 Webpack（`next build`）

---

## 📸 关键代码位置

### 核心文件

| 文件路径 | 功能 | 说明 |
|----------|------|------|
| `src/services/aiService.js` | AI 服务层 | API 调用、Mock 数据、错误处理 |
| `src/hooks/useAIProposal.js` | React Hook | 状态管理、异步请求 |
| `src/components/ai/AIAnalyzer.jsx` | UI 组件 | 完整的 AI 分析界面 |
| `src/app/(public)/ballots/[id]/page.js` | 页面 | 集成 AI 功能的投票详情页 |

### Mock 数据示例

```javascript
// AI 分析返回的 Mock 结果
{
  summary: "这是一个关于 DAO 治理改进的提案，建议引入新的投票机制...",
  keyPoints: [
    "提案引入 quadratic voting 机制",
    "预计能提升 30% 的选民参与度",
    "实施周期为 3 个月"
  ],
  risks: [
    "新机制需要选民学习成本",
    "可能被少数大户操纵"
  ],
  benefits: [
    "更公平的投票权重分配",
    "提升治理效率和透明度"
  ],
  recommendation: "support",
  confidence: 0.78,
  explanation: "提案设计合理，能有效解决当前治理痛点..."
}
```

---

## 🛠️ 运行命令

### 开发模式
```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问 http://localhost:3000
```

### 生产构建
```bash
# 构建
npm run build

# 运行
npm start
```

### 智能合约
```bash
cd hardhat-Ballot

# 编译
npx hardhat compile

# 部署到 Monad 测试网
npx hardhat ignition deploy ./ignition/modules/BallotFactory.js --network monadTestnet
```

---

## 📊 项目进度

```
第一周 ████████████░░░░░░░░░░ 60% 基础架构 + AI 核心功能
第二周 ████████████████████░░ 80% 完整 UI + Mock 数据
第三周 ██████████████████████ 100% 核心功能完成 ✅
第四周 ░░░░░░░░░░░░░░░░░░░░░░   0% 端到端测试 + 文档
```

---

**提交人**: [你的名字]  
**联系方式**: [邮箱/GitHub]  
**项目仓库**: [GitHub 链接]
