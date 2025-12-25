"use client";

import { useEffect, useState } from "react";
import { auth, firestore } from "@/lib/firebaseConfig";
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Header } from "@/components/header"; // Ensure correct import path matching your file structure
import Image from "next/image";
import { MapPin, Calendar, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/* ---------------- TYPES ---------------- */

type OrderItem = {
  id: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  size: string;
  subtotal?: number;
};

type Order = {
  id: string;
  status: string;
  createdAtMillis: number;
  address: {
    name: string;
    mobile: number;
    addressLine: string;
    locality: string;
    city: string;
    state: string;
    pincode: number;
  };
  items: OrderItem[];
};

/* ---------------- HELPER ---------------- */

const formatDate = (millis: number) => {
  if (!millis) return "";
  return new Date(millis).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

/* ---------------- PAGE ---------------- */

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push("/signin");
        return;
      }

      try {
        const q = query(
          collection(firestore, "orders"),
          where("userId", "==", user.uid),
          orderBy("createdAtMillis", "desc")
        );

        const snap = await getDocs(q);

        const data: Order[] = snap.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as any),
        }));

        setOrders(data);
      } catch (err) {
        console.error("Failed to load orders:", err);
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, [router]);

  return (
    <main className="min-h-screen bg-neutral-50/50 font-sans text-neutral-900">
      <Header />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
       {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">
            My <span className="text-amber-600 font-light italic">Orders</span>
          </h1>
          <p className="text-neutral-600">Track your past purchases and delivery status.</p>
        </motion.div>

        {loading ? (
          /* Loading Skeleton */
          <div className="space-y-8">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-3xl p-6 shadow-sm border border-neutral-100 h-80 animate-pulse" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl shadow-sm border border-neutral-100 text-center px-4"
          >
            <div className="w-24 h-24 bg-neutral-50 rounded-full flex items-center justify-center mb-6">
              <ShoppingBag className="w-10 h-10 text-neutral-300" />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-neutral-900">No orders placed</h2>
            <p className="text-neutral-500 mb-8 max-w-md text-lg">
              You haven&apos;t placed any orders yet. Discover our latest collections and find your style.
            </p>
            <button
              onClick={() => router.push("/shop")}
              className="px-10 py-4 bg-neutral-900 text-white rounded-full font-semibold hover:bg-neutral-800 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-neutral-200"
            >
              Start Shopping
            </button>
          </motion.div>
        ) : (
          /* Orders List */
          <motion.div
            className="space-y-8"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
            }}
          >
            {orders.map((order) => (
              <motion.div
                key={order.id}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 },
                }}
                className="bg-white rounded-3xl shadow-sm border border-neutral-100 overflow-hidden hover:shadow-md transition-shadow duration-300 group"
              >
                {/* 1. Order Header */}
                <div className="bg-neutral-50/60 px-6 py-5 sm:px-8 sm:py-6 border-b border-neutral-100 flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
                  <div className="flex flex-wrap gap-x-8 gap-y-2">
                    <div>
                      <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                        Order Placed
                      </span>
                      <div className="flex items-center gap-2 font-medium text-neutral-900">
                        <Calendar size={16} className="text-neutral-400" />
                        {formatDate(order.createdAtMillis)}
                      </div>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                        Order ID
                      </span>
                      <span className="font-mono text-neutral-900 uppercase">
                        #{order.id.slice(-8)}
                      </span>
                    </div>
                    {/* Total Amount could go here if available in root object */}
                  </div>

                  <div className="self-start sm:self-center">
                    <span className={cn(
                      "inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold border",
                      order.status.toLowerCase() === "delivered"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    )}>
                      <span className={cn(
                        "w-2 h-2 rounded-full",
                        order.status.toLowerCase() === "delivered" ? "bg-emerald-500" : "bg-amber-500"
                      )} />
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* 2. Order Body */}
                <div className="p-6 sm:p-8 space-y-8">
                  <div className="divide-y divide-neutral-100">
                    {order.items.map((item) => (
                      <div key={item.id} className="py-6 first:pt-0 last:pb-0 flex flex-col sm:flex-row gap-6">
                        {/* Image */}
                        <div className="relative w-full sm:w-32 aspect-[3/4] sm:aspect-square bg-neutral-100 rounded-2xl overflow-hidden border border-neutral-200 shadow-sm flex-shrink-0">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>

                        {/* Details */}
                        <div className="flex-1 flex flex-col justify-between">
                          <div className="flex flex-col sm:flex-row justify-between gap-4">
                            <div>
                              <h3 className="text-lg sm:text-xl font-bold text-neutral-900 leading-snug">
                                {item.name}
                              </h3>
                              <div className="mt-2 flex flex-wrap gap-3 text-sm text-neutral-500">
                                <span className="bg-neutral-50 px-2 py-1 rounded-md border border-neutral-100">
                                  Size: <span className="font-semibold text-neutral-900">{item.size}</span>
                                </span>
                                <span className="bg-neutral-50 px-2 py-1 rounded-md border border-neutral-100">
                                  Qty: <span className="font-semibold text-neutral-900">{item.quantity}</span>
                                </span>
                              </div>
                            </div>
                            <div className="text-left sm:text-right">
                              <p className="text-xl font-bold text-neutral-900">
                                ₹{(item.subtotal ?? (item.price * item.quantity)).toLocaleString("en-IN")}
                              </p>
                              <p className="text-sm text-neutral-400 mt-1">
                                ₹{item.price.toLocaleString("en-IN")} each
                              </p>
                            </div>
                          </div>

                          {/* Action (Write Review, Buy Again etc - Placeholder) */}
                          <div className="mt-4 sm:mt-0 flex gap-4">
                            {/* Future buttons place */}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Footer / Address */}
                <div className="bg-neutral-50 px-6 py-6 sm:px-8 border-t border-neutral-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-neutral-200 shadow-sm flex-shrink-0 text-neutral-600">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1">
                        Delivery Address
                      </p>
                      <h4 className="font-semibold text-neutral-900">{order.address.name}</h4>
                      <p className="text-sm text-neutral-600 mt-0.5 leading-relaxed max-w-md">
                        {order.address.addressLine}, {order.address.locality}, {order.address.city}, {order.address.state} - {order.address.pincode}
                      </p>
                      <div className="mt-2 text-sm text-neutral-500">
                        Phone: <span className="text-neutral-900">{order.address.mobile}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto">
                    <button className="flex-1 md:flex-none items-center justify-center gap-2 px-5 py-2.5 bg-white border border-neutral-200 rounded-xl text-sm font-semibold text-neutral-700 hover:bg-neutral-50 hover:border-neutral-300 transition-colors shadow-sm">
                      Need Help?
                    </button>
                    <button className="flex-1 md:flex-none items-center justify-center gap-2 px-5 py-2.5 bg-neutral-900 border border-neutral-900 rounded-xl text-sm font-semibold text-white hover:bg-neutral-800 transition-all shadow-md shadow-neutral-200">
                      Track Order
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </main>
  );
}