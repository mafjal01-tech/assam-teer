import { useState, useEffect } from 'react';
import { fetchStats } from '../../lib/api';
import { BarChart3, FileText, Hash, Calendar } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({ totalResults: 0, latestResultDate: 'N/A' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats().then(data => {
      setStats(data);
      setLoading(false);
    }).catch(console.error);
  }, []);

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
            <BarChart3 className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Results</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalResults}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-green-100 text-green-600 rounded-lg">
            <Calendar className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Latest Result</p>
            <p className="text-xl font-bold text-gray-900">{stats.latestResultDate}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
