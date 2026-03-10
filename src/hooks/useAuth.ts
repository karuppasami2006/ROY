import { useState, useEffect } from 'react';
import { User } from '../types';
import { getCurrentUser } from '../services/storage';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(getCurrentUser());

  useEffect(() => {
    const checkAuth = () => {
      const current = getCurrentUser();
      setUser(current);
    };
    
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  return { user, isAuthenticated: !!user };
};
