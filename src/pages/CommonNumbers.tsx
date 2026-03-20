import { useState, useEffect } from 'react';
import { fetchCommonNumbers } from '../lib/api';
import { CommonNumber } from '../types';
import { format } from 'date-fns';

export default function CommonNumbers() {
  const [numbers, setNumbers] = useState<CommonNumber[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCommonNumbers().then(data => {
      setNumbers(data);
      setLoading(false);
    }).catch(console.error);
  }, []);

  if (loading) {
    return <div className="text-center py-20">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Last 24 Hours Common Numbers</h1>
        <p className="text-gray-600 mb-8">
          Here you can find the common numbers for the last 24 hours. These numbers are based on previous results and mathematical calculations.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 font-semibold text-center">House</th>
                <th className="p-4 font-semibold text-center">Ending</th>
                <th className="p-4 font-semibold text-center">Direct</th>
                <th className="p-4 font-semibold text-center">Dream</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {numbers.map((num) => (
                <tr key={num.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-medium text-gray-900 whitespace-nowrap">{format(new Date(num.date), 'dd MMM yyyy')}</td>
                  <td className="p-4 text-center font-bold text-lg text-blue-600">{num.house || '-'}</td>
                  <td className="p-4 text-center font-bold text-lg text-purple-600">{num.ending || '-'}</td>
                  <td className="p-4 text-center font-bold text-lg text-green-600">{num.direct || '-'}</td>
                  <td className="p-4 text-center font-bold text-lg text-orange-600">{num.dream || '-'}</td>
                </tr>
              ))}
              {numbers.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500">No common numbers available yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
