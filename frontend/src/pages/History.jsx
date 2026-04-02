import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';

export default function History() {
  const { token } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, isAll: false, targetId: null });

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/history', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setHistory(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [token]);

  const requestClearAll = () => {
    setDeleteDialog({ isOpen: true, isAll: true, targetId: null });
  };

  const requestDeleteItem = (id) => {
    setDeleteDialog({ isOpen: true, isAll: false, targetId: id });
  };

  const confirmDelete = async () => {
    if (deleteDialog.isAll) {
      try {
        const res = await fetch('http://localhost:5000/api/history', {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) setHistory([]);
      } catch (err) {
        console.error(err);
      }
    } else if (deleteDialog.targetId) {
      try {
        const res = await fetch(`http://localhost:5000/api/history/${deleteDialog.targetId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) setHistory(history.filter(item => item.id !== deleteDialog.targetId));
      } catch (err) {
        console.error(err);
      }
    }
    setDeleteDialog({ isOpen: false, isAll: false, targetId: null });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center pb-2">
        <Link to="/" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Link>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800">Past Scans</h3>
          {history.length > 0 && !loading && (
            <button 
              onClick={requestClearAll}
              className="text-sm text-red-500 hover:text-red-700 font-medium flex items-center transition-colors px-2 py-1 rounded-md hover:bg-red-50 focus:outline-none"
            >
              <Trash2 className="h-4 w-4 mr-1.5" /> Clear All
            </button>
          )}
        </div>
        {loading ? (
          <p className="text-gray-500">Loading history...</p>
        ) : history.length === 0 ? (
          <div className="text-center bg-white rounded-2xl p-12 border border-gray-100">
            <p className="text-gray-500 text-lg">No scans performed yet.</p>
            <p className="text-sm text-gray-400 mt-2">Head over to the Home tab to analyze your first image!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map(log => (
              <div key={log.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div className="mb-4 sm:mb-0">
                  <p className="text-sm text-gray-400 mb-1">{new Date(log.timestamp).toLocaleString()}</p>
                  <p className="font-medium text-gray-900">{log.image_filename}</p>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="text-right">
                    <p className="text-xs text-gray-500 uppercase font-semibold">Breed</p>
                    <p className="text-blue-600 font-bold">{log.breed_result.replace('_', ' ')} <span className="text-gray-400 text-xs font-normal">({log.breed_confidence}%)</span></p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 uppercase font-semibold">BCS Status</p>
                    <p className="text-emerald-600 flex items-center justify-end font-bold capitalize">
                      {log.bcs_result} <span className="text-gray-400 text-xs font-normal ml-1">({log.bcs_confidence}%)</span>
                    </p>
                  </div>
                  <button 
                    onClick={() => requestDeleteItem(log.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors ml-4 focus:outline-none"
                    title="Delete Scan"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Delete Confirmation Modal */}
      {deleteDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-md transition-opacity">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden transform transition-all">
            <div className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Confirm Deletion</h3>
              <p className="text-sm text-gray-500 mb-6">
                {deleteDialog.isAll 
                  ? "Are you sure you want to delete all your past scans? This action cannot be undone."
                  : "Are you sure you want to delete this specific scan? This action cannot be undone."}
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setDeleteDialog({ isOpen: false, isAll: false, targetId: null })}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors focus:outline-none"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm transition-colors focus:outline-none"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
