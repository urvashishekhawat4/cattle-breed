import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function WelcomeScreen() {
  const { showWelcome, setShowWelcome, userName } = useAuth();
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    if (showWelcome) {
      setFadingOut(false);
      // Wait a moment before starting fade-out
      const timer = setTimeout(() => {
        setFadingOut(true);
        // Remove from DOM after fade-out completes
        setTimeout(() => {
          setShowWelcome(false);
        }, 500); 
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showWelcome, setShowWelcome]);

  if (!showWelcome) return null;

  return (
    <div 
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-blue-600 transition-opacity duration-500 pointer-events-none ${fadingOut ? 'opacity-0' : 'opacity-100'}`}
    >
      <div className="text-center text-white p-8">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4 animate-bounce">
          Welcome, {userName || 'User'}!
        </h1>
        <p className="text-xl md:text-2xl text-blue-100 animate-pulse">
          Let's analyze some cattle today.
        </p>
      </div>
    </div>
  );
}
