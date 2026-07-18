const AI_API_URL = process.env.NEXT_PUBLIC_AI_API_URL || 'https://api.openai.com/v1/chat/completions';
const AI_API_KEY = process.env.NEXT_PUBLIC_AI_API_KEY || '';
const AI_MODEL = process.env.NEXT_PUBLIC_AI_MODEL || 'gpt-3.5-turbo';

const MOCK_ENABLED = process.env.NEXT_PUBLIC_ENABLE_AI_MOCK === 'true' || !AI_API_KEY;

const SYSTEM_PROMPT = `你是一个专业的区块链治理分析专家，擅长分析DAO提案并提供清晰、简洁的建议。

请根据以下要求分析提案：
1. 提供一个简洁的摘要（不超过100字）
2. 识别提案的关键信息点（2-3个）
3. 分析潜在的风险或收益
4. 提供一个明确的投票建议（支持/反对/弃权）

请用JSON格式返回结果，包含以下字段：
{
  "summary": "简洁的摘要",
  "keyPoints": ["关键点1", "关键点2"],
  "risksAndBenefits": {
    "risks": ["风险1"],
    "benefits": ["收益1"]
  },
  "recommendation": "support|oppose|abstain",
  "confidence": 0.85,
  "explanation": "解释投票建议的原因"
}`;

export async function analyzeProposal(proposalData) {
  if (MOCK_ENABLED) {
    return mockAnalyzeProposal(proposalData);
  }

  try {
    const response = await fetch(AI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [
          {
            role: 'system',
            content: SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: formatProposalForAI(proposalData),
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI API request failed: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    return parseAIResponse(content);
  } catch (error) {
    console.error('AI analysis error:', error);
    throw new Error('Failed to analyze proposal with AI');
  }
}

function formatProposalForAI(proposalData) {
  return JSON.stringify({
    ballotDescription: proposalData.ballot?.description || '',
    proposals: proposalData.proposals?.map(p => ({
      name: p.name,
      voteCount: p.voteCount || 0,
    })) || [],
    totalVotes: proposalData.totalVotes || 0,
    votingType: proposalData.votingType || 0,
    timeRemaining: proposalData.timeRemaining ? formatTimeRemaining(proposalData.timeRemaining) : null,
  }, null, 2);
}

function formatTimeRemaining(time) {
  return `${time.days || 0}天 ${time.hours || 0}小时 ${time.minutes || 0}分钟`;
}

function parseAIResponse(content) {
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return {
      summary: content.substring(0, 100),
      keyPoints: [],
      recommendation: 'abstain',
      confidence: 0.5,
    };
  } catch {
    return {
      summary: content.substring(0, 100),
      keyPoints: [],
      recommendation: 'abstain',
      confidence: 0.5,
    };
  }
}

function mockAnalyzeProposal(proposalData) {
  const proposals = proposalData.proposals || [];
  const totalVotes = proposalData.totalVotes || 0;
  
  const analysis = {
    summary: '',
    keyPoints: [],
    risksAndBenefits: {
      risks: [],
      benefits: [],
    },
    recommendation: 'abstain',
    confidence: 0.7,
    explanation: '',
  };

  if (proposals.length > 0) {
    const leadingProposal = proposals.reduce((max, p) => 
      (p.voteCount || 0) > (max.voteCount || 0) ? p : max
    , proposals[0]);

    analysis.summary = `这是一个包含 ${proposals.length} 个提案的投票，目前总票数为 ${totalVotes}。`;
    analysis.keyPoints = [
      `当前领先提案：${leadingProposal.name}`,
      `提案总数：${proposals.length}`,
      `已投票数：${totalVotes}`,
    ];
    analysis.risksAndBenefits = {
      risks: ['投票参与率可能较低', '提案内容需要进一步评估'],
      benefits: ['提供了明确的选择方案', '支持透明的治理流程'],
    };

    if (totalVotes > 100) {
      analysis.recommendation = 'support';
      analysis.confidence = 0.8;
      analysis.explanation = '投票参与度较高，社区对此提案关注度高，建议关注领先提案的具体内容后做出决定。';
    } else {
      analysis.recommendation = 'abstain';
      analysis.confidence = 0.5;
      analysis.explanation = '投票参与度较低，建议等待更多社区成员参与后再做决定。';
    }
  } else {
    analysis.summary = '该投票暂无提案数据。';
    analysis.keyPoints = ['暂无提案', '无法进行完整分析'];
    analysis.recommendation = 'abstain';
    analysis.confidence = 0.3;
    analysis.explanation = '数据不足，建议等待提案添加后再进行分析。';
  }

  analysis.isMock = true;
  analysis.mockReason = '使用模拟数据（未配置AI API Key或MOCK已启用）';

  return new Promise(resolve => {
    setTimeout(() => resolve(analysis), 1000);
  });
}

export function isAIEnabled() {
  return !MOCK_ENABLED;
}

export function getAIConfig() {
  return {
    enabled: !MOCK_ENABLED,
    model: AI_MODEL,
    usingMock: MOCK_ENABLED,
  };
}