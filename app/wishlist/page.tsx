"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
    auth,
    firestore,
} from "@/lib/firebaseConfig";
import {
    doc,
    getDoc,
} from "firebase/firestore";
import Image from "next/image";
import { motion } from "framer-motion";
import Header from "@/components/header";
import { Heart } from "lucide-react";
import { updateDoc, arrayRemove } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export default function WishlistPage() {
    const [wishlistProducts, setWishlistProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [userLoaded, setUserLoaded] = useState(false);
    const router = useRouter();

    // 🧠 Wait for Firebase auth state before proceeding
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (!user) {
                setUserLoaded(true);
                router.push("/signin");
                return;
            }

            setUserLoaded(true);
            await fetchWishlist(user.uid);
        });

        return () => unsubscribe();
    }, [router]);

    // 🧩 Fetch wishlist products using doc IDs
    const fetchWishlist = useCallback(async (uid: string) => {
        try {
            const userRef = doc(firestore, "users", uid);
            const userSnap = await getDoc(userRef);

            if (!userSnap.exists()) {
                setWishlistProducts([]);
                setLoading(false);
                return;
            }

            const wishlist = userSnap.data().wishlist || [];
            if (wishlist.length === 0) {
                setWishlistProducts([]);
                setLoading(false);
                return;
            }

            // 🔥 Fetch products directly by document ID
            const productPromises = wishlist.map(async (productId: string) => {
                const productRef = doc(firestore, "products", productId);
                const productSnap = await getDoc(productRef);
                if (productSnap.exists()) {
                    return { id: productSnap.id, ...productSnap.data() };
                }
                return null;
            });

            const products = (await Promise.all(productPromises)).filter(Boolean);
            setWishlistProducts(products);
        } catch (err) {
            console.error("Error fetching wishlist:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    // 🗑️ Remove item from wishlist
    const removeFromWishlist = async (productId: string) => {
        const user = auth.currentUser;
        if (!user) return router.push("/signin");

        try {
            const userRef = doc(firestore, "users", user.uid);
            await updateDoc(userRef, {
                wishlist: arrayRemove(productId),
            });
            setWishlistProducts((prev) => prev.filter((p) => p.id !== productId));
        } catch (err) {
            console.error("Error removing from wishlist:", err);
        }
    };

    if (!userLoaded || loading) {
        return (
            <section className="min-h-screen flex items-center justify-center bg-black text-white">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-300">Loading your wishlist...</p>
                </div>
            </section>
        );
    }

    return (
        <>
            <Header />
            <section className="min-h-screen bg-black text-white pt-24 pb-16 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold mb-8 text-amber-400">Your Wishlist</h1>

                    {wishlistProducts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center text-center py-20">
                            <Heart size={64} className="text-gray-600 mb-4" />
                            <h2 className="text-2xl font-semibold text-gray-300 mb-2">
                                Your wishlist is empty
                            </h2>
                            <p className="text-gray-500 mb-6">
                                Start adding products you love to your wishlist.
                            </p>
                            <button
                                onClick={() => router.push("/shop")}
                                className="px-6 py-3 bg-amber-500 text-black rounded-full font-medium hover:bg-amber-400 transition"
                            >
                                Continue Shopping
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                            {wishlistProducts.map((product) => (
                                <motion.div
                                    key={product.id}
                                    className="bg-white text-black rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all relative group cursor-pointer"
                                    whileHover={{ scale: 1.02 }}
                                    transition={{ duration: 0.2 }}
                                    onClick={() => router.push(`/shop/products/${product.id}`)}
                                >
                                    {/* Product Image */}
                                    <div className="relative w-full aspect-[3/4]">
                                        <Image
                                            src={product.images?.[0] || "/placeholder-product.jpg"}
                                            alt={product.name}
                                            fill
                                            className="object-cover"
                                        />

                                        {/* Heart Icon (Reverse Hover Behavior) */}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                removeFromWishlist(product.id);
                                            }}
                                            className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 text-red-500 hover:text-black transition"
                                        >
                                            <Heart
                                                size={16}
                                                fill="currentColor"
                                                className="transition-colors duration-300"
                                            />
                                        </button>
                                    </div>

                                    {/* Product Info */}
                                    <div className="p-3">
                                        <h3 className="text-sm font-medium line-clamp-2 mb-1 leading-tight">
                                            {product.name
                                                ? product.name.charAt(0).toUpperCase() + product.name.slice(1)
                                                : ""}
                                        </h3>

                                        <div className="flex items-baseline gap-2 mt-1">
                                            {/* Discounted Price */}
                                            <span className="text-lg font-bold text-black">
                                                ₹{product.mrp}
                                            </span>

                                            {/* Original Price */}
                                            {product.discountPercent > 0 && (
                                                <span className="text-sm line-through text-gray-400">
                                                    ₹
                                                    {Math.round(
                                                        product.mrp +
                                                        (product.mrp * (product.discountPercent || 0)) / 100
                                                    )}
                                                </span>
                                            )}

                                            {/* Discount Percentage */}
                                            {product.discountPercent > 0 && (
                                                <span className="text-sm font-semibold text-orange-500">
                                                    {product.discountPercent}% OFF
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}

                </div>
            </section >
        </>
    );
}
