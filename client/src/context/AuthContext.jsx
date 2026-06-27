import { createContext, useState, useContext, useEffect } from 'react';
import { registroUser, loginRequest, verifyTokenRequest } from '../api/auth';
import Cookies from 'js-cookie';

export const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe estar dentro de AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [errors, setErrors] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [IsAuthenticated, setIsAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);

  const normalizeErrors = (data) => {
    if (Array.isArray(data)) {
      if (data.length > 0 && typeof data[0] === 'object' && data[0].field) {
        const field = {};
        const general = [];
        data.forEach((err) => {
          if (err.field) {
            field[err.field] = err.message;
          } else {
            general.push(err.message || err);
          }
        });
        setFieldErrors(field);
        return general;
      }
      return data;
    }
    if (typeof data === 'object' && data.message) {
      return [data.message];
    }
    return ['Error desconocido'];
  };

  const regUser = async (user) => {
    try {
      const res = await registroUser(user);
      setErrors([]);
      setFieldErrors({});
      return res;
    } catch (error) {
      const errs = normalizeErrors(error.response?.data);
      setErrors(errs);
      throw error;
    }
  };
  const logUser = async (user) => {
    try {
      const res = await loginRequest(user);
      setIsAuthenticated(true);
      setUser(res.data);
      setErrors([]);
      setFieldErrors({});
    } catch (error) {
      const errs = normalizeErrors(error.response?.data);
      setErrors(errs);
    }
  };
  const logout = () => {
    Cookies.remove('token');
    setUser(null);
    setIsAuthenticated(false);
  };
  useEffect(() => {
    if (errors.length > 0 || Object.keys(fieldErrors).length > 0) {
      const timer = setTimeout(() => {
        setErrors([]);
        setFieldErrors({});
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [errors, fieldErrors]);

  useEffect(() => {
    const CheckLogin = async () => {
      const cookies = Cookies.get();
      if (!cookies.token) {
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }
      try {
        const res = await verifyTokenRequest();
        if (!res.data) return setIsAuthenticated(false);
        setIsAuthenticated(true);
        setUser(res.data);
        setLoading(false);
      } catch (error) {
        setIsAuthenticated(false);
        setLoading(false);
      }
    };
    CheckLogin();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        regUser,
        logUser,
        IsAuthenticated,
        logout,
        user,
        loading,
        errors,
        fieldErrors,
      }}>
      {children}
    </AuthContext.Provider>
  );
};