'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  BarChart3, 
  Users, 
  FileText, 
  Globe, 
  Target, 
  Smartphone,
  Mail,
  Settings,
  TrendingUp,
  MessageCircle,
  Zap
} from 'lucide-react';

const navigation = [
  { name: 'Overview', href: '/', icon: TrendingUp },
  { name: 'Traffic', href: '/traffic', icon: BarChart3 },
  { name: 'Content', href: '/content', icon: FileText },
  { name: 'Audience', href: '/audience', icon: Users },
  { name: 'Conversions', href: '/conversions', icon: Target },
  { name: 'Devices', href: '/devices', icon: Smartphone },
  { name: 'VIBE with GA4', href: '/vibe', icon: MessageCircle },
  { name: 'AI Reports', href: '/ai-reports', icon: Zap },
  { name: 'Reports', href: '/reports', icon: Mail },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="bg-sidebar text-white w-64 min-h-screen flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">GA4 Analytics</h1>
            <p className="text-sm text-gray-400">Dashboard</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={`sidebar-nav flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-700'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-700">
        <div className="text-xs text-gray-400">
          <p>Last updated: {new Date().toLocaleTimeString()}</p>
        </div>
      </div>
    </div>
  );
}