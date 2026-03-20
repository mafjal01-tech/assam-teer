import React, { useState, useEffect } from 'react';
import { fetchCommonNumbers, saveCommonNumbers } from '../../lib/api';
import { CommonNumber } from '../../types';
import { Edit2, Plus } from 'lucide-react';

export default function ManageCommonNumbers() {
  const [numbers, setNumbers] = useState<CommonNumber[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<CommonNumber>>({ date: '', house: '', ending: '', direct: '', dream: '' });

  useEffect(() => {
    loadNumbers();
  }, []);

  const loadNumbers = async () => {
    try {
      const data = await fetchCommonNumbers();
      setNumbers(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveCommonNumbers(formData);
      setIsModalOpen(false);
      loadNumbers();
    } catch (error) {
      console.error(error);
    }
  };

  const openModal = (num?: CommonNumber) => {
    if (num) {
      setFormData(num);
    } else {
      setFormData({ date: new Date().toISOString().split('T')[0], house: '', ending: '', direct: '', dream: '' });
    }
    setIsModalOpen(true);
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Manage Common Numbers</h1>
        <button
          onClick={() => openModal()}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" /> Add Numbers
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
              <th className="p-4 font-semibold">Date</th>
              <th className="p-4 font-semibold">House</th>
              <th className="p-4 font-semibold">Ending</th>
              <th className="p-4 font-semibold">Direct</th>
              <th className="p-4 font-semibold">Dream</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {numbers.map((num) => (
              <tr key={num.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-900">{num.date}</td>
                <td className="p-4">{num.house}</td>
                <td className="p-4">{num.ending}</td>
                <td className="p-4">{num.direct}</td>
                <td className="p-4">{num.dream}</td>
                <td className="p-4 text-right">
                  <button onClick={() => openModal(num)} className="text-indigo-600 hover:text-indigo-900">
                    <Edit2 className="w-5 h-5 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">{formData.id ? 'Edit Numbers' : 'Add Numbers'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  disabled={!!formData.id}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">House</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                  value={formData.house}
                  onChange={(e) => setFormData({ ...formData, house: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ending</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                  value={formData.ending}
                  onChange={(e) => setFormData({ ...formData, ending: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Direct</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                  value={formData.direct}
                  onChange={(e) => setFormData({ ...formData, direct: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dream</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                  value={formData.dream}
                  onChange={(e) => setFormData({ ...formData, dream: e.target.value })}
                />
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
