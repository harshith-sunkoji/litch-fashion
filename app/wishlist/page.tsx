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

  /* ---------- Loading state + main UI (replaces previous return block) ---------- */
  if (!userLoaded || loading) {
    return (
      <section className="min-h-screen flex items-center justify-center bg-white text-black">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your wishlist...</p>
        </div>
      </section>
    );
  }

  return (
    <>
      <Header />
      <section className="min-h-screen bg-white text-black pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Heading + thin rule (same style as cart) */}
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-lg lg:text-xl font-medium tracking-wider uppercase">Your Wishlist</h1>
            <div className="text-sm text-gray-600 hidden lg:flex items-center gap-3" />
          </div>
          <hr className="border-t border-gray-200 mb-8" />

          {wishlistProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-20">
              <Heart size={64} className="text-gray-400 mb-4" />
              <h2 className="text-2xl font-medium text-gray-700 mb-2">Your wishlist is empty</h2>
              <p className="text-gray-500 mb-6">Start adding products you love to your wishlist.</p>
              <button
                onClick={() => router.push("/shop")}
                className="px-8 py-3 border border-black text-black rounded-none font-medium hover:bg-black hover:text-white transition"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {wishlistProducts.map((product, index) => {
                const price = Number(product.mrp ?? product.price ?? 0);
                const discount = Number(product.discountPercent ?? 0);
                const originalPrice = Math.round(price + (price * discount) / 100);

                return (
                  <motion.div
                    key={product.id}
                    className="flex flex-col bg-white text-black rounded-sm overflow-hidden border border-gray-100 hover:shadow-md transition-all cursor-pointer"
                    whileHover={{ scale: 1.01 }}
                    transition={{ duration: 0.15 }}
                    onClick={() => router.push(`/shop/products/${product.id}`)}
                  >
                    {/* Image (centered, medium) */}
                    <div className="relative w-full aspect-[3/4] bg-gray-50">
                      <Image
                        src={product.images?.[0] || "/placeholder-product.jpg"}
                        alt={product.name || "Product"}
                        fill
                        className="object-contain"
                      />

                      {/* Remove heart — neutral style to match cart look */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromWishlist(product.id);
                        }}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="
    group                     /* 👈 added */
    absolute top-2 right-2 
    w-9 h-9 flex items-center justify-center 
    rounded-full
    bg-white/90
    border border-transparent
    hover:border-red-500 hover:bg-red-50
    focus:outline-none focus:ring-2 focus:ring-red-200
    transition-colors duration-150
  "
                      >

                        <Heart size={16} className="text-red-500" />

                      </button>
                    </div>

                    {/* Info block (centered on small screens, left on larger) */}
                    <div className="p-4 text-center sm:text-left">
                      <h3 className="text-base sm:text-lg font-medium mb-2 line-clamp-2">
                        {product.name ? String(product.name).replace(/^./, (s) => s.toUpperCase()) : ""}
                      </h3>

                      <div className="text-sm text-gray-600 mb-3 space-y-1">
                        <div>
                          <span className="text-gray-500">Style# </span>
                          <span className="text-gray-800 font-medium">{product.id}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Variation: </span>
                          <span className="text-gray-800 font-medium">{product.color ?? "—"}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Price: </span>
                          <span className="text-gray-800 font-medium">₹{price.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-center sm:justify-start gap-3">
                        <span className="text-sm font-semibold text-black">₹{price.toFixed(2)}</span>
                        {discount > 0 && (
                          <>
                            <span className="text-sm line-through text-gray-400">₹{originalPrice.toLocaleString("en-IN")}</span>
                            <span className="text-sm font-semibold text-orange-500">{discount}% OFF</span>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );

}
