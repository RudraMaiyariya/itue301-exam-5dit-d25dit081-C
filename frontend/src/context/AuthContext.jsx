import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'swiftparcel_auth';

const loadSavedAuth = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { customer: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    return {
      customer: parsed.customer || null,
      token: parsed.token || null,
      role: parsed.role || parsed.customer?.role || null,
    };
  } catch {
    return { customer: null, token: null, role: null };
  }
};

export const AuthProvider = ({ children }) => {
  const initial = loadSavedAuth();
  const [customer, setCustomer] = useState(initial.customer);
  const [token, setToken] = useState(initial.token);
  const [role, setRole] = useState(initial.role);

  const login = (customerData, authToken) => {
    const userRole = customerData?.role || 'customer';
    setCustomer(customerData);
    setToken(authToken);
    setRole(userRole);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ customer: customerData, token: authToken, role: userRole })
    );
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
};
