'use client';

import { useState, useCallback } from 'react';
import { analyzeProposal, isAIEnabled } from '../services/aiService';

export function useAIProposal() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const runAnalysis = useCallback(async (proposalData) => {
    if (isAnalyzing) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const result = await analyzeProposal(proposalData);
      setAnalysisResult(result);
      setHasAnalyzed(true);
    } catch (err) {
      setError(err.message || 'Failed to analyze proposal');
      console.error('AI Analysis Error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  }, [isAnalyzing]);

  const clearAnalysis = useCallback(() => {
    setAnalysisResult(null);
    setHasAnalyzed(false);
    setError(null);
  }, []);

  const refreshAnalysis = useCallback((proposalData) => {
    clearAnalysis();
    runAnalysis(proposalData);
  }, [clearAnalysis, runAnalysis]);

  return {
    isAnalyzing,
    analysisResult,
    error,
    hasAnalyzed,
    isAIEnabled: isAIEnabled(),
    runAnalysis,
    clearAnalysis,
    refreshAnalysis,
  };
}