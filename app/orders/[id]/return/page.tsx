"use client";

import { useEffect, useState, use } from "react";
import { auth, firestore } from "@/lib/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Header } from "@/components/header";
import Image from "next/image";
import { RefreshCw, Undo2 } from "lucide-react";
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
};

type Order = {
    id: string;
    status: string;
    items: OrderItem[];
};

const RETURN_REASONS = [
    "Size doesn't fit",
    "Product damaged",
    "Received wrong item",
    "Quality not as expected",
    "Other",
];

export default function ReturnReplacePage({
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
    const [actionType, setActionType] = useState<"return" | "replacement" | null>(null); // Step 1: User selects type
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

    const handleSubmit = async () => {
        if (!order || !actionType) return;
        if (!reason) {
            alert("Please select a reason");
            return;
        }

        setSubmitting(true);
        try {
            const finalReason = reason === "Other" ? customReason : reason;
            const dataToUpdate: any = {
                status: actionType, // "return" or "replacement"
                [`${actionType}Reason`]: finalReason,
                [`${actionType}RequestedAt`]: Date.now()
            };

            await updateDoc(doc(firestore, "orders", order.id), dataToUpdate);

            setOrder({ ...order, status: actionType });
            router.back();
        } catch (e) {
            console.error(e);
            alert("Failed to submit request");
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
                    <h1 className="text-2xl font-bold mb-6">Return or Replace</h1>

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
                            </div>
                        </div>
                    </div>

                    {/* Step 1: Choose Action */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <button
                            onClick={() => { setActionType("return"); setReason(""); }}
                            className={cn(
                                "flex flex-col items-center justify-center p-6 rounded-2xl border border-neutral-200 bg-white transition-all shadow-sm hover:shadow-md",
                                actionType === "return" ? "ring-2 ring-neutral-900 border-transparent bg-neutral-50" : ""
                            )}
                        >
                            <Undo2 className="mb-3 text-neutral-900" size={24} />
                            <span className="font-bold text-neutral-900">Return Item</span>
                            <span className="text-xs text-neutral-500 mt-1">Get a refund</span>
                        </button>

                        <button
                            onClick={() => { setActionType("replacement"); setReason(""); }}
                            className={cn(
                                "flex flex-col items-center justify-center p-6 rounded-2xl border border-neutral-200 bg-white transition-all shadow-sm hover:shadow-md",
                                actionType === "replacement" ? "ring-2 ring-neutral-900 border-transparent bg-neutral-50" : ""
                            )}
                        >
                            <RefreshCw className="mb-3 text-neutral-900" size={24} />
                            <span className="font-bold text-neutral-900">Replace Item</span>
                            <span className="text-xs text-neutral-500 mt-1">Get a new size/piece</span>
                        </button>
                    </div>

                    {/* Step 2: Reason Form */}
                    {actionType && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6"
                        >
                            <label className="block text-sm font-semibold text-neutral-900 mb-3">
                                Why are you {actionType === "return" ? "returning" : "replacing"}?
                            </label>
                            <div className="space-y-3">
                                {RETURN_REASONS.map((r) => (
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
                                    onClick={handleSubmit}
                                    disabled={submitting}
                                    className="w-full py-3 bg-neutral-900 text-white rounded-xl text-sm font-semibold shadow-lg shadow-neutral-200 hover:bg-neutral-800 active:scale-95 transition-all disabled:opacity-50"
                                >
                                    {submitting ? "Processing..." : `Confirm ${actionType === "return" ? "Return" : "Replacement"}`}
                                </button>
                            </div>
                        </motion.div>
                    )}

                </motion.div>
            </div>
        </main>
    );
}
