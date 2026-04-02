import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function Profile() {
  const { token, userEmail, userName, setUserName, profilePicture, setProfilePicture } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    
    try {
      const res = await fetch('http://localhost:5000/api/profile/picture', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setProfilePicture(data.profile_picture_url);
      }
    } catch (err) {
      console.error("Image upload failed", err);
    }
  };

  const handleSave = async () => {
    if (!editName.trim()) return;
    setSaveLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: editName })
      });
      if (res.ok) {
        const data = await res.json();
        setUserName(data.name);
        setIsEditing(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center pb-2">
        <Link to="/" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Link>
      </div>

      {/* Account Info Card */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0 text-left">
        <div className="flex items-center space-x-6">
          <div className="relative group h-20 w-20 shrink-0 cursor-pointer" onClick={() => document.getElementById('profile-upload').click()}>
            {profilePicture ? (
              <img src={profilePicture} alt="Profile" className="h-20 w-20 rounded-full object-cover border-2 border-gray-100 shadow-sm" />
            ) : (
              <div className="h-20 w-20 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-3xl font-bold uppercase border-2 border-white shadow-sm">
                {(userName || userEmail).charAt(0)}
              </div>
            )}
            <div className="absolute inset-0 bg-black bg-opacity-40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-white text-xs font-semibold uppercase tracking-wider">Change</span>
            </div>
            <input type="file" id="profile-upload" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </div>
          <div>
            {!isEditing ? (
              <>
                <h2 className="text-2xl font-bold text-gray-900">
                  {userName || <span className="text-red-500 italic text-lg font-normal">Name not set</span>}
                </h2>
                <p className="text-gray-500">{userEmail}</p>
              </>
            ) : (
              <div className="flex flex-col space-y-2">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Enter your name"
                  autoFocus
                  className="px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-gray-500 text-sm pl-1">{userEmail}</p>
              </div>
            )}
          </div>
        </div>
        <div>
          {!isEditing ? (
            <button
              onClick={() => { setEditName(userName || ''); setIsEditing(true); }}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-sm font-medium transition whitespace-nowrap"
            >
              Edit Profile
            </button>
          ) : (
            <div className="flex space-x-2">
              <button
                onClick={handleSave}
                disabled={saveLoading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-50 whitespace-nowrap"
              >
                {saveLoading ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-sm font-medium transition whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
