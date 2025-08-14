import DashboardLayout from '@/components/DashboardLayout';
import { Settings as SettingsIcon, Database, Mail, Globe, Shield } from 'lucide-react';

export default function Settings() {
  return (
    <DashboardLayout title="Settings">
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="text-center py-12">
            <SettingsIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Dashboard Settings</h3>
            <p className="text-gray-600 mb-6">
              Configuration options for your GA4 Analytics Dashboard.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <Database className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-sm font-medium text-blue-900">GA4 Configuration</div>
                <div className="text-xs text-blue-600">Property ID & API Keys</div>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <Mail className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <div className="text-sm font-medium text-green-900">Email Settings</div>
                <div className="text-xs text-green-600">SendGrid Configuration</div>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <Globe className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <div className="text-sm font-medium text-purple-900">Dashboard Settings</div>
                <div className="text-xs text-purple-600">Timezone & Preferences</div>
              </div>
              <div className="p-4 bg-yellow-50 rounded-lg">
                <Shield className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                <div className="text-sm font-medium text-yellow-900">Security</div>
                <div className="text-xs text-yellow-600">Access Control</div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Environment Variables</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="font-medium">GA4_PROPERTY_ID</span>
              <span className="text-gray-600">Your GA4 Property ID</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="font-medium">GOOGLE_APPLICATION_CREDENTIALS</span>
              <span className="text-gray-600">Path to service account JSON</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="font-medium">SENDGRID_API_KEY</span>
              <span className="text-gray-600">SendGrid API Key for emails</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="font-medium">FROM_EMAIL</span>
              <span className="text-gray-600">From email address</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}