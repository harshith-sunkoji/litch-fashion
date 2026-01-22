"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  collection,
  getDocs,
  query,
  where
} from "firebase/firestore";
import { firestore } from "@/lib/firebaseConfig";
import { motion } from "framer-motion";
import { Check, ShoppingBag, ChevronRight, Package, MapPin } from "lucide-react";
import Header from "@/components/header";
import Link from "next/link";

export default function OrderSuccessPage() {
  const params = useParams();
  const parentOrderId = params.id as string;

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!parentOrderId) return;

    const fetchOrders = async () => {
      try {
        const q = query(
          collection(firestore, "orders"),
          where("parentOrderId", "==", parentOrderId)
        );

        const snap = await getDocs(q);

        if (!snap.empty) {
          setOrders(snap.docs.map(doc => doc.data()));
        } else {
          console.error("No orders found");
        }
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [parentOrderId]);

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-16 h-16 border-4 border-black border-t-transparent rounded-full animate-spin" />
        </div>
      </>
    );
  }

  if (!orders.length) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex flex-col items-center justify-center">
          <h1 className="text-2xl font-bold">Order Not Found</h1>
          <Link href="/shop" className="mt-4 underline">
            Go Back to Shop
          </Link>
        </div>
      </>
    );
  }

  // Use first order for common info
  const order = orders[0];

  return (
    <>
      <Header />
      <div className="min-h-screen bg-white pt-28 pb-16 px-4">
        <div className="max-w-3xl mx-auto">

          {/* Success Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex w-20 h-20 bg-green-50 rounded-full items-center justify-center mb-6">
              <Check className="w-10 h-10 text-green-600" />
            </div>

            <h1 className="text-3xl font-light mb-2">
              Order Placed Successfully!
            </h1>

            <p className="text-gray-500">
               Order ID:
              <span className="font-mono ml-2">#{parentOrderId.substring(0, 23)}</span>
            </p>
          </motion.div>

          {/* Address + Payment */}
          <div className="bg-gray-50 rounded-xl p-6 border mb-8">
            <div className="grid sm:grid-cols-2 gap-8">

              {/* Address */}
              <div>
                <h3 className="text-sm font-semibold flex items-center gap-2 mb-4">
                  <MapPin size={16} /> Shipping Address
                </h3>
                <p className="font-medium">{order.address.name}</p>
                <p>{order.address.houseNumber}, {order.address.addressLine}</p>
                <p>{order.address.city}, {order.address.state}</p>
                <p>Phone: {order.address.mobile}</p>
              </div>

              {/* Payment */}
              <div>
                <h3 className="text-sm font-semibold flex items-center gap-2 mb-4">
                  <Package size={16} /> Payment Summary
                </h3>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Payment</span>
                    <span className="capitalize">{order.paymentMethod}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Total Paid</span>
                    <span className="font-bold">₹{order.finalAmount}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Ordered Items */}
          <div className="bg-white border rounded-xl p-6 mb-8">
            <h3 className="font-semibold mb-4">Items Ordered</h3>

            <div className="space-y-4">
              {orders.map((o, i) => (
                <div key={i} className="flex justify-between border-b pb-2">
                  <div>
                    <p className="font-medium">{o.items[0]?.name}</p>
                    <p className="text-sm text-gray-500">
                      Qty: {o.quantity}
                    </p>
                  </div>
                  <p>₹{o.itemTotal}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 justify-center">
            <Link
              href="/orders"
              className="px-6 py-3 border rounded-md hover:bg-black hover:text-white"
            >
              View My Orders
            </Link>

            <Link
              href="/"
              className="px-6 py-3 bg-black text-white rounded-md"
            >
              Continue Shopping
            </Link>
          </div>

        </div>
      </div>
    </>
  );
}
