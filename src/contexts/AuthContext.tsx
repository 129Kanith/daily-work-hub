import React, { createContext, useContext, useState, useEffect } from 'react';
import { axiosInstance } from '@/lib/axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'ADMIN' | 'EMPLOYEE';
  department?: {
    id: number;
    name: string;
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchUser = async () => {
    try {
      const response = await axiosInstance.get('/auth/me/');
      setUser(response.data);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch user:', error);
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      setUser(null);
      return null;
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token');
      if (token) {
        await fetchUser();
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (username: string, password: string) => {
    setLoading(true);
    try {
      // Step 1: Get JWT tokens from login endpoint
      const response = await axiosInstance.post('/auth/login/', {
        username,
        password,
      });

      const { access, refresh } = response.data;
      
      // Step 2: Store tokens in localStorage
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
<<<<<<< HEAD
=======

      // Fetch user data if not included in login response
      let userInfo = userData;
      if (!userInfo) {
        userInfo = await fetchUser();
      } else {
        setUser(userInfo);
      }

      // Only navigate if we have user data
      if (!userInfo) {
        throw new Error('Failed to fetch user information');
      }
>>>>>>> 1a6aceb6caa29480f7b67c60506b37244ee39682

      // Step 3: Fetch user data using /auth/me/ endpoint
      // Wait for user data to be fetched before proceeding
      const userData = await fetchUser();

      // Step 4: Ensure user data was fetched successfully
      if (!userData || !userData.role) {
        throw new Error('Failed to fetch user information after login');
      }

      // Step 5: Show success message
      toast.success('Login successful!');

<<<<<<< HEAD
      // Step 6: Navigate based on user role (safely)
      const userRole = userData.role;
      if (userRole === 'ADMIN') {
=======
      if (userInfo.role === 'ADMIN') {
>>>>>>> 1a6aceb6caa29480f7b67c60506b37244ee39682
        navigate('/admin/dashboard');
      } else if (userRole === 'EMPLOYEE') {
        navigate('/dashboard');
      } else {
        throw new Error('Invalid user role');
      }
    } catch (error: any) {
      // Clean up on error
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      setUser(null);
      
      const message = error.response?.data?.detail || error.message || 'Login failed. Please check your credentials.';
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    navigate('/login');
    toast.info('Logged out successfully');
  };

  const refreshUser = async () => {
    await fetchUser();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
