import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Check if user is logged in on page load
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
    setLoading(false);
  }, []);

  // Login function
  const login = async (email, password) => {
    try {
      // This would be replaced with an actual API call
      const response = { 
        user: { 
          id: '123', 
          name: 'Test User', 
          email, 
          role: 'student' 
        }, 
        token: 'sample-jwt-token' 
      };
      
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setCurrentUser(response.user);
      return response.user;
    } catch (error) {
      throw new Error(error.message || 'Failed to login');
    }
  };

  // Register function
  const register = async (name, email, password) => {
    try {
      // This would be replaced with an actual API call
      const response = { 
        user: { 
          id: '123', 
          name, 
          email, 
          role: 'student' 
        }, 
        token: 'sample-jwt-token' 
      };
      
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setCurrentUser(response.user);
      return response.user;
    } catch (error) {
      throw new Error(error.message || 'Failed to register');
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
    navigate('/');
  };

  const value = {
    currentUser,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};