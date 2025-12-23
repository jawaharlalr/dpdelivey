import React, { useEffect, useState } from 'react';
import { auth, db } from '../firebase';
import { signOut } from 'firebase/auth';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { FiLogOut, FiUser, FiTruck, FiPhone, FiMail, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Profile = () => {
  const navigate = useNavigate();
  const user = auth.currentUser;
  
  // loading is now used to show a spinner during initial fetch
  const [loading, setLoading] = useState(true); 
  const [partnerData, setPartnerData] = useState({
    name: 'Partner',
    phone: 'No Phone Linked',
    role: 'Delivery Partner',
    isActive: false,
    docId: null 
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.email) {
        setLoading(false);
        return;
      }

      try {
        const q = query(
          collection(db, "delivery_partners"), 
          where("email", "==", user.email)
        );
        
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const docSnap = querySnapshot.docs[0];
          const data = docSnap.data();
          setPartnerData({
            name: data.name || 'Partner',
            phone: data.phone || 'No Phone Linked',
            role: data.role || 'Delivery Partner',
            isActive: data.isActive ?? false,
            docId: docSnap.id
          });
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        toast.error("Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  const toggleStatus = async () => {
    if (!partnerData.docId) return;

    const newStatus = !partnerData.isActive;
    const loadingToast = toast.loading("Updating status...");
    
    try {
      const partnerRef = doc(db, "delivery_partners", partnerData.docId);
      await updateDoc(partnerRef, {
        isActive: newStatus
      });
      
      setPartnerData(prev => ({ ...prev, isActive: newStatus }));
      toast.success(newStatus ? "You are now ONLINE" : "You are now OFFLINE", { id: loadingToast });
    } catch (error) {
      toast.error("Failed to update status", { id: loadingToast });
      console.error(error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      toast.error("Logout failed");
    }
  };

  // Loading State UI
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <FiRefreshCw className="w-10 h-10 animate-spin text-brand-orange" />
        <p className="mt-4 font-medium text-gray-500">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 font-sans bg-gray-50">
      <div className="sticky top-0 z-10 px-5 py-4 bg-white shadow-sm">
        <h2 className="text-xl font-bold text-gray-800">My Profile</h2>
      </div>

      <div className="p-4 space-y-6">
        {/* User Card */}
        <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-orange-50 text-brand-orange shrink-0">
              <FiUser size={30} />
            </div>
            <div className="flex-1 overflow-hidden">
              <h3 className="text-lg font-bold text-gray-800 truncate">
                {partnerData.name}
              </h3>
              
              <div className="flex items-center mt-1 space-x-2 text-sm text-gray-500">
                <FiMail size={14} className="shrink-0" />
                <span className="truncate">{user?.email}</span>
              </div>
              
              <div className="flex items-center mt-1 space-x-2 text-sm text-gray-500">
                <FiPhone size={14} className="shrink-0" />
                <span>{partnerData.phone}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Status & Role Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-white border border-gray-100 shadow-sm rounded-xl">
            <p className="text-xs font-semibold tracking-wider text-gray-400 uppercase">Duty Role</p>
            <p className="flex items-center gap-2 mt-1 text-base font-bold text-gray-800 capitalize">
              <FiTruck className="text-brand-orange" /> {partnerData.role}
            </p>
          </div>

          <button 
            onClick={toggleStatus}
            className={`p-4 rounded-xl border transition-all text-left shadow-sm ${
              partnerData.isActive 
              ? 'bg-green-50 border-green-200' 
              : 'bg-gray-100 border-gray-200 opacity-80'
            }`}
          >
            <p className={`text-xs tracking-wider uppercase font-semibold ${partnerData.isActive ? 'text-green-600' : 'text-gray-500'}`}>
              Duty Status
            </p>
            <div className="flex items-center justify-between mt-1">
              <span className={`text-base font-black ${partnerData.isActive ? 'text-green-700' : 'text-gray-600'}`}>
                {partnerData.isActive ? 'ONLINE' : 'OFFLINE'}
              </span>
              <div className={`w-8 h-4 flex items-center rounded-full p-0.5 transition-colors ${partnerData.isActive ? 'bg-green-500' : 'bg-gray-400'}`}>
                <div className={`bg-white w-3 h-3 rounded-full shadow-md transform transition-transform ${partnerData.isActive ? 'translate-x-4' : 'translate-x-0'}`} />
              </div>
            </div>
          </button>
        </div>

        <div className="pt-4">
          <button 
            onClick={handleLogout}
            className="flex items-center justify-center w-full p-4 font-bold text-white transition bg-red-500 shadow-lg rounded-xl active:scale-95 shadow-red-100"
          >
            <FiLogOut className="mr-2" /> Logout Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;