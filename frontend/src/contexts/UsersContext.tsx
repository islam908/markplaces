import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { User } from '@/data/mockData';
import { useAuth } from '@/contexts/AuthContext';
import {
  fetchUsersApi,
  banUserApi,
  unbanUserApi,
  updateUserRoleApi,
  type ApiUser,
} from '@/services/adminService';

function mapApiUser(u: ApiUser): User {
  return {
    id: u.id,
    username: u.username,
    name: u.name,
    email: u.email,
    phone: u.phone || '',
    avatar: u.avatar || '',
    joinDate: u.joinDate,
    isBanned: u.isBanned,
    isAdmin: u.isAdmin || false,
  };
}

interface UsersContextType {
  users: User[];
  loading: boolean;
  loadUsers: () => Promise<void>;
  getUserById: (id: string) => User | undefined;
  updateUser: (userId: string, data: Partial<User>) => void;
  banUser: (userId: string) => Promise<void>;
  unbanUser: (userId: string) => Promise<void>;
  changeRole: (userId: string, role: string) => Promise<void>;
}

const UsersContext = createContext<UsersContextType | undefined>(undefined);

export const UsersProvider = ({ children }: { children: ReactNode }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();

  const loadUsers = useCallback(async () => {
    if (!currentUser?.isAdmin) return;
    setLoading(true);
    try {
      const res = await fetchUsersApi({ per_page: 100 });
      setUsers(res.data.map(mapApiUser));
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [currentUser?.isAdmin]);

  useEffect(() => {
    if (currentUser?.isAdmin) {
      loadUsers();
    }
  }, [currentUser?.isAdmin, loadUsers]);

  const getUserById = (id: string) => users.find(u => u.id === id);

  const updateUser = (userId: string, data: Partial<User>) => {
    setUsers(prev =>
      prev.map(user =>
        user.id === userId ? { ...user, ...data } : user
      )
    );
  };

  const banUser = async (userId: string) => {
    await banUserApi(userId);
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isBanned: true } : u));
  };

  const unbanUser = async (userId: string) => {
    await unbanUserApi(userId);
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isBanned: false } : u));
  };

  const changeRole = async (userId: string, role: string) => {
    await updateUserRoleApi(userId, role);
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isAdmin: role === 'admin' } : u));
  };

  return (
    <UsersContext.Provider value={{ users, loading, loadUsers, getUserById, updateUser, banUser, unbanUser, changeRole }}>
      {children}
    </UsersContext.Provider>
  );
};

export const useUsers = () => {
  const context = useContext(UsersContext);
  if (!context) {
    throw new Error('useUsers must be used within a UsersProvider');
  }
  return context;
};
