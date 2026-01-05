"use client";

import { useEffect, useState, useRef } from "react";
import { auth, firestore } from "@/lib/firebaseConfig";
import {
    doc,
    getDoc,
    writeBatch,
    collection,
    serverTimestamp,
    increment,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter, useParams } from "next/navigation";
import { Header } from "@/components/header";
import Image from "next/image";
import { Star, ChevronLeft, Loader2, AlertCircle } from "lucide-react";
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
    userId: string;
    items: OrderItem[];
};

type ProductReviewData = {
    rating: number;
    comment: string;
};

/* ---------------- COMPONENTS ---------------- */

const StarRating = ({
    rating,
    setRating,
}: {
    rating: number;
    setRating: (r: number) => void;
}) => {
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="focus:outline-none transition-transform hover:scale-110 active:scale-95 p-1"
                >
                    <Star
                        size={24}
                        className={cn(
                            "transition-colors",
                            star <= rating
                                ? "fill-amber-400 text-amber-400"
                                : "fill-neutral-100 text-neutral-300 hover:text-amber-200"
                        )}
                    />
                </button>
            ))}
        </div>
    );
};

/* ---------------- PAGE ---------------- */

export default function ReviewPage() {
    const router = useRouter();
    const params = useParams();
    const orderId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [order, setOrder] = useState<Order | null>(null);

    // State: { [productId]: { rating, comment, media } }
    const [reviews, setReviews] = useState<Record<string, ProductReviewData>>({});
    const [deliveryComment, setDeliveryComment] = useState("");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, async (user) => {
            if (!user) {
                router.push("/signin");
                return;
            }

            if (!orderId) return;

            try {
                const docRef = doc(firestore, "orders", orderId);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data() as any; // Cast as any to check fields safely

                    // Security & Eligibility Checks
                    if (data.userId !== user.uid) {
                        console.error("User mismatch");
                        router.push("/orders");
                        return;
                    }
                    if (data.status !== "delivered") {
                        console.error("Order not delivered");
                        router.push("/orders");
                        return;
                    }
                    if (data.hasRated) {
                        console.error("Order already rated");
                        router.push("/orders");
                        return;
                    }

                    setOrder({ ...data, id: docSnap.id });

                    // Initialize State
                    const initialReviews: Record<string, ProductReviewData> = {};
                    data.items.forEach((item: OrderItem) => {
                        initialReviews[item.id] = {
                            rating: 5,
                            comment: "",
                        };
                    });
                    setReviews(initialReviews);
                } else {
                    router.push("/orders");
                }
            } catch (err) {
                console.error("Error fetching order:", err);
                setError("Failed to load order.");
            } finally {
                setLoading(false);
            }
        });

        return () => unsub();
    }, [orderId, router]);

    /* --- Handlers --- */

    const updateReview = (productId: string, field: keyof ProductReviewData, value: any) => {
        setReviews((prev) => ({
            ...prev,
            [productId]: {
                ...prev[productId],
                [field]: value,
            },
        }));
    };

    const handleSubmit = async () => {
        if (!order || !auth.currentUser) return;
        setSubmitting(true);
        setError(null);

        try {
            const batch = writeBatch(firestore);

            // 1. Prepare Data for Orders Update
            const ratingsMap: Record<string, number> = {};

            order.items.forEach((item) => {
                const reviewData = reviews[item.id];
                ratingsMap[item.id] = reviewData.rating;

                // 2. Create Review Document
                const reviewRef = doc(collection(firestore, "reviews"));
                batch.set(reviewRef, {
                    productId: item.id,
                    orderId: order.id,
                    userId: auth.currentUser!.uid,
                    stars: reviewData.rating,
                    comment: reviewData.comment,
                    createdAt: serverTimestamp(),
                    // Denormalized for easier display if needed, though Requirements say "Products Collection" is for aggregation
                    productName: item.name,
                    productImage: item.image,
                    userName: auth.currentUser!.displayName || "User",
                });

                // 3. Update Product Aggregates
                const productRef = doc(firestore, "products", item.id);
                batch.update(productRef, {
                    ratingSum: increment(reviewData.rating),
                    ratingCount: increment(1),
                    // avgRating is calculated on read or via cloud function usually, 
                    // but we leave it as per requirement: "math (fast, cached)" - implies read side or background job.
                });
            });

            // 4. Update Order Document
            const orderRef = doc(firestore, "orders", order.id);
            batch.update(orderRef, {
                hasRated: true,
                ratings: ratingsMap,
                deliveryComment: deliveryComment,
                reviewedAt: serverTimestamp(),
            });

            // 5. Commit
            await batch.commit();
            router.push("/orders");

        } catch (err) {
            console.error("Error submitting reviews:", err);
            setError("Failed to submit review. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <Loader2 className="animate-spin text-neutral-400" />
            </div>
        );
    }

    if (!order) return null;

    return (
        <main className="min-h-screen bg-neutral-50/50 font-sans text-neutral-900">
            <Header />

            <div className="max-w-2xl mx-auto px-4 sm:px-6 py-24 lg:py-32">
                <button
                    onClick={() => router.back()}
                    className="flex items-center text-sm text-neutral-500 hover:text-neutral-900 mb-6 transition-colors"
                >
                    <ChevronLeft size={16} className="mr-1" /> Back to Orders
                </button>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-3xl shadow-sm border border-neutral-100 p-6 sm:p-8"
                >
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold mb-2">Rate your Order</h1>
                        <p className="text-neutral-500 text-sm">
                            Order ID: #{order.id.slice(-8)}
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm">
                            <AlertCircle size={18} />
                            {error}
                        </div>
                    )}

                    <div className="space-y-10">


                        {/* PRODUCT LIST */}
                        <div className="space-y-8">
                            {order.items.map((item) => {
                                const review = reviews[item.id];
                                return (
                                    <div
                                        key={item.id}
                                        className="flex flex-col gap-6 pb-8 border-b border-neutral-100 last:border-0"
                                    >
                                        {/* Header: Image & Rating */}
                                        <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="relative w-16 h-20 bg-neutral-100 rounded-lg overflow-hidden border border-neutral-200 flex-shrink-0">
                                                    <Image
                                                        src={item.image}
                                                        alt={item.name}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                </div>
                                                <div>
                                                    <h3 className="text-sm font-semibold text-neutral-900 line-clamp-1">
                                                        {item.name}
                                                    </h3>
                                                    <p className="text-xs text-neutral-500 mt-1">
                                                        Size: {item.size}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex flex-col items-start sm:items-end gap-1">
                                                <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider">
                                                    Rate Product
                                                </p>
                                                <StarRating
                                                    rating={review?.rating || 0}
                                                    setRating={(r) => updateReview(item.id, "rating", r)}
                                                />
                                            </div>
                                        </div>

                                        {/* Review Content: Comment & Media */}
                                        <div className="space-y-4">
                                            {/* Comment */}
                                            <textarea
                                                rows={3}
                                                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-neutral-900 focus:outline-none transition-all placeholder:text-neutral-400 resize-none"
                                                placeholder={`Write a review for ${item.name}...`}
                                                value={review?.comment || ""}
                                                onChange={(e) => updateReview(item.id, "comment", e.target.value)}
                                            />


                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* ORDER DELIVERY FEEDBACK */}
                        <div className="bg-neutral-50/50 rounded-2xl p-6 border border-neutral-100">
                            <label
                                htmlFor="deliveryComment"
                                className="block text-sm font-bold text-neutral-900 mb-2"
                            >
                                Delivery Experience
                            </label>
                            <textarea
                                id="deliveryComment"
                                rows={3}
                                className="w-full bg-white border border-neutral-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-neutral-900 focus:outline-none transition-shadow placeholder:text-neutral-400"
                                placeholder="How was the delivery service?"
                                value={deliveryComment}
                                onChange={(e) => setDeliveryComment(e.target.value)}
                            />
                        </div>

                        {/* SUBMIT BUTTON */}
                        <button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="w-full py-4 bg-neutral-900 text-white rounded-xl font-bold text-sm hover:bg-neutral-800 disabled:opacity-70 disabled:cursor-not-allowed transition-all shadow-lg shadow-neutral-200 flex items-center justify-center gap-2"
                        >
                            {submitting ? (
                                <>
                                    <Loader2 className="animate-spin" size={18} /> Submitting...
                                </>
                            ) : (
                                "Submit Reviews"
                            )}
                        </button>
                    </div>
                </motion.div>
            </div>
        </main>
    );
}