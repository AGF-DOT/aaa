'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Loader2, ExternalLink } from 'lucide-react';

export function TransactionToast({ transaction, onClose }) {
  const [status, setStatus] = useState('pending');

  useEffect(() => {
    if (transaction === 'pending') {
      setStatus('pending');
    } else if (transaction?.success) {
      setStatus('success');
    } else if (transaction?.success === false) {
      setStatus('error');
    }
  }, [transaction]);

  useEffect(() => {
    if (status === 'success') {
      const timer = setTimeout(() => {
        onClose?.();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [status, onClose]);

  if (!transaction) return null;

  const getStatusConfig = () => {
    switch (status) {
      case 'pending':
        return {
          icon: <Loader2 className="w-5 h-5 animate-spin" />,
          title: 'Processing Transaction',
          message: 'Waiting for confirmation...',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          textColor: 'text-yellow-700',
        };
      case 'success':
        return {
          icon: <CheckCircle className="w-5 h-5" />,
          title: 'Transaction Successful',
          message: 'Your transaction has been confirmed!',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          textColor: 'text-green-700',
        };
      case 'error':
        return {
          icon: <XCircle className="w-5 h-5" />,
          title: 'Transaction Failed',
          message: transaction.error || 'An error occurred',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-700',
        };
      default:
        return null;
    }
  };

  const config = getStatusConfig();
  if (!config) return null;

  return (
    <div className={`fixed bottom-4 right-4 z-50 w-96 p-4 rounded-lg border shadow-lg ${config.bgColor} ${config.borderColor}`}>
      <div className="flex items-start gap-3">
        <div className={`${config.textColor}`}>{config.icon}</div>
        <div className="flex-1">
          <h4 className={`font-semibold ${config.textColor}`}>{config.title}</h4>
          <p className={`text-sm ${config.textColor}`}>{config.message}</p>
          {transaction?.hash && (
            <div className="mt-2">
              <p className="text-xs text-gray-500 mb-1">Transaction Hash:</p>
              <code className="text-xs text-gray-700 break-all">{transaction.hash}</code>
              <a
                href={`https://explorer.public.zkevm-test.net/tx/${transaction.hash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 mt-2 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                View on Explorer
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          ×
        </button>
      </div>
    </div>
  );
}
