"use client";

import { useEffect, useState } from "react";
import { auth, firestore } from "@/lib/firebaseConfig";
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  limit,
  startAfter,
  QueryDocumentSnapshot,
  DocumentData,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Header } from "@/components/header";
import Image from "next/image";
import { MapPin, ShoppingBag, Package, Check, Star, Loader2 } from "lucide-react";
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
  status?: string;
};

type Order = {
  id: string;
  status: string;
  createdAt: number;
  hasRated?: boolean;
  trackingId?: string;
  deliveredAt?: number; // Added for return window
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
    month: "short",
    day: "numeric",
  });
};

/* ---------------- PAGE ---------------- */

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Pagination State
  const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentUserUid, setCurrentUserUid] = useState<string | null>(null);

  const fetchOrders = async (uid: string, isInitial: boolean = false) => {
    try {
      if (isInitial) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const ordersRef = collection(firestore, "orders");
      let q;

      if (isInitial) {
        q = query(
          ordersRef,
          where("userId", "==", uid),
          orderBy("createdAt", "desc"),
          limit(3)
        );
      } else if (lastVisible) {
        q = query(
          ordersRef,
          where("userId", "==", uid),
          orderBy("createdAt", "desc"),
          startAfter(lastVisible),
          limit(3)
        );
      } else {
        setLoadingMore(false);
        return;
      }

      const snap = await getDocs(q);

      const newOrders: Order[] = snap.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as any),
      }));

      // Pagination Logic
      if (snap.docs.length < 5) {
        setHasMore(false);
      } else {
        setHasMore(true);
        setLastVisible(snap.docs[snap.docs.length - 1]);
      }

      if (isInitial) {
        setOrders(newOrders);
      } else {
        setOrders((prev) => [...prev, ...newOrders]);
      }
    } catch (err) {
      console.error("Failed to load orders:", err);
    } finally {
      if (isInitial) {
        setLoading(false);
      } else {
        setLoadingMore(false);
      }
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push("/signin");
        return;
      }
      setCurrentUserUid(user.uid);
      fetchOrders(user.uid, true);
    });

    return () => unsub();
  }, [router]);

  const handleLoadMore = () => {
    if (currentUserUid && !loadingMore && hasMore) {
      fetchOrders(currentUserUid, false);
    }
  };

  return (
    <main className="min-h-screen bg-neutral-50/50 font-sans text-neutral-900">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            My <span className="text-amber-600 font-light italic">Orders</span>
          </h1>
          <p className="text-neutral-600 text-sm sm:text-base">
            Track your past purchases and delivery status.
          </p>
        </motion.div>

        {loading ? (
          /* Loading Skeleton */
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-4 shadow-sm border border-neutral-100 h-64 animate-pulse"
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-16 bg-white rounded-3xl shadow-sm border border-neutral-100 text-center px-6"
          >
            <div className="w-20 h-20 bg-neutral-50 rounded-full flex items-center justify-center mb-6">
              <ShoppingBag className="w-8 h-8 text-neutral-300" />
            </div>
            <h2 className="text-xl font-bold mb-2 text-neutral-900">
              No orders placed
            </h2>
            <p className="text-neutral-500 mb-8 max-w-xs text-sm">
              You haven&apos;t placed any orders yet. Discover our latest
              collections.
            </p>
            <button
              onClick={() => router.push("/shop")}
              className="px-8 py-3 bg-neutral-900 text-white rounded-full text-sm font-semibold hover:bg-neutral-800 transition-all shadow-lg shadow-neutral-200"
            >
              Start Shopping
            </button>
          </motion.div>
        ) : (
          /* Orders List */
          <motion.div
            className="space-y-6"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
            }}
          >
            {orders.map((order) => {
              const isDelivered = order.status.toLowerCase() === "delivered";
              const hasRated = order.hasRated || false;

              // 7-day check: If deliveredAtMillis is missing (legacy), assume it's allowed OR handle as you wish. 
              // Better to default to TRUE for now if user wants to see the button for testing, 
              // or strictly enforce it only if the field exists.
              const now = Date.now();
              const sevenDays = 7 * 24 * 60 * 60 * 1000;

              const isWithinReturnWindow =
                isDelivered &&
                (!order.deliveredAt || (now - order.deliveredAt <= sevenDays));

              return (
                <motion.div
                  key={order.id}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: { opacity: 1, y: 0 },
                  }}
                  className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden hover:shadow-md transition-shadow duration-300"
                >
                  {/* 1. Order Header */}
                  <div className="bg-neutral-50/60 px-4 py-4 sm:px-6 border-b border-neutral-100 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg border border-neutral-200 shadow-sm text-neutral-500">
                        <Package size={20} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "inline-block w-2 h-2 rounded-full",
                              isDelivered ? "bg-emerald-500" : "bg-amber-500"
                            )}
                          />
                          <h3 className="font-semibold text-neutral-900 capitalize text-sm sm:text-base">
                            {order.status}
                          </h3>
                        </div>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          On {formatDate(order.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="text-xs text-neutral-400 font-mono pl-12 sm:pl-0">
                      ID: #{order.id.slice(-8)}
                    </div>
                  </div>

                  {/* 2. Order Body */}
                  <div className="p-4 sm:p-6 space-y-6">
                    <div className="divide-y divide-neutral-100">
                      {orders.length > 0 &&
                        order.items.map((item) => (
                          <div
                            key={item.id}
                            className="py-4 first:pt-0 last:pb-0 flex flex-row gap-4"
                          >
                            <div className="relative w-24 h-32 sm:w-28 sm:h-36 bg-neutral-100 rounded-lg overflow-hidden border border-neutral-200 shadow-sm flex-shrink-0">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div className="flex-1 flex flex-col justify-between py-1">
                              <div>
                                <h3 className="text-sm sm:text-lg font-bold text-neutral-900 leading-snug line-clamp-2">
                                  {item.name}
                                </h3>
                                <div className="mt-2 flex flex-wrap gap-2 text-xs text-neutral-500">
                                  <span className="bg-neutral-50 px-2 py-1 rounded border border-neutral-100">
                                    Size:{" "}
                                    <strong className="text-neutral-900">
                                      {item.size}
                                    </strong>
                                  </span>
                                  <span className="bg-neutral-50 px-2 py-1 rounded border border-neutral-100">
                                    Qty:{" "}
                                    <strong className="text-neutral-900">
                                      {item.quantity}
                                    </strong>
                                  </span>
                                </div>
                              </div>
                              <div className="mt-2">
                                <p className="text-base sm:text-lg font-bold text-neutral-900">
                                  ₹
                                  {(
                                    item.subtotal ??
                                    item.price * item.quantity
                                  ).toLocaleString("en-IN")}
                                </p>
                                {item.quantity > 1 && (
                                  <p className="text-xs text-neutral-400">
                                    ₹{item.price.toLocaleString("en-IN")} each
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* 3. Footer / Address */}
                  {order.address && (
                    <div className="bg-neutral-50 px-4 py-4 sm:px-6 border-t border-neutral-100">
                      <div className="flex items-start gap-3 mb-4">
                        <MapPin
                          size={16}
                          className="text-neutral-400 mt-1 flex-shrink-0"
                        />
                        <div className="text-sm text-neutral-600 leading-relaxed">
                          <span className="font-semibold text-neutral-900 block mb-0.5">
                            Delivery to {order.address.name}
                          </span>
                          {order.address.city}, {order.address.state}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {/* 1. Left Button Logic: Cancel vs Return vs Hidden */}
                        {order.status.toLowerCase() === "placed" && (
                          <button
                            onClick={() => router.push(`/orders/${order.id}/cancel`)}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-neutral-200 rounded-lg text-xs sm:text-sm font-semibold text-neutral-700 shadow-sm active:scale-95 transition-transform hover:bg-neutral-50"
                          >
                            Cancel Order
                          </button>
                        )}

                        {isDelivered && isWithinReturnWindow && (
                          <button
                            onClick={() => router.push(`/orders/${order.id}/return`)}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-neutral-200 rounded-lg text-xs sm:text-sm font-semibold text-neutral-700 shadow-sm active:scale-95 transition-transform hover:bg-neutral-50"
                          >
                            Return / Replace
                          </button>
                        )}

                        {/* Need Help Button: Visible for Placed or Shipped */}
                        {["placed", "shipped"].includes(order.status.toLowerCase()) && (
                          <button
                            onClick={() => router.push("/contact")}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-neutral-200 rounded-lg text-xs sm:text-sm font-semibold text-neutral-700 shadow-sm active:scale-95 transition-transform hover:bg-neutral-50"
                          >
                            Need Help
                          </button>
                        )}

                        {/* 2. Right Button Logic: Track vs Rate vs Rated */}
                        {isDelivered ? (
                          hasRated ? (
                            // State: Delivered & Rated
                            <div className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs sm:text-sm font-semibold text-emerald-700 shadow-sm cursor-default">
                              <Check size={16} strokeWidth={2.5} />
                              <span>Rated</span>
                            </div>
                          ) : (
                            // State: Delivered & Not Rated
                            <button
                              onClick={() =>
                                router.push(`/orders/${order.id}/review`)
                              }
                              className="flex items-center justify-center gap-2 px-4 py-2 bg-neutral-900 border border-neutral-900 rounded-lg text-xs sm:text-sm font-semibold text-white shadow-sm active:scale-95 transition-transform"
                            >
                              <Star size={16} className="fill-white/20" /> Rate
                              & Review
                            </button>
                          )
                        ) : (
                          // State: Processing / Shipped -> Track Order if trackingId exists
                          order.trackingId ? (
                            <button className="flex items-center justify-center gap-2 px-4 py-2 bg-neutral-900 border border-neutral-900 rounded-lg text-xs sm:text-sm font-semibold text-white shadow-sm active:scale-95 transition-transform">
                              Track Order
                            </button>
                          ) : null
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}

            {/* Show More Button */}
            {hasMore && (
              <div className="flex justify-center mt-8 pb-8">
                <button
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="flex items-center justify-center gap-2 px-8 py-3 bg-white border border-neutral-200 rounded-full text-sm font-semibold text-neutral-900 shadow-sm hover:bg-neutral-50 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      Loading more...
                    </>
                  ) : (
                    "Show More Orders"
                  )}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </main>
  );
}