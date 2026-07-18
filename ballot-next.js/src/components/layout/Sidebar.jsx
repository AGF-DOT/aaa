'use client';

import { Vote, Users, Settings, LogOut } from 'lucide-react';
import { useWallet } from '../../context/WalletContext';
import { usePathname } from 'next/navigation';

export function Sidebar() {
  const { disconnect } = useWallet();
  const pathname = usePathname();
  
  const menuItems = [
    { id: 'chairperson', label: 'Chairperson', icon: Users, href: '/chairperson' },
    { id: 'voter', label: 'Voter', icon: Vote, href: '/voter' },
    { id: 'settings', label: 'Settings', icon: Settings, href: '/dashboard/settings' },
  ];
  
  const getCurrentPage = () => {
    if (pathname === '/chairperson' || pathname === '/dashboard/chairperson') {
      return 'chairperson';
    }
    if (pathname === '/voter' || pathname === '/dashboard/voter') {
      return 'voter';
    }
    if (pathname === '/dashboard/settings') {
      return 'settings';
    }
    return 'chairperson';
  };
  
  const currentPage = getCurrentPage();
  
  return (
    <aside className="w-64 bg-gray-50 border-r border-gray-200 min-h-screen">
      <div className="p-4">
        <div className="flex items-center gap-2 mb-8">
          <Vote className="w-8 h-8 text-blue-600" />
          <span className="text-xl font-bold text-gray-900">Dashboard</span>
        </div>
        
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            return (
              <a
                key={item.id}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </a>
            );
          })}
        </nav>
        
        <div className="mt-8 pt-6 border-t border-gray-200">
          <button
            onClick={disconnect}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 font-medium transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Disconnect
          </button>
        </div>
      </div>
    </aside>
  );
}