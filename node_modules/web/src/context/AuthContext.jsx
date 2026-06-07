import { createContext, useContext, useEffect, useState } from 'react';
import { useSession } from '../lib/auth-client';
import api from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { data: session, isPending } = useSession();
  const [profile, setProfile] = useState(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  useEffect(() => {
    if (session?.user) {
      setIsLoadingProfile(true);
      api.get('/users/me')
        .then(res => {
          setProfile(res.data.profile);
        })
        .catch(err => console.error("Failed to load profile:", err))
        .finally(() => setIsLoadingProfile(false));
    } else {
      setProfile(null);
    }
  }, [session?.user?.id]);

  const value = {
    session,
    user: session?.user,
    profile,
    isPending: isPending,
    refetchProfile: async () => {
      if (session?.user) {
        const res = await api.get('/users/me');
        setProfile(res.data.profile);
      }
    }
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
