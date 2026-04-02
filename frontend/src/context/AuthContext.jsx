import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [userEmail, setUserEmail] = useState(localStorage.getItem('email'));
  const [userName, setUserName] = useState(localStorage.getItem('name') || '');
  const [profilePicture, setProfilePicture] = useState(localStorage.getItem('profilePicture') || '');
  const [showWelcome, setShowWelcome] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  useEffect(() => {
    if (userEmail) {
      localStorage.setItem('email', userEmail);
    } else {
      localStorage.removeItem('email');
    }
  }, [userEmail]);

  useEffect(() => {
    if (userName) {
      localStorage.setItem('name', userName);
    } else {
      localStorage.removeItem('name');
    }
  }, [userName]);

  useEffect(() => {
    if (profilePicture) {
      localStorage.setItem('profilePicture', profilePicture);
    } else {
      localStorage.removeItem('profilePicture');
    }
  }, [profilePicture]);

  const login = (newToken, email, name, pictureUrl) => {
    setToken(newToken);
    setUserEmail(email);
    setUserName(name || '');
    setProfilePicture(pictureUrl || '');
    setShowWelcome(true);
    navigate('/');
  };

  const logout = () => {
    setToken(null);
    setUserEmail(null);
    setUserName('');
    setProfilePicture('');
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ token, userEmail, userName, setUserName, profilePicture, setProfilePicture, showWelcome, setShowWelcome, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
