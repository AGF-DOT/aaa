'use client';

import { Settings as SettingsIcon, User, Key, Bell, Shield } from 'lucide-react';
import { useWallet } from '../../../context/WalletContext';

export default function SettingsPage() {
  const { account, isConnected } = useWallet();

  const settingsItems = [
    {
      icon: User,
      title: 'Account Settings',
      description: 'Manage your account information',
      action: 'Configure',
    },
    {
      icon: Key,
      title: 'Connected Wallet',
      description: isConnected 
        ? `Connected: ${account?.slice(0, 10)}...${account?.slice(-4)}`
        : 'Not connected',
      action: isConnected ? 'Disconnect' : 'Connect',
    },
    {
      icon: Bell,
      title: 'Notifications',
      description: 'Manage your notification preferences',
      action: 'Configure',
    },
    {
      icon: Shield,
      title: 'Privacy & Security',
      description: 'Control your privacy settings',
      action: 'Configure',
    },
  ];

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <SettingsIcon className="w-7 h-7 text-gray-600" />
          Settings
        </h1>
        <p className="text-gray-600 mt-2">
          Manage your account settings and preferences
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="divide-y divide-gray-200">
          {settingsItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <Icon className="w-6 h-6 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {item.title}
                      </h3>
                      <p className="text-gray-600 mt-1">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <button className="px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    {item.action}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">
          About Settings
        </h3>
        <p className="text-sm text-blue-700">
          Settings page is under development. More features will be added soon.
        </p>
      </div>
    </div>
  );
}
