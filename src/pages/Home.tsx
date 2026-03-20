import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchTodayResult, fetchTodayCommonNumbers, fetchResults, fetchSettings } from '../lib/api';
import { Result, CommonNumber, Settings } from '../types';
import { Clock, Calendar, ArrowRight, Activity, Lock } from 'lucide-react';
import { format } from 'date-fns';

export default function Home() {
  const [todayResult, setTodayResult] = useState<Result | null>(null);
  const [commonNumbers, setCommonNumbers] = useState<CommonNumber | null>(null);
  const [recentResults, setRecentResults] = useState<Result[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const loadData = async () => {
      try {
        const [today, common, recent, siteSettings] = await Promise.all([
          fetchTodayResult(),
          fetchTodayCommonNumbers(),
          fetchResults(),
          fetchSettings()
        ]);
        setTodayResult(today);
        setCommonNumbers(common);
        setRecentResults(recent.slice(0, 5));
        setSettings(siteSettings);
      } catch (error) {
        console.error('Failed to load data', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  const todayStr = format(new Date(), 'dd MMM yyyy');

  return (
    <div className="space-y-8">
      {/* Hero Section - Today's Result */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div 
          className="bg-red-700 text-white p-8 md:p-12 text-center relative overflow-hidden bg-cover bg-center"
          style={{ 
            backgroundImage: `url('${settings?.bannerUrl || '/theme-bg.png'}')`,
            backgroundColor: settings?.themeColor || '#b91c1c'
          }}
        >
          <div className="absolute top-0 left-0 w-full h-full bg-black/40"></div>
          <div className="relative z-10">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2 text-yellow-400 drop-shadow-md">Assam-Guwahati Teer Result</h1>
            <div className="flex items-center justify-center space-x-2 text-red-100 font-medium">
              <Calendar className="w-5 h-5" />
              <span>{todayStr}</span>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* FR Card */}
            <div className="bg-gray-50 rounded-xl p-8 text-center border border-gray-100 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-blue-500"></div>
              <h2 className="text-xl font-semibold text-gray-500 uppercase tracking-wider mb-2">First Round (FR)</h2>
              <p className="text-sm text-gray-400 mb-6">Result at {settings?.frTime || '03:45 PM'}</p>
              <div className="text-6xl md:text-8xl font-black text-gray-900 tracking-tighter">
                {todayResult?.fr_result || 'XX'}
              </div>
            </div>

            {/* SR Card */}
            <div className="bg-gray-50 rounded-xl p-8 text-center border border-gray-100 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-purple-500"></div>
              <h2 className="text-xl font-semibold text-gray-500 uppercase tracking-wider mb-2">Second Round (SR)</h2>
              <p className="text-sm text-gray-400 mb-6">Result at {settings?.srTime || '04:45 PM'}</p>
              <div className="text-6xl md:text-8xl font-black text-gray-900 tracking-tighter">
                {todayResult?.sr_result || 'XX'}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Recent Results Table */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">Last 30 Days Results</h3>
              <Link to="/assam-guwahati-teer-previous-results" className="text-red-600 hover:text-red-800 text-sm font-medium flex items-center">
                View Archive <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
                    <th className="p-4 font-semibold">Date</th>
                    <th className="p-4 font-semibold text-center">F/R</th>
                    <th className="p-4 font-semibold text-center">S/R</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentResults.map((result) => (
                    <tr key={result.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 font-medium text-gray-900">{format(new Date(result.date), 'dd MMM yyyy')}</td>
                      <td className="p-4 text-center font-bold text-lg text-blue-600">{result.fr_result || '-'}</td>
                      <td className="p-4 text-center font-bold text-lg text-purple-600">{result.sr_result || '-'}</td>
                    </tr>
                  ))}
                  {recentResults.length === 0 && (
                    <tr>
                      <td colSpan={3} className="p-8 text-center text-gray-500">No recent results found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Common Numbers Widget */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-orange-500 text-white p-4 text-center">
              <h3 className="text-lg font-bold">Today's Common Numbers</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <span className="text-gray-500 font-medium">House</span>
                  <span className="font-bold text-xl text-gray-900">{commonNumbers?.house || '-'}</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <span className="text-gray-500 font-medium">Ending</span>
                  <span className="font-bold text-xl text-gray-900">{commonNumbers?.ending || '-'}</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <span className="text-gray-500 font-medium">Direct</span>
                  <span className="font-bold text-xl text-gray-900">{commonNumbers?.direct || '-'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 font-medium">Dream</span>
                  <span className="font-bold text-xl text-gray-900">{commonNumbers?.dream || '-'}</span>
                </div>
              </div>
              <div className="mt-6 text-center">
                <Link to="/assam-guwahati-teer-common-number" className="text-orange-600 hover:text-orange-800 text-sm font-medium">
                  View full prediction list &rarr;
                </Link>
              </div>
            </div>
          </section>

          {/* Info Widget */}
          <section className="bg-red-50 rounded-2xl p-6 border border-red-100">
            <h3 className="text-lg font-bold text-red-900 mb-3 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-red-600" />
              Result Timings
            </h3>
            <ul className="space-y-3 text-red-800 text-sm">
              <li className="flex justify-between">
                <span>First Round (FR)</span>
                <span className="font-bold">{settings?.frTime || '03:45 PM'}</span>
              </li>
              <li className="flex justify-between">
                <span>Second Round (SR)</span>
                <span className="font-bold">{settings?.srTime || '04:45 PM'}</span>
              </li>
            </ul>
            <div className="mt-6 pt-4 border-t border-red-200 text-xs text-red-600 text-center">
              Current Time: {format(currentTime, 'hh:mm:ss a')}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
