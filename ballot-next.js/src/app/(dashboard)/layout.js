'use client';

import { useWallet } from '../../context/WalletContext';
import { Sidebar } from '../../components/layout/Sidebar';

export default function DashboardLayout({ children, params }) {
  const { isConnected, account } = useWallet();
  
  if (!isConnected || !account) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-lg text-gray-600 mb-4">Please connect your wallet to access the dashboard</p>
          <button
            onClick={() => window.location.href = '/'}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 p-8">
        {children}
      </div>
    </div>
  );
}