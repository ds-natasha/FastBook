import { useState, useEffect, createContext } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import EditProfile from './pages/EditProfile'
import CreatePost from './pages/CreatePost'
import SinglePost from './pages/SinglePost'
import ProtectedRoute from './components/ProtectedRoute'
import axios from 'axios'

export const AuthContext = createContext(null);

function AppContent() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/users/me`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }).then(response => {
        setUser(response.data);
      }).catch(() => {
        // Token is invalid or expired
        localStorage.removeItem('accessToken');
      }).finally(() => {
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, []);

  const handleLoginSuccess = (tokenData) => {
    localStorage.setItem('accessToken', tokenData.access_token);
    axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/users/me`, {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`
      }
    }).then(response => {
      setUser(response.data);
      console.log("Logged in as:", response.data.username);
      navigate("/dashboard");
    }).catch(error => {
      console.error("Failed to fetch user data after login", error);
      localStorage.removeItem('accessToken');
    });
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('accessToken');
    console.log("Logged out");
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={user}>
      <Navbar user={user} onLogout={handleLogout} />
      <main className="container mx-auto mt-4 px-4">
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
            <Route path="/register" element={<Register />} />
            <Route element={<ProtectedRoute user={user} isLoading={isLoading} />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/create-post" element={<CreatePost />} />
              <Route path="/profile/:username" element={<Profile />} />
              <Route path="/profile/edit" element={<EditProfile />} />
              <Route path="/posts/:postId" element={<SinglePost />} />
            </Route>
        </Routes>
      </main>
    </AuthContext.Provider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
