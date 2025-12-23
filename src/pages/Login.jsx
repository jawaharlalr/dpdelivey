import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { collection, query, where, getDocs, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useNavigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { FiLock, FiUser, FiPhone, FiMail } from 'react-icons/fi'; // Removed FiTruck
import { FaSnowflake, FaGift, FaCandyCane } from 'react-icons/fa';

const Login = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const snowflakes = Array.from({ length: 25 });
  const bulbs = Array.from({ length: 14 });

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isRegistering) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        await setDoc(doc(db, "delivery_partners", user.uid), {
          uid: user.uid,
          name: name,
          email: email,
          phone: phone,
          role: 'delivery',
          status: 'active',
          joinedAt: serverTimestamp()
        });
        toast.success("Merry Christmas & Welcome aboard!");
        navigate('/');
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        const q = query(collection(db, "delivery_partners"), where("email", "==", email));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          await signOut(auth);
          toast.error("Access Denied: Not a registered partner.");
          setLoading(false);
          return;
        }
        toast.success(`Welcome back! 🎄`);
        navigate('/');
      }
    } catch (error) {
      toast.error(error.message);
    }
    setLoading(false);
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen p-6 overflow-hidden">
      <Toaster position="top-center" />
      
      {/* --- BACKGROUND IMAGE --- */}
      <div 
        className="absolute inset-0 z-0 bg-center bg-cover scale-110 blur-[3px]"
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1543589077-47d81606c1bf?q=80&w=2070&auto=format&fit=crop')` }}
      />
      <div className="absolute inset-0 z-0 bg-black/40" />

      {/* --- SNOWFALL ANIMATION --- */}
      {snowflakes.map((_, i) => (
        <motion.div
          key={i}
          initial={{ y: -20, x: Math.random() * 400, opacity: 0 }}
          animate={{ y: 1000, opacity: [0, 1, 1, 0] }}
          transition={{ duration: Math.random() * 5 + 5, repeat: Infinity, ease: "linear", delay: Math.random() * 10 }}
          className="absolute z-10 text-white pointer-events-none opacity-40"
          style={{ left: `${Math.random() * 100}%` }}
        >
          <FaSnowflake size={Math.random() * 10 + 10} />
        </motion.div>
      ))}

      {/* --- LOGIN FORM CARD --- */}
      <div className="relative z-20 w-full max-w-sm">
        
        {/* --- SERIAL LIGHTS --- */}
        <div className="absolute top-0 left-0 right-0 z-30 flex justify-between px-6 -translate-y-4 pointer-events-none">
          {bulbs.map((_, i) => (
            <div key={i} className="flex flex-col items-center">
              <div className="w-px h-4 bg-black/60" />
              <motion.div 
                animate={{ 
                  backgroundColor: i % 2 === 0 ? ["#ffeb3b", "#fbc02d", "#ffeb3b"] : ["#f44336", "#b71c1c", "#f44336"],
                  boxShadow: i % 2 === 0 ? ["0 0 12px #ffeb3b", "0 0 2px #ffeb3b", "0 0 12px #ffeb3b"] : ["0 0 12px #f44336", "0 0 2px #f44336", "0 0 12px #f44336"]
                }}
                transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.1 }}
                className="w-2.5 h-3 rounded-full shadow-lg"
              />
            </div>
          ))}
        </div>

        <motion.form 
          layout
          onSubmit={handleAuth}
          className="relative w-full p-8 space-y-5 border-white shadow-2xl bg-white/95 backdrop-blur-md rounded-[2.5rem] border-[6px]"
        >
          <div className="absolute top-0 left-0 right-0 h-4 bg-white rounded-t-full -translate-y-2 blur-[1px]" />

          <div className="relative text-center">
            {/* --- UPDATED LOGO BOX --- */}
            <div className="relative inline-block mb-3">
              <div className="flex items-center justify-center w-20 h-20 p-2 overflow-hidden bg-white border border-gray-100 shadow-lg rounded-2xl">
                <img 
                  src="/logo.png" 
                  alt="DP Delivery Logo" 
                  className="object-contain w-full h-full"
                  onError={(e) => { e.target.src = "https://via.placeholder.com/80?text=DP"; }}
                />
              </div>
              <motion.div 
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ repeat: Infinity, duration: 2.5 }}
                className="absolute z-10 text-4xl -top-6 -right-5"
              >
                🎅
              </motion.div>
            </div>
            
            <h1 className="text-3xl font-black tracking-tight text-gray-800">DP <span className="text-green-700">Delivery</span></h1>
            <p className="flex items-center justify-center gap-1 text-xs font-bold tracking-widest text-gray-500 uppercase">
              Partner Portal <FaCandyCane className="text-red-600" />
            </p>
          </div>
          
          <div className="py-2 space-y-4">
            <AnimatePresence mode="wait">
              {isRegistering && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  <div className="relative group">
                    <FiUser className="absolute left-4 top-3.5 text-green-700" />
                    <input 
                      type="text" placeholder="Full Name" 
                      className="w-full py-3.5 pl-12 pr-4 border-2 border-gray-100 bg-white rounded-2xl focus:border-green-700 transition-all outline-none text-sm font-medium"
                      onChange={(e) => setName(e.target.value)} required
                    />
                  </div>
                  <div className="relative group">
                    <FiPhone className="absolute left-4 top-3.5 text-green-700" />
                    <input 
                      type="tel" placeholder="Phone Number" 
                      className="w-full py-3.5 pl-12 pr-4 border-2 border-gray-100 bg-white rounded-2xl focus:border-green-700 transition-all outline-none text-sm font-medium"
                      onChange={(e) => setPhone(e.target.value)} required
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative group">
              <FiMail className="absolute left-4 top-3.5 text-green-700" />
              <input 
                type="email" placeholder="Email Address" 
                className="w-full py-3.5 pl-12 pr-4 border-2 border-gray-100 bg-white rounded-2xl focus:border-green-700 transition-all outline-none text-sm font-medium"
                onChange={(e) => setEmail(e.target.value)} value={email} required
              />
            </div>
            
            <div className="relative group">
              <FiLock className="absolute left-4 top-3.5 text-green-700" />
              <input 
                type="password" placeholder="Password" 
                className="w-full py-3.5 pl-12 pr-4 border-2 border-gray-100 bg-white rounded-2xl focus:border-green-700 transition-all outline-none text-sm font-medium"
                onChange={(e) => setPassword(e.target.value)} value={password} required
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="relative w-full py-4 overflow-hidden font-black text-white transition-all shadow-xl bg-gradient-to-r from-red-800 to-green-700 rounded-2xl active:scale-95 disabled:opacity-70 group"
          >
            <span className="relative z-10">{loading ? 'PROCESSING...' : (isRegistering ? 'CREATE ACCOUNT' : 'LOG IN')}</span>
            <motion.div 
              className="absolute inset-0 bg-white/10"
              initial={{ x: '-100%' }}
              whileHover={{ x: '100%' }}
              transition={{ duration: 0.5 }}
            />
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setIsRegistering(!isRegistering)}
              className="flex items-center justify-center w-full gap-2 text-xs font-black text-green-800 transition-colors hover:text-red-800"
            >
              {isRegistering ? "ALREADY A PARTNER? LOGIN" : "NEW PARTNER? CREATE ACCOUNT"} <FaGift />
            </button>
          </div>
        </motion.form>
      </div>

      <p className="z-10 mt-8 text-[10px] font-black tracking-widest text-white/50 uppercase">
        © 2025 DP Delivery • Merry Christmas
      </p>
    </div>
  );
};

export default Login;