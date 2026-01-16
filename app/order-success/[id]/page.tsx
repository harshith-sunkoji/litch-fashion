"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { firestore } from "@/lib/firebaseConfig";
import { motion } from "framer-motion";
import { Check, ShoppingBag, ChevronRight, Package, Clock, MapPin } from "lucide-react";
import Header from "@/components/header";
import Link from "next/link";
import Image from "next/image";

export default function OrderSuccessPage() {
    const params = useParams();
    const router = useRouter();
    const orderId = params.id as string;

    const [order, setOrder] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!orderId) return;

        const fetchOrder = async () => {
            try {
                const docRef = doc(firestore, "orders", orderId);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setOrder(docSnap.data());
                } else {
                    // Handle case where order doesn't exist (maybe redirect or show error)
                    console.error("No such order!");
                }
            } catch (error) {
                console.error("Error fetching order:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
    }, [orderId]);

    if (loading) {
        return (
            <>
                <Header />
                <div className="min-h-screen flex items-center justify-center bg-white">
                    <div className="w-16 h-16 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
                </div>
            </>
        );
    }

    if (!order) {
        return (
            <>
                <Header />
                <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4 text-center">
                    <h1 className="text-2xl font-bold mb-2">Order Not Found</h1>
                    <p className="text-gray-600 mb-6">We couldn't find the order you're looking for.</p>
                    <Link
                        href="/shop"
                        className="px-8 py-3 bg-black text-white rounded-md text-sm font-medium hover:bg-gray-900 transition"
                    >
                        Return to Shop
                    </Link>
                </div>
            </>
        );
    }

    return (
        <>
            <Header />
            <div className="min-h-screen bg-white text-black pt-28 pb-16 px-4 sm:px-6 lg:px-8 font-sans">
                <div className="max-w-3xl mx-auto">

                    {/* Success Hero Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-12"
                    >
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-50 rounded-full mb-6 relative">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                            >
                                <Check className="w-10 h-10 text-green-600" strokeWidth={3} />
                            </motion.div>
                            <div className="absolute inset-0 rounded-full border border-green-100 animate-pulse"></div>
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-gray-900 mb-3">
                            Order Placed Successfully!
                        </h1>
                        <p className="text-gray-500 text-lg">
                            Thank you for shopping with Litch Fashion.
                        </p>
                        <p className="text-sm text-gray-400 mt-2">
                            Order ID: <span className="font-mono text-gray-600">#{orderId}</span>
                        </p>
                    </motion.div>

                    {/* Order Status Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="bg-gray-50 rounded-xl p-6 sm:p-8 border border-gray-100 shadow-sm mb-8"
                    >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-6 border-b border-gray-200">
                            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-gray-200">
                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                <span className="text-sm font-medium text-gray-700">Order Confirmed</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            {/* Shipping Info */}
                            <div>
                                <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <MapPin size={16} /> Shipping Address
                                </h3>
                                <div className="text-sm text-gray-600 leading-relaxed">
                                    <p className="font-medium text-black">{order.address.name}</p>
                                    <p>{order.address.houseNumber}, {order.address.addressLine}</p>
                                    <p>{order.address.locality}</p>
                                    <p>{order.address.city}, {order.address.state} - {order.address.pincode}</p>
                                    <p className="mt-2">Phone: {order.address.mobile}</p>
                                </div>
                            </div>

                            {/* Payment Info */}
                            <div>
                                <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Package size={16} /> Payment Summary
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Payment Method</span>
                                        <span className="font-medium text-black capitalize">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Subtotal</span>
                                        <span>₹{order.subtotal?.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Shipping</span>
                                        <span>₹{order.shippingFee?.toFixed(2)}</span>
                                    </div>
                                    {order.walletDeduction > 0 && (
                                        <div className="flex justify-between text-green-600">
                                            <span>Wallet Used</span>
                                            <span>- ₹{order.walletDeduction.toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between border-t border-gray-200 pt-2 mt-2">
                                        <span className="font-bold text-gray-900">Total Paid</span>
                                        <span className="font-bold text-gray-900">₹{order.finalAmount?.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Actions */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        className="flex flex-col sm:flex-row gap-4 justify-center"
                    >
                        <Link
                            href="/orders"
                            className="px-8 py-3 bg-white text-black border border-black rounded-md font-medium hover:bg-black hover:text-white transition flex items-center justify-center gap-2 group"
                        >
                            View My Orders
                            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </Link>

                        <Link
                            href="/"
                            className="px-8 py-3 bg-black text-white border border-black rounded-md font-medium hover:bg-gray-800 transition flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                        >
                            <ShoppingBag size={18} />
                            Continue Shopping
                        </Link>
                    </motion.div>

                </div>
            </div>
        </>
    );
}
