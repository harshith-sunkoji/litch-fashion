"use client";

import { useEffect, useState, use } from "react";
import { auth, firestore } from "@/lib/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Header } from "@/components/header";
import Image from "next/image";
import { AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

/* ---------------- TYPES ---------------- */
type OrderItem = {
    id: string;
    name: string;
    image: string;
    price: number;
    quantity: number;
    size: string;
};

type Order = {
    id: string;
    status: string;
    items: OrderItem[];
};

const CANCEL_REASONS = [
    "Ordered by mistake",
    "Found a better price",
    "Item won't arrive on time",
    "Changed my mind",
    "Duplicate order",
    "Other",
];

export default function CancelOrderPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const router = useRouter();
    // Unwrap params using React.use()
    const { id } = use(params);

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [reason, setReason] = useState("");
    const [customReason, setCustomReason] = useState("");

    useEffect(() => {
        const fetchOrder = async () => {
            if (!auth.currentUser || !id) return;
            try {
                const docRef = doc(firestore, "orders", id);
                const snap = await getDoc(docRef);
                if (snap.exists()) {
                    const data = snap.data();
                    if (data.userId !== auth.currentUser.uid) {
                        router.push("/orders");
                        return;
                    }
                    setOrder({ id: snap.id, ...data } as Order);
                }
            } catch (err) {
                console.error("Error fetching order:", err);
            } finally {
                setLoading(false);
            }
        };

        const unsub = onAuthStateChanged(auth, (user) => {
            if (!user) {
                router.push("/signin");
            } else {
                fetchOrder();
            }
        });

        return () => unsub();
    }, [id, router]);

    const handleConfirmCancel = async () => {
        if (!order) return;
        if (!reason) {
            alert("Please select a reason for cancellation");
            return;
        }

        setSubmitting(true);
        try {
            const finalReason = reason === "Other" ? customReason : reason;

            await updateDoc(doc(firestore, "orders", order.id), {
                status: "cancel",
                cancelReason: finalReason,
                cancelledAt: Date.now()
            });

            setOrder({ ...order, status: "cancel" });
            router.back(); // Go back to orders list
        } catch (e) {
            console.error(e);
            alert("Failed to cancel order");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-neutral-900 border-t-transparent rounded-full animate-spin"></div>
            </div>
        )
    }

    if (!order) return null;

    // Since it's one doc per product, we assume items[0] is the main product
    const product = order.items[0];

    return (
        <main className="min-h-screen bg-neutral-50/50 font-sans text-neutral-900 pb-20">
            <Header />

            <div className="max-w-xl mx-auto px-4 sm:px-6 py-24">

                <button
                    onClick={() => router.back()}
                    className="text-sm text-neutral-500 hover:text-neutral-900 mb-6 flex items-center gap-1"
                >
                    ← Back
                </button>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h1 className="text-2xl font-bold mb-6">Cancel Item</h1>

                    <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden p-6 mb-6">
                        <div className="flex gap-4">
                            <div className="relative w-20 h-24 bg-neutral-100 rounded-lg overflow-hidden flex-shrink-0 border border-neutral-200">
                                {product && (
                                    <Image
                                        src={product.image}
                                        alt={product.name}
                                        fill
                                        className="object-cover"
                                    />
                                )}
                            </div>
                            <div>
                                <h3 className="font-semibold text-neutral-900 line-clamp-2 text-sm sm:text-base mb-1">
                                    {product?.name}
                                </h3>
                                <p className="text-xs text-neutral-500 mb-2">
                                    Size: {product?.size} • Qty: {product?.quantity}
                                </p>
                                <p className="font-bold text-sm">
                                    ₹{product?.price.toLocaleString("en-IN")}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-3">
                            Reason for Cancellation
                        </label>
                        <div className="space-y-3">
                            {CANCEL_REASONS.map((r) => (
                                <label key={r} className="flex items-center gap-3 p-3 border border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-50 transition-colors">
                                    <input
                                        type="radio"
                                        name="reason"
                                        value={r}
                                        checked={reason === r}
                                        onChange={(e) => setReason(e.target.value)}
                                        className="w-4 h-4 text-neutral-900 border-neutral-300 focus:ring-neutral-900"
                                    />
                                    <span className="text-sm text-neutral-700">{r}</span>
                                </label>
                            ))}
                        </div>

                        {reason === "Other" && (
                            <textarea
                                className="mt-4 w-full p-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                                placeholder="Tell us more completely..."
                                rows={3}
                                value={customReason}
                                onChange={(e) => setCustomReason(e.target.value)}
                            />
                        )}

                        <div className="mt-8">
                            <button
                                onClick={handleConfirmCancel}
                                disabled={submitting}
                                className="w-full py-3 bg-red-600 text-white rounded-xl text-sm font-semibold shadow-sm hover:bg-red-700 active:scale-95 transition-all disabled:opacity-50"
                            >
                                {submitting ? "Cancelling..." : "Confirm Cancellation"}
                            </button>
                            <p className="text-center text-xs text-neutral-400 mt-4 flex items-center justify-center gap-1">
                                <AlertCircle size={12} />
                                This action cannot be undone.
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </main>
    );
}
