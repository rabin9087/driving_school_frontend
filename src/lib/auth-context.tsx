import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { 
  getCurrentUser, 
  logout as logoutApi, 
  getStoredAuth,
  type User 
} from '@/lib/api/auth';
import {
  getCurrentUserRoles,
  getCurrentUserSalonMemberships,
  type UserRole,
  type SalonMembership,
} from '@/lib/api/users';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  profile: User | null;
  roles: UserRole[];
  salonMemberships: SalonMembership[];
  loading: boolean;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  isSuperAdmin: boolean;
  isSalonAdmin: (salonId?: string) => boolean;
  isSalonStaff: (salonId?: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [salonMemberships, setSalonMemberships] = useState<SalonMembership[]>([]);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  const refreshUser = async () => {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      
      if (currentUser) {
        const [userRoles, memberships] = await Promise.all([
          getCurrentUserRoles(),
          getCurrentUserSalonMemberships(),
        ]);
        setRoles(userRoles);
        setSalonMemberships(memberships);
      } else {
        setRoles([]);
        setSalonMemberships([]);
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
      setUser(null);
      setRoles([]);
      setSalonMemberships([]);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      setLoading(true);
      try {
        // Check for stored auth first
        const storedAuth = getStoredAuth();
        if (storedAuth.isAuthenticated) {
          setUser(storedAuth.user);
          // Refresh from server in background
          refreshUser();
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const signOut = async () => {
    try {
      await logoutApi();
    } finally {
      setUser(null);
      setRoles([]);
      setSalonMemberships([]);
      queryClient.clear();
    }
  };

  const isSuperAdmin = roles.some(r => r.role === 'super_admin');

  const isSalonAdmin = (salonId?: string): boolean => {
    if (isSuperAdmin) return true;
    if (!salonId) return salonMemberships.some(m => m.role === 'salon_admin');
    return salonMemberships.some(m => m.salonId === salonId && m.role === 'salon_admin');
  };

  const isSalonStaff = (salonId?: string): boolean => {
    if (isSuperAdmin) return true;
    if (!salonId) return salonMemberships.length > 0;
    return salonMemberships.some(m => m.salonId === salonId);
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    profile: user,
    roles,
    salonMemberships,
    loading,
    signOut,
    refreshUser,
    isSuperAdmin,
    isSalonAdmin,
    isSalonStaff,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
