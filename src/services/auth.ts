import { User, UserRole } from '../types';
import { getData, STORAGE_KEYS, setCurrentUser } from './storage';

export const login = (email: string): User | null => {
  const users = getData<User>(STORAGE_KEYS.USERS);
  const user = users.find(u => u.email === email);
  if (user) {
    setCurrentUser(user);
    return user;
  }
  return null;
};

export const logout = () => {
  setCurrentUser(null);
};

export const register = (name: string, email: string, phone: string): User => {
  const users = getData<User>(STORAGE_KEYS.USERS);
  const newUser: User = {
    id: Math.random().toString(36).substr(2, 9),
    name,
    email,
    phone,
    role: UserRole.CUSTOMER
  };
  saveData(STORAGE_KEYS.USERS, [...users, newUser]);
  setCurrentUser(newUser);
  return newUser;
};

const saveData = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};
