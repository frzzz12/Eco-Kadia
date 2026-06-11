import { createContext, useContext, useEffect, useState } from 'react';
import { useSession } from '../lib/auth-client';
import api from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { data: session, isPending } = useSession();
  const [profile, setProfile] = useState(null);
  const [totalDeposits, setTotalDeposits] = useState(0);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const refetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  useEffect(() => {
    if (session?.user) {
      setIsLoadingProfile(true);
      Promise.all([
        api.get('/users/me'),
        api.get('/deposits'),
        api.get('/notifications').catch(() => ({ data: [] }))
      ])
      .then(([profileRes, depositsRes, notifsRes]) => {
        setProfile(profileRes.data.profile);
        setTotalDeposits(depositsRes.data.length || 0);
        setNotifications(notifsRes.data || []);
      })
      .catch(err => console.error("Failed to load profile:", err))
      .finally(() => setIsLoadingProfile(false));
    } else {
      setProfile(null);
      setTotalDeposits(0);
      setNotifications([]);
    }
  }, [session?.user?.id]);

  const value = {
    user: session?.user || null,
    session: session?.session || null,
    profile,
    totalDeposits,
    notifications,
    refetchNotifications,
    isLoading: isPending || isLoadingProfile,
    isAuthenticated: !!session?.user,
    refetchProfile: async () => {
      if (session?.user) {
        const [profileRes, depositsRes, notifsRes] = await Promise.all([
          api.get('/users/me'),
          api.get('/deposits'),
          api.get('/notifications').catch(() => ({ data: [] }))
        ]);
        setProfile(profileRes.data.profile);
        setTotalDeposits(depositsRes.data.length || 0);
        setNotifications(notifsRes.data || []);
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
