import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { UploadCloud, CheckCircle, Activity, Loader2 } from 'lucide-react';

const BUFFALO_BREEDS = ["Bhadawari", "Mehsana", "Murrah", "Surti"];
const getSpecies = (breed) => BUFFALO_BREEDS.includes(breed) ? "Buffalo" : "Cattle";

export default function Dashboard() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { token } = useAuth();
  const fileInputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith('image/')) handleFile(droppedFile);
  };

  const handleFile = (f) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setError(null);
  };

  const analyzeImage = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('http://localhost:5000/api/predict', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to analyze image');
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
      {/* Upload Zone */}
      <div className="flex flex-col space-y-4">
        <h2 className="text-2xl font-bold text-gray-800">Scanner</h2>
        <div 
          onClick={() => fileInputRef.current.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={handleDrop}
          className="border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center p-12 bg-white cursor-pointer hover:bg-slate-50 transition-colors h-96 relative overflow-hidden"
        >
          {preview ? (
            <img src={preview} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-80" />
          ) : (
            <div className="text-center">
              <UploadCloud className="mx-auto h-12 w-12 text-slate-400" />
              <p className="mt-4 text-sm text-gray-600 font-medium">Click to upload or drag and drop</p>
              <p className="mt-1 text-xs text-gray-500">PNG, JPG, JPEG up to 10MB</p>
            </div>
          )}
          <input 
            type="file" className="hidden" ref={fileInputRef} 
            onChange={e => e.target.files[0] && handleFile(e.target.files[0])} accept="image/*"
          />
        </div>
        <div className="flex space-x-3">
          <button
            onClick={analyzeImage}
            disabled={!file || loading}
            className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 transition-all flex items-center justify-center"
          >
            {loading ? <Loader2 className="animate-spin h-5 w-5 mr-3" /> : null}
            {loading ? 'Analyzing...' : 'Analyze Image'}
          </button>
          
          {(file || result) && (
            <button
              onClick={() => { setFile(null); setPreview(null); setResult(null); setError(null); }}
              disabled={loading}
              className="py-4 px-6 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold shadow-sm focus:outline-none transition-all disabled:opacity-50"
              title="Clear Image"
            >
              Clear
            </button>
          )}
        </div>
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      </div>

      {/* Results Zone */}
      <div className="flex flex-col space-y-4">
        <h2 className="text-2xl font-bold text-gray-800">Insights</h2>
        <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm flex flex-col h-96">
          {!result ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <Activity className="h-16 w-16 mb-4 text-gray-200" />
              <p>Upload an image to see results</p>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in zoom-in duration-300">
              {/* Species Result */}
              <div className="pb-4 border-b border-gray-100">
                <div className="flex justify-between items-end mb-1">
                  <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Detected Species</span>
                  <span className="text-3xl font-black text-gray-900 tracking-tight">{getSpecies(result.breed)}</span>
                </div>
              </div>

              {/* Breed Result */}
              <div>
                <div className="flex justify-between items-end mb-2">
                  <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Detected Breed</span>
                  <span className="text-2xl font-bold text-gray-900">{result.breed.replace('_', ' ')}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div className="bg-blue-500 h-3 rounded-full" style={{ width: `${result.breed_confidence}%` }}></div>
                </div>
                <p className="text-right text-xs text-gray-500 mt-1">{result.breed_confidence}% confidence</p>
              </div>

              {/* BCS Result */}
              <div>
                <div className="flex justify-between items-end mb-2">
                  <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Body Condition Score</span>
                  <span className="text-2xl font-bold text-gray-900 capitalize">{result.bcs}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div className="bg-emerald-500 h-3 rounded-full" style={{ width: `${result.bcs_confidence}%` }}></div>
                </div>
                <p className="text-right text-xs text-gray-500 mt-1">{result.bcs_confidence}% confidence</p>
              </div>
              
              {result.logged_to_history && (
                <div className="flex items-center text-emerald-600 bg-emerald-50 p-3 rounded-lg text-sm font-medium mt-auto">
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Saved to your profile history automatically
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
