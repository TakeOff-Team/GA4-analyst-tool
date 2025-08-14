import DashboardLayout from '@/components/DashboardLayout';
import { Mail, Calendar, Send, Settings } from 'lucide-react';

export default function Reports() {
  return (
    <DashboardLayout title="Email Reports">
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="text-center py-12">
            <Mail className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Email Reporting System</h3>
            <p className="text-gray-600 mb-6">
              Automated email reports feature will be implemented here. 
              This will include SendGrid integration for reliable email delivery.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <Calendar className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-sm font-medium text-blue-900">Scheduled Reports</div>
                <div className="text-xs text-blue-600">Daily, Weekly, Monthly</div>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <Send className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <div className="text-sm font-medium text-green-900">Email Delivery</div>
                <div className="text-xs text-green-600">SendGrid Integration</div>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <Settings className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <div className="text-sm font-medium text-purple-900">Custom Templates</div>
                <div className="text-xs text-purple-600">HTML Email Templates</div>
              </div>
              <div className="p-4 bg-yellow-50 rounded-lg">
                <Mail className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                <div className="text-sm font-medium text-yellow-900">Recipients</div>
                <div className="text-xs text-yellow-600">Multiple Email Support</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}