import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from './firebase';
import { Toaster } from 'react-hot-toast';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders'; // Import the new page
import Profile from './pages/Profile';
import BottomNav from './components/BottomNav';

const Loading = () => (
  <div className="flex items-center justify-center w-screen h-screen text-brand-orange">
    Loading...
  </div>
);

const AppLayout = ({ children }) => {
  const [user, loading] = useAuthState(auth);
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" />;

  return (
    <>
      <div className="pb-16">
        {children}
      </div>
      <BottomNav />
    </>
  );
};

function App() {
  return (
    <Router>
      <Toaster />
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Protected Routes */}
        <Route path="/" element={<AppLayout><Dashboard /></AppLayout>} />
        <Route path="/orders" element={<AppLayout><Orders /></AppLayout>} /> {/* New Route */}
        <Route path="/profile" element={<AppLayout><Profile /></AppLayout>} />
      </Routes>
    </Router>
  );
}

export default App;