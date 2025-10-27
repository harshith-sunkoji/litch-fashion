"use client";

import { useEffect, useState } from "react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { firestore, auth } from "@/lib/firebaseConfig";
import { motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Header from "@/components/header";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";

export default function CartPage() {
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
  // ✅ Wait for Firebase Auth state before deciding what to do
  const unsubscribe = auth.onAuthStateChanged(async (user) => {
    if (!user) {
      router.push("/signin");
      return;
    }

    try {
      // ✅ One Firestore read only
      const userRef = doc(firestore, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const data = userSnap.data();
        setCartItems(data.items || []);
      } else {
        console.warn("No user document found");
      }
    } catch (err) {
      console.error("Error loading cart:", err);
    } finally {
      setLoading(false);
    }
  });

  // ✅ Cleanup listener on unmount
  return () => unsubscribe();
}, [router]);

  const handleQuantityChange = async (productId: string, size: string, delta: number) => {
    const user = auth.currentUser;
    if (!user) return;
    const userRef = doc(firestore, "users", user.uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      const data = userSnap.data();
      const updated = data.items.map((item: any) => {
        if (item.productId === productId && item.selectedSize === size) {
          return { ...item, quantity: Math.max(1, item.quantity + delta) };
        }
        return item;
      });
      setCartItems(updated);
      await updateDoc(userRef, {
        items: updated,
        cartUpdatedAt: new Date(),
      });
    }
  };

  const handleRemove = async (productId: string, size: string) => {
    const user = auth.currentUser;
    if (!user) return;
    const userRef = doc(firestore, "users", user.uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      const data = userSnap.data();
      const filtered = data.items.filter(
        (item: any) => !(item.productId === productId && item.selectedSize === size)
      );
      setCartItems(filtered);
      await updateDoc(userRef, {
        items: filtered,
        cartUpdatedAt: new Date(),
      });
    }
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  if (loading) {
    return (
      <section className="min-h-screen flex items-center justify-center bg-black text-white">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-300">Loading your cart...</p>
        </div>
      </section>
    );
  }

  return (
    <>
      <Header />
      <section className="min-h-screen bg-black text-white pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-8 text-amber-400">Your Cart</h1>

          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-20">
              <ShoppingBag size={64} className="text-gray-600 mb-4" />
              <h2 className="text-2xl font-semibold text-gray-300 mb-2">Your cart is empty</h2>
              <p className="text-gray-500 mb-6">Add some amazing products to your cart!</p>
              <button
                onClick={() => router.push("/shop")}
                className="px-6 py-3 bg-amber-500 text-black rounded-full font-medium hover:bg-amber-400 transition"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-6">
                {cartItems.map((item, index) => (
                  <motion.div
                    key={`${item.productId}-${item.selectedSize}-${index}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center gap-6 bg-gray-900/50 p-4 rounded-2xl border border-gray-800"
                  >
                    <div className="relative w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
                      <Image
                        src={item.image || "/placeholder.svg"}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1">
                      <h3 className="text-lg font-semibold capitalize">{item.name}</h3>
                      <p className="text-gray-400 text-sm">
                        Size: {item.selectedSize} • Color: {item.color}
                      </p>
                      <p className="text-amber-400 mt-1 font-semibold">₹{item.price}</p>

                      <div className="flex items-center gap-3 mt-3">
                        <button
                          onClick={() => handleQuantityChange(item.productId, item.selectedSize, -1)}
                          className="p-2 rounded-lg border border-gray-700 hover:bg-gray-800 transition"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-6 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(item.productId, item.selectedSize, 1)}
                          className="p-2 rounded-lg border border-gray-700 hover:bg-gray-800 transition"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemove(item.productId, item.selectedSize)}
                      className="text-gray-500 hover:text-red-400 transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </motion.div>
                ))}
              </div>

              {/* Summary */}
              <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800 h-fit">
                <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
                <div className="space-y-3 text-sm text-gray-300">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="text-green-400">Free</span>
                  </div>
                  <hr className="border-gray-700 my-3" />
                  <div className="flex justify-between text-lg font-bold text-amber-400">
                    <span>Total</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full mt-6 bg-gradient-to-r from-amber-500 to-orange-500 text-black py-3 rounded-full font-semibold hover:from-amber-400 hover:to-orange-400 transition"
                >
                  Checkout
                </motion.button>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
