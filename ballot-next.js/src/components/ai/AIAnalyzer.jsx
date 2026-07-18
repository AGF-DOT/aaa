'use client';

import { Sparkles, Loader2, AlertCircle, RefreshCw, Bot, ThumbsUp, ThumbsDown, Minus, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardBody } from '../ui/Card';
import { Badge } from '../ui/Badge';

const RECOMMENDATION_CONFIG = {
  support: {
    icon: ThumbsUp,
    label: '支持',
    variant: 'success',
    color: 'text-green-600 bg-green-100',
  },
  oppose: {
    icon: ThumbsDown,
    label: '反对',
    variant: 'danger',
    color: 'text-red-600 bg-red-100',
  },
  abstain: {
    icon: Minus,
    label: '弃权',
    variant: 'warning',
    color: 'text-yellow-600 bg-yellow-100',
  },
};

export function AIAnalyzer({ 
  ballot, 
  proposals, 
  totalVotes, 
  votingType, 
  timeRemaining,
  isAnalyzing,
  analysisResult,
  error,
  hasAnalyzed,
  isAIEnabled,
  onAnalyze,
  onRefresh
}) {
  const handleAnalyze = () => {
    onAnalyze({
      ballot,
      proposals,
      totalVotes,
      votingType,
      timeRemaining,
    });
  };

  return (
    <Card className="mb-6">
      <CardBody className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Sparkles className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">AI 智能分析</h3>
              <p className="text-sm text-gray-500">
                {isAIEnabled ? '基于 AI 的智能分析与建议' : 'AI 功能演示模式'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {hasAnalyzed && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRefresh}
                disabled={isAnalyzing}
              >
                <RefreshCw className={`w-4 h-4 mr-1 ${isAnalyzing ? 'animate-spin' : ''}`} />
                重新分析
              </Button>
            )}
            <Button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <span key="analyzing" className="flex items-center">
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  分析中...
                </span>
              ) : (
                <span key="idle" className="flex items-center">
                  <Bot className="w-4 h-4 mr-2" />
                  {hasAnalyzed ? '分析结果' : '开始 AI 分析'}
                </span>
              )}
            </Button>
          </div>
        </div>

        {error && (
          <div className="p-4 mb-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <span className="text-red-700">{error}</span>
            </div>
          </div>
        )}

        {!hasAnalyzed && !isAnalyzing && !error && (
          <div className="p-6 bg-gray-50 border border-dashed border-gray-300 rounded-lg text-center">
            <Bot className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 mb-2">点击上方按钮，让 AI 为你分析这个投票</p>
            <p className="text-sm text-gray-400">AI 将分析提案内容、投票情况，并给出建议</p>
          </div>
        )}

        {isAnalyzing && (
          <div className="p-6 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 text-purple-600 animate-spin" />
              <span className="text-gray-600">AI 正在分析投票数据...</span>
            </div>
            <div className="mt-4 space-y-2">
              <div className="h-2 bg-gray-200 rounded animate-pulse w-3/4"></div>
              <div className="h-2 bg-gray-200 rounded animate-pulse w-1/2"></div>
              <div className="h-2 bg-gray-200 rounded animate-pulse w-2/3"></div>
            </div>
          </div>
        )}

        {hasAnalyzed && analysisResult && !isAnalyzing && (
          <div className="space-y-4">
            {analysisResult.isMock && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-600" />
                  <span className="text-sm text-yellow-700">
                    {analysisResult.mockReason || '当前使用模拟数据'}
                  </span>
                </div>
              </div>
            )}

            <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-purple-900 mb-1">提案摘要</h4>
                  <p className="text-gray-700">{analysisResult.summary}</p>
                </div>
              </div>
            </div>

            {analysisResult.keyPoints && analysisResult.keyPoints.length > 0 && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <h4 className="font-medium text-blue-900">关键要点</h4>
                </div>
                <ul className="space-y-1">
                  {analysisResult.keyPoints.map((point, index) => (
                    <li key={index} className="flex items-start gap-2 text-gray-700">
                      <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysisResult.risksAndBenefits && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysisResult.risksAndBenefits.risks && analysisResult.risksAndBenefits.risks.length > 0 && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                      <h4 className="font-medium text-red-900">潜在风险</h4>
                    </div>
                    <ul className="space-y-1">
                      {analysisResult.risksAndBenefits.risks.map((risk, index) => (
                        <li key={index} className="text-sm text-red-700">{risk}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {analysisResult.risksAndBenefits.benefits && analysisResult.risksAndBenefits.benefits.length > 0 && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <h4 className="font-medium text-green-900">潜在收益</h4>
                    </div>
                    <ul className="space-y-1">
                      {analysisResult.risksAndBenefits.benefits.map((benefit, index) => (
                        <li key={index} className="text-sm text-green-700">{benefit}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">投票建议</h4>
                  {analysisResult.explanation && (
                    <p className="text-sm text-gray-600">{analysisResult.explanation}</p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {analysisResult.confidence && (
                    <Badge variant="outline">
                      置信度: {(analysisResult.confidence * 100).toFixed(0)}%
                    </Badge>
                  )}
                  {analysisResult.recommendation && RECOMMENDATION_CONFIG[analysisResult.recommendation] && (
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${RECOMMENDATION_CONFIG[analysisResult.recommendation].color}`}>
                      {(() => {
                        const Icon = RECOMMENDATION_CONFIG[analysisResult.recommendation].icon;
                        return <Icon className="w-5 h-5" />;
                      })()}
                      <span className="font-medium">
                        {RECOMMENDATION_CONFIG[analysisResult.recommendation].label}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
}