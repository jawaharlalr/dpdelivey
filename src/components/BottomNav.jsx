import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiHome, FiUser, FiList } from 'react-icons/fi';
import { motion } from 'framer-motion';

const BottomNav = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  // Optimized base class with tap-highlight prevention
  const baseClass = "relative flex flex-col items-center justify-center w-full h-full transition-all duration-300 outline-none select-none";
  const activeClass = "text-brand-orange";
  const inactiveClass = "text-gray-400";

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 h-16 bg-white border-t border-gray-100 shadow-[0_-5px_15px_rgba(0,0,0,0.03)] pb-safe">
      {/* Changed to grid-cols-3 to match your 3 links */}
      <div className="grid h-full max-w-md grid-cols-3 mx-auto">
        
        {/* Tab 1: Home */}
        <Link to="/" className={`${baseClass} ${isActive('/') ? activeClass : inactiveClass}`}>
          <div className="flex flex-col items-center">
            <FiHome size={22} className={isActive('/') ? "mb-0.5" : ""} />
            <span className="text-[10px] font-bold tracking-tight">HOME</span>
          </div>
          {isActive('/') && (
            <motion.div 
              layoutId="activeTab" 
              className="absolute top-0 w-8 h-1 rounded-b-full bg-brand-orange" 
            />
          )}
        </Link>

        {/* Tab 2: Orders */}
        <Link to="/orders" className={`${baseClass} ${isActive('/orders') ? activeClass : inactiveClass}`}>
          <div className="flex flex-col items-center">
            <FiList size={22} className={isActive('/orders') ? "mb-0.5" : ""} />
            <span className="text-[10px] font-bold tracking-tight">ORDERS</span>
          </div>
          {isActive('/orders') && (
            <motion.div 
              layoutId="activeTab" 
              className="absolute top-0 w-8 h-1 rounded-b-full bg-brand-orange" 
            />
          )}
        </Link>

        {/* Tab 3: Profile */}
        <Link to="/profile" className={`${baseClass} ${isActive('/profile') ? activeClass : inactiveClass}`}>
          <div className="flex flex-col items-center">
            <FiUser size={22} className={isActive('/profile') ? "mb-0.5" : ""} />
            <span className="text-[10px] font-bold tracking-tight">PROFILE</span>
          </div>
          {isActive('/profile') && (
            <motion.div 
              layoutId="activeTab" 
              className="absolute top-0 w-8 h-1 rounded-b-full bg-brand-orange" 
            />
          )}
        </Link>

      </div>
    </nav>
  );
};

export default BottomNav;