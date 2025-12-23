import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../firebase';
import OrderCard from '../components/OrderCard';
import { FiPackage, FiSearch, FiX, FiRefreshCcw } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "orders"),
      where("riderId", "==", user.uid),
      orderBy("serverTimestamp", "desc") 
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setOrders(ordersData);
      setLoading(false);
    }, (error) => {
      console.error("Firestore Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredOrders = orders.filter(order => {
    const status = (order.status || '').toLowerCase();
    let matchesStatus = true;

    if (filter === 'Active') {
      matchesStatus = ['placed', 'processing', 'packed', 'out_for_delivery', 'ready_for_pickup', 'ready'].includes(status);
    } else if (filter === 'Completed') {
      matchesStatus = ['delivered', 'picked_up', 'cancelled'].includes(status);
    }

    const searchLower = searchTerm.toLowerCase();
    const orderId = (order.orderId || order.id || '').toLowerCase();
    const customerName = (order.userName || order.customerName || order.shippingAddress?.name || '').toLowerCase();
    const phone = (order.shippingAddress?.phone || order.customerPhone || '');
    
    const matchesSearch = 
      orderId.includes(searchLower) || 
      customerName.includes(searchLower) || 
      phone.includes(searchLower);

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="min-h-screen pb-24 bg-gray-50">
      <div className="sticky top-0 z-30 bg-white shadow-md">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-black text-gray-900">Assignments</h2>
              <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Partner Dashboard</p>
            </div>
            <div className="flex flex-col items-end">
              <span className="px-3 py-1 text-xs font-black rounded-lg text-brand-orange bg-orange-50">
                {filteredOrders.length}
              </span>
            </div>
          </div>

          <div className="relative mb-4 group">
            <FiSearch className="absolute text-gray-400 left-4 top-3.5 group-focus-within:text-brand-orange transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search ID, Name, or Phone..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-3.5 pl-12 pr-10 text-sm border-none bg-gray-100 rounded-2xl focus:ring-2 focus:ring-brand-orange focus:bg-white transition-all shadow-inner"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="absolute right-4 top-3.5 text-gray-400 hover:text-brand-red">
                <FiX size={20} />
              </button>
            )}
          </div>

          <div className="flex gap-1 p-1 bg-gray-100 rounded-xl">
            {['All', 'Active', 'Completed'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setFilter(tab)}
                className={`flex-1 py-2.5 text-xs font-black rounded-lg transition-all transform active:scale-95 ${
                  filter === tab ? 'bg-white text-brand-orange shadow-sm' : 'text-gray-500'
                }`}
              >
                {tab === 'Completed' ? 'HISTORY' : tab.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center pt-32 space-y-4">
            <FiRefreshCcw className="text-brand-orange animate-spin" size={32} />
            <p className="text-sm font-bold text-gray-400">Syncing with server...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center pt-32 text-center">
            <div className="p-6 mb-4 bg-white rounded-full shadow-inner">
              <FiPackage size={48} className="text-gray-200" />
            </div>
            <h3 className="text-lg font-bold text-gray-800">No Orders Found</h3>
          </motion.div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode='popLayout'>
              {filteredOrders.map((order, index) => (
                <OrderCard 
                  key={order.id} 
                  order={order} 
                  index={index + 1} // <--- Pass the index + 1 as S.No
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;