"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { auth, firestore } from "@/lib/firebaseConfig";
import { doc, getDoc, updateDoc, arrayRemove } from "firebase/firestore";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/header";
import { Heart, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { onAuthStateChanged } from "firebase/auth";
import { cn } from "@/lib/utils";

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

  /* ---------- Loading State ---------- */
  if (!userLoaded || loading) {
    return (
      <section className="min-h-screen flex items-center justify-center bg-neutral-50 text-neutral-900">
        <div className="space-y-4 w-full max-w-4xl p-4 grid grid-cols-2 md:grid-cols-3 gap-4 lg:gap-6">
           {[1, 2, 3].map((i) => (
             <div key={i} className="bg-white rounded-2xl h-64 sm:h-80 animate-pulse shadow-sm border border-neutral-100" />
           ))}
        </div>
      </section>
    );
  }

  return (
    <main className="min-h-screen bg-neutral-50 font-sans text-neutral-900">
      <Header />
      
      {/* Responsive Padding: Adjusted for mobile header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12 lg:py-32">
        
        {/* Page Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 lg:mb-10"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-1 lg:mb-2">
              Your <span className="text-amber-600 font-light italic">Wishlist</span>
            </h1>
            <p className="text-sm sm:text-base text-neutral-600">Saved items you want to revisit later.</p>
          </div>
          
          {wishlistProducts.length > 0 && (
             <div className="hidden md:block text-sm font-medium text-neutral-500">
                {wishlistProducts.length} {wishlistProducts.length === 1 ? 'Item' : 'Items'} Saved
             </div>
          )}
        </motion.div>

        {wishlistProducts.length === 0 ? (
            /* Empty State */
            <motion.div 
             initial={{ opacity: 0, scale: 0.95 }}
             animate={{ opacity: 1, scale: 1 }}
             className="flex flex-col items-center justify-center py-16 lg:py-24 bg-white rounded-3xl shadow-sm border border-neutral-100 text-center px-4"
           >
             <div className="w-16 h-16 lg:w-20 lg:h-20 bg-neutral-50 rounded-full flex items-center justify-center mb-4 lg:mb-6">
               <Heart className="w-8 h-8 lg:w-10 lg:h-10 text-neutral-300" />
             </div>
             <h2 className="text-xl lg:text-2xl font-bold text-neutral-900 mb-2">Your Wishlist is Empty</h2>
             <p className="text-sm lg:text-base text-neutral-500 mb-6 lg:mb-8 max-w-sm">
               Start saving your favorite items to build your perfect wardrobe.
             </p>
             <button
               onClick={() => router.push("/shop")}
               className="px-6 lg:px-8 py-3 bg-neutral-900 text-white rounded-full font-medium text-sm lg:text-base hover:bg-neutral-800 transition-all active:scale-95"
             >
               Start Exploring
             </button>
           </motion.div>
        ) : (
          /* Grid: 2 cols on mobile, 4 on desktop */
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-8">
            <AnimatePresence>
            {wishlistProducts.map((product, index) => {
              const price = Number(product.mrp ?? product.price ?? 0);
              const discount = Number(product.discountPercent ?? 0);
              const originalPrice = Math.round(price + (price * discount) / 100);

              return (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  className="group bg-white rounded-2xl p-2 lg:p-3 pb-3 lg:pb-4 shadow-sm border border-neutral-100 hover:shadow-md hover:border-neutral-200 transition-all duration-300 cursor-pointer flex flex-col"
                  onClick={() => router.push(`/shop/products/${product.id}`)}
                >
                  {/* Image Container */}
                  <div className="relative w-full aspect-[3/4] bg-neutral-100 rounded-xl overflow-hidden mb-3 lg:mb-4">
                    <Image
                      src={product.images?.[0] || "/placeholder-product.jpg"}
                      alt={product.name || "Product"}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Remove Button: Always visible on mobile, hover on desktop */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFromWishlist(product.id);
                      }}
                      aria-label="Remove from wishlist"
                      className="absolute top-2 right-2 lg:top-3 lg:right-3 p-2 lg:p-2.5 bg-white/90 backdrop-blur-sm rounded-full shadow-sm text-neutral-400 hover:text-red-500 hover:bg-red-50 transition-all opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:translate-y-2 lg:group-hover:translate-y-0 duration-200 z-10"
                    >
                      <Trash2 size={16} className="lg:w-[18px] lg:h-[18px]" />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="px-1 flex-1 flex flex-col">
                    <h3 className="text-sm lg:text-base font-semibold text-neutral-900 line-clamp-1 mb-1">
                      {product.name}
                    </h3>

                    <p className="text-xs lg:text-sm text-neutral-500 mb-2 lg:mb-3 line-clamp-1">
                       {product.category || "Collection"} {product.color && `• ${product.color}`}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-2">
                      <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2">
                        <span className="text-base lg:text-lg font-bold text-neutral-900">₹{price.toFixed(0)}</span>
                        {discount > 0 && (
                          <span className="text-[10px] lg:text-xs text-neutral-400 line-through">₹{originalPrice.toLocaleString("en-IN")}</span>
                        )}
                      </div>
                      
                      {/* View Button */}
                      <div className="w-7 h-7 lg:w-8 lg:h-8 rounded-full bg-neutral-100 group-hover:bg-neutral-900 flex items-center justify-center text-neutral-600 group-hover:text-white transition-colors duration-300 shrink-0">
                          <ShoppingBag size={12} className="lg:w-[14px] lg:h-[14px]" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </main>
  );
}