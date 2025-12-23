import React, { useState } from "react";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiMapPin,
  FiPhone,
  FiCheckCircle,
  FiNavigation,
  FiChevronDown,
  FiChevronUp,
  FiInfo,
  FiClock,
  FiTag, // Added for discount icon
} from "react-icons/fi";
import toast from "react-hot-toast";

const OrderCard = ({ order, index }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!order || !order.status) return null;

  const isDelivered = order.status === "delivered";
  const isPaid = order.paymentStatus === "Paid";

  // Format the completion date if it exists
  const formattedCompletionTime = order.lastUpdated?.toDate
    ? order.lastUpdated.toDate().toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : null;

  const togglePaymentStatus = async (e) => {
    e.stopPropagation();
    try {
      const orderRef = doc(db, "orders", order.id);
      const newStatus = isPaid ? "Unpaid" : "Paid";
      await updateDoc(orderRef, { paymentStatus: newStatus });
      toast.success(`Marked as ${newStatus}`);
    } catch (error) {
      toast.error("Failed to update payment");
    }
  };

  const updatePaymentMethod = async (method) => {
    try {
      const orderRef = doc(db, "orders", order.id);
      await updateDoc(orderRef, { paymentMethod: method });
      toast.success(`Payment set to ${method}`);
    } catch (error) {
      toast.error("Failed to update method");
    }
  };

  const updateStatus = async (newStatus) => {
    try {
      const orderRef = doc(db, "orders", order.id);
      await updateDoc(orderRef, {
        status: newStatus,
        lastUpdated: serverTimestamp(),
      });
      toast.success(`Status: ${newStatus.replace(/_/g, " ")}`);
    } catch (error) {
      toast.error("Update failed");
    }
  };

  const statusColors = {
    placed: "bg-blue-100 text-blue-700",
    processing: "bg-yellow-100 text-yellow-700",
    ready: "bg-indigo-100 text-indigo-700",
    out_for_delivery: "bg-orange-100 text-brand-orange",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  return (
    <motion.div
      layout
      className="mb-4 overflow-hidden bg-white border border-gray-100 shadow-sm rounded-3xl"
    >
      {/* --- COLLAPSED HEADER --- */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between p-4 cursor-pointer active:bg-gray-50"
      >
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            {index && (
              <span className="bg-gray-800 text-white text-[10px] px-2 py-0.5 rounded-md font-black">
                {index}
              </span>
            )}
            
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${
                statusColors[order.status] || "bg-gray-100"
              }`}
            >
              {order.status?.replace(/_/g, " ")}
            </span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${
                isPaid ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
              }`}
            >
              {isPaid ? "PAID" : "UNPAID"}
            </span>
          </div>
          <h3 className="text-lg font-black text-gray-900 truncate">
            {order.userName || order.customerName}
          </h3>
          <p className="text-[10px] text-gray-400 font-mono break-all uppercase tracking-tight">
            ID: {order.id}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1 ml-2 shrink-0">
          <p
            className={`text-xl font-black ${
              isDelivered ? "text-green-600" : "text-brand-orange"
            }`}
          >
            ₹{order.totalAmount || 0}
          </p>
          <div className="p-1 text-gray-400 rounded-full bg-gray-50">
            {isOpen ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
          </div>
        </div>
      </div>

      {/* --- EXPANDABLE SECTION --- */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <div className="p-5 pt-0 border-t border-gray-50 bg-gray-50/30">
              {/* COMPLETED TIME */}
              {isDelivered && formattedCompletionTime && (
                <div className="flex items-center gap-2 p-3 mt-4 text-green-700 border border-green-100 bg-green-50 rounded-2xl">
                  <FiClock size={16} />
                  <div className="text-xs">
                    <p className="font-bold uppercase text-[9px] opacity-70">
                      Delivered At
                    </p>
                    <p className="font-black">{formattedCompletionTime}</p>
                  </div>
                </div>
              )}

              {/* PAYMENT TOGGLE & METHOD SECTION */}
              <div className="p-4 mt-4 bg-white border border-gray-100 shadow-sm rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-sm font-black text-gray-800">
                    <div className="flex items-center justify-center w-6 h-6 text-xs text-green-600 bg-green-100 rounded-full">
                      ₹
                    </div>
                    <span>Payment</span>
                  </div>
                  <button
                    onClick={togglePaymentStatus}
                    className={`px-4 py-1.5 rounded-xl text-[10px] font-black transition-all ${
                      isPaid ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
                    }`}
                  >
                    MARK AS {isPaid ? "UNPAID" : "PAID"}
                  </button>
                </div>

                <div className="flex gap-2">
                  {["COD", "UPI", "Card"].map((method) => (
                    <button
                      key={method}
                      onClick={() => updatePaymentMethod(method)}
                      className={`flex-1 py-2 text-[10px] font-black rounded-lg border transition-all ${
                        order.paymentMethod === method
                          ? "bg-gray-900 text-white border-gray-900"
                          : "bg-gray-50 text-gray-500 border-gray-200"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {/* Delivery Info */}
              <div className="flex items-start gap-3 px-1 mt-5">
                <FiMapPin className="mt-1 text-brand-red shrink-0" />
                <div className="text-sm">
                  <p className="font-black text-gray-800">Delivery Location</p>
                  <p className="leading-relaxed text-gray-500">
                    {order.shippingAddress?.line1}, {order.shippingAddress?.city} <br />
                    {order.shippingAddress?.state} - {order.shippingAddress?.zip}
                  </p>
                </div>
              </div>

              {/* Items Breakdown */}
              <div className="p-4 mt-4 bg-white border border-gray-100 rounded-2xl">
                <div className="flex items-center mb-3 space-x-2 text-gray-400">
                  <FiInfo size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">
                    Order Summary
                  </span>
                </div>
                <div className="space-y-3">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <p className="text-gray-600">
                        <span className="font-black text-brand-orange">
                          {item.qty}x
                        </span>{" "}
                        {item.name}
                        <span className="block text-[10px] text-gray-400">
                          {item.selectedWeight}
                        </span>
                      </p>
                      <p className="font-mono font-bold text-gray-800">
                        ₹{(item.price || 0) * (item.qty || 0)}
                      </p>
                    </div>
                  ))}

                  {/* --- DISCOUNT DETAILS --- */}
                  {(order.discountAmount > 0 || order.promoCode) && (
                    <div className="py-2 mt-2 space-y-1 border-t border-gray-100 border-dashed">
                      {order.promoCode && (
                        <div className="flex justify-between text-xs">
                          <span className="flex items-center gap-1 font-bold tracking-tighter text-gray-500 uppercase">
                            <FiTag className="text-green-500" /> Code: {order.promoCode}
                          </span>
                          <span className="font-black text-green-600">APPLIED</span>
                        </div>
                      )}
                      {order.discountAmount > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="font-bold tracking-tight text-green-600">Discount Savings</span>
                          <span className="font-bold text-green-600">- ₹{order.discountAmount}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex justify-between pt-3 mt-3 border-t border-gray-100">
                  <span className="font-black text-gray-900">Total Bill</span>
                  <span
                    className={`font-black text-lg ${
                      isDelivered ? "text-green-600" : "text-brand-red"
                    }`}
                  >
                    ₹{order.totalAmount || 0}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-3 mt-5">
                <a
                  href={`tel:${order.shippingAddress?.phone || order.customerPhone || ""}`}
                  className="flex items-center justify-center gap-2 py-3 font-black text-gray-700 transition-transform bg-white border border-gray-200 shadow-sm rounded-2xl active:scale-95"
                >
                  <FiPhone size={18} /> <span>CALL</span>
                </a>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${order.shippingAddress?.line1} ${order.shippingAddress?.city} ${order.shippingAddress?.zip}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 py-3 font-black text-gray-700 transition-transform bg-white border border-gray-200 shadow-sm rounded-2xl active:scale-95"
                >
                  <FiNavigation size={18} /> <span>MAP</span>
                </a>

                <div className="col-span-2 pt-2">
                  {order.status === "ready" && (
                    <button
                      onClick={() => updateStatus("out_for_delivery")}
                      className="flex items-center justify-center w-full gap-2 py-4 font-black text-white transition-all shadow-lg bg-brand-orange rounded-2xl shadow-orange-100 active:scale-95"
                    >
                      <FiCheckCircle size={20} /> START DELIVERY
                    </button>
                  )}
                  {order.status === "out_for_delivery" && (
                    <button
                      onClick={() => updateStatus("delivered")}
                      className="flex items-center justify-center w-full gap-2 py-4 font-black text-white transition-all bg-green-600 shadow-lg rounded-2xl shadow-green-100 active:scale-95"
                    >
                      <FiCheckCircle size={20} /> MARK DELIVERED
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default OrderCard;