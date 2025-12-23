import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth } from '../firebase';
import OrderCard from '../components/OrderCard';
import { 
  FiPackage, FiRefreshCw, FiTrendingUp, FiCheckCircle, 
  FiUser, FiClock, FiTarget
} from 'react-icons/fi';
import { AnimatePresence } from 'framer-motion';

const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  const [partnerName, setPartnerName] = useState('Partner');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [stats, setStats] = useState({
    totalOrders: 0,
    completedOrders: 0,
    totalRevenue: 0,
    completedRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const user = auth.currentUser;

  // 1. Precise Live Clock Timer
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user) return;

    // 2. Fetch Partner Name from Firestore
    const partnerQuery = query(collection(db, "delivery_partners"), where("email", "==", user.email));
    const unsubPartner = onSnapshot(partnerQuery, (snapshot) => {
      if (!snapshot.empty) {
        setPartnerName(snapshot.docs[0].data().name || 'Partner');
      }
    });

    // 3. Real-time Stats Engine
    const q = query(
      collection(db, "orders"),
      where("riderId", "==", user.uid),
      orderBy("serverTimestamp", "desc")
    );

    const unsubOrders = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      let completed = 0;
      let totalRev = 0;
      let completedRev = 0;

      ordersData.forEach(order => {
        const amount = Number(order.totalAmount) || 0;
        totalRev += amount;
        
        if (order.status === 'delivered') {
          completed += 1;
          completedRev += amount;
        }
      });

      setStats({
        totalOrders: ordersData.length,
        completedOrders: completed,
        totalRevenue: totalRev,
        completedRevenue: completedRev,
      });

      // Filter active orders for the live list
      setOrders(ordersData.filter(o => ['ready', 'out_for_delivery'].includes(o.status)));
      setLoading(false);
    });

    return () => {
      unsubPartner();
      unsubOrders();
    };
  }, [user]);

  return (
    <div className="min-h-screen pb-24 bg-gray-50/50">
      
      {/* --- HEADER --- */}
      <div className="sticky top-0 z-30 border-b border-gray-100 shadow-sm bg-white/90 backdrop-blur-md">
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <img 
              src="/logo.png" 
              alt="DP Logo" 
              className="object-contain w-10 h-10 rounded-lg shadow-sm"
              onError={(e) => e.target.style.display='none'}
            />
            <div className="flex flex-col">
              <h1 className="text-xl font-black leading-none tracking-tighter text-gray-900 uppercase">
                DP <span className="text-brand-orange">Delivery</span>
              </h1>
              <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">
                Partner Portal
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 px-2 py-1 bg-green-50 rounded-full border border-green-100">
            <span className="relative flex w-2 h-2">
              <span className="absolute inline-flex w-full h-full bg-green-400 rounded-full opacity-75 animate-ping"></span>
              <span className="relative inline-flex w-2 h-2 bg-green-500 rounded-full"></span>
            </span>
            <span className="text-[9px] font-black text-green-700 uppercase">Online</span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        
        {/* --- PARTNER WELCOME & CLOCK --- */}
        <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-50 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="p-3 text-white shadow-lg bg-gradient-to-br from-orange-400 to-brand-orange rounded-2xl">
                <FiUser size={20} />
             </div>
             <div>
                <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Welcome back</p>
                <h2 className="text-lg font-black text-gray-800 truncate max-w-[140px]">
                   {partnerName}
                </h2>
             </div>
          </div>
          <div className="pl-4 text-right border-l border-gray-100">
             <div className="flex items-center justify-end gap-1 text-lg font-black text-brand-orange">
                {currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
             </div>
             <div className="text-gray-400 font-bold text-[9px] uppercase">
                {currentTime.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
             </div>
          </div>
        </div>

        {/* --- CORE STATISTICS GRID --- */}
        <div className="grid grid-cols-2 gap-3">
          {/* Total Tasks */}
          <div className="p-4 bg-white border border-gray-100 rounded-[2rem] shadow-sm">
            <div className="flex items-center gap-2 mb-1 text-gray-400">
              <FiPackage size={14}/>
              <span className="text-[9px] font-black uppercase tracking-wider">Total Tasks</span>
            </div>
            <p className="text-2xl font-black text-gray-800">{stats.totalOrders}</p>
          </div>

          {/* Completed Tasks */}
          <div className="p-4 bg-white border border-gray-100 rounded-[2rem] shadow-sm">
            <div className="flex items-center gap-2 mb-1 text-gray-400">
              <FiCheckCircle size={14} className="text-green-500"/>
              <span className="text-[9px] font-black uppercase tracking-wider">Completed</span>
            </div>
            <p className="text-2xl font-black text-green-600">{stats.completedOrders}</p>
          </div>

          {/* Total Revenue */}
          <div className="p-4 bg-white border border-gray-100 rounded-[2rem] shadow-sm">
            <div className="flex items-center gap-2 mb-1 text-gray-400">
              <FiTrendingUp size={14}/>
              <span className="text-[9px] font-black uppercase tracking-wider">Total Revenue</span>
            </div>
            <p className="text-2xl font-black text-gray-800">₹{stats.totalRevenue}</p>
          </div>

          {/* Completed Revenue */}
          <div className="p-4 bg-white border border-gray-100 rounded-[2rem] shadow-sm">
            <div className="flex items-center gap-2 mb-1 text-gray-400">
              <FiTarget size={14} className="text-brand-orange"/>
              <span className="text-[9px] font-black uppercase tracking-wider">Settled Rev.</span>
            </div>
            <p className="text-2xl font-black text-brand-orange">₹{stats.completedRevenue}</p>
          </div>
        </div>

        {/* --- ACTIVE LIST SECTION --- */}
        <div className="pt-4">
          <h3 className="flex items-center gap-2 px-2 mb-4 text-xs font-black tracking-widest text-gray-800 uppercase">
            <FiClock className="text-brand-orange" /> In-Progress Shipments
          </h3>

          {loading ? (
            <div className="flex flex-col items-center justify-center pt-10">
              <FiRefreshCw size={32} className="mb-2 text-brand-orange animate-spin" />
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center py-16 bg-white border-2 border-gray-100 border-dashed rounded-[2.5rem]">
              <FiCheckCircle size={40} className="mb-3 text-gray-100" />
              <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest text-center px-6">
                No active deliveries at the moment
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence mode='popLayout'>
                {orders.map((order, index) => (
                  <OrderCard key={order.id} order={order} index={index + 1} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;