"use client";

import { useEffect, useState } from "react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { firestore, auth } from "@/lib/firebaseConfig";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Header from "@/components/header";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";

export default function CartPage() {
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const [addressesState, setAddressesState] = useState<any[]>([]);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  const defaultAddr = addressesState.find(a => a.isDefault);

  // ✅ Single read on mount: wait for auth state then fetch user doc once
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        router.push("/signin");
        return;
      }

      try {
        const userRef = doc(firestore, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const data = userSnap.data();
          setCartItems(data.items || []);
          // Capture addresses (if any)
          setAddressesState(data.addresses || []); // <-- new state
        } else {
          console.warn("No user document found");
        }
      } catch (err) {
        console.error("Error loading cart:", err);
        setCartItems([]);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  // ✅ Update quantity using local state and a single updateDoc write (no extra reads)
  const handleQuantityChange = async (productIdOrId: string, sizeOrSelectedSize: string, delta: number) => {
    const user = auth.currentUser;
    if (!user) return;

    // Use current state to compute updated items
    const updated = cartItems.map((item: any) => {
      const id = item.productId ?? item.id;
      const size = item.selectedSize ?? item.size;
      if (id === productIdOrId && size === sizeOrSelectedSize) {
        const newQty = Math.max(1, (item.quantity || 1) + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    });

    setCartItems(updated);

    try {
      const userRef = doc(firestore, "users", user.uid);
      await updateDoc(userRef, {
        items: updated,
        cartUpdatedAt: new Date(),
      });
    } catch (err) {
      console.error("Failed to update quantity:", err);
      // Optionally revert UI on failure: for now, keep UI optimistic
    }
  };

  // ✅ Remove item using local state + single updateDoc write
  const handleRemove = async (productIdOrId: string, sizeOrSelectedSize: string) => {
    const user = auth.currentUser;
    if (!user) return;

    const filtered = cartItems.filter((item: any) => {
      const id = item.productId ?? item.id;
      const size = item.selectedSize ?? item.size;
      return !(id === productIdOrId && size === sizeOrSelectedSize);
    });

    setCartItems(filtered);

    try {
      const userRef = doc(firestore, "users", user.uid);
      await updateDoc(userRef, {
        items: filtered,
        cartUpdatedAt: new Date(),
      });
    } catch (err) {
      console.error("Failed to remove item:", err);
      // Optionally revert UI on failure
    }
  };

  const subtotal = cartItems.reduce((acc, item) => acc + (Number(item.price || 0) * Number(item.quantity || 0)), 0);

  if (loading) {
    return (
      <section className="min-h-screen flex items-center justify-center bg-white text-black">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your cart...</p>
        </div>
      </section>
    );
  }

  const makeDefault = async (id: string) => {
  const newAddresses = addressesState.map((a) => ({ ...a, isDefault: a.id === id }));
  setAddressesState(newAddresses);
  try {
    const user = auth.currentUser;
    if (user) {
      const userRef = doc(firestore, "users", user.uid);
      await updateDoc(userRef, {
        addresses: newAddresses,
      });
    }
  } catch (err) {
    console.error("Failed to set default address:", err);
  }
};

  return (
    <>
      <Header />
      <section className="min-h-screen bg-white text-black pt-24 pb-16 px-4 sm:px-6 lg:px-8">
  <div className="max-w-7xl mx-auto">
    {/* Delivery Address Section */}
    {defaultAddr && (
      <div className="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-gray-900">Deliver to:</span>
              <span className="text-sm font-semibold">{defaultAddr.name}, {defaultAddr.pincode}</span>
            </div>
            <p className="text-sm text-gray-600 line-clamp-2">
              {defaultAddr.houseNumber}, {defaultAddr.addressLine}, {defaultAddr.locality}, {defaultAddr.city}..
            </p>
          </div>
          <button
            onClick={() => setIsAddressModalOpen(true)}
            className="px-4 py-2 border border-black text-black text-sm font-medium hover:bg-black hover:text-white transition whitespace-nowrap"
          >
            CHANGE ADDRESS
          </button>
        </div>
      </div>
    )}

    {/* Heading with thin rule underneath */}
    <div className="flex items-center justify-between mb-6">
      <h1 className="text-lg lg:text-xl font-medium tracking-wider uppercase">Your Selections</h1>
            <div className="text-sm text-gray-600 hidden lg:flex items-center gap-3">
              {/* optional right header controls */}
            </div>
          </div>
          <hr className="border-t border-gray-200 mb-8" />

          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-20">
              <ShoppingBag size={64} className="text-gray-400 mb-4" />
              <h2 className="text-2xl font-medium text-gray-700 mb-2">Your cart is empty</h2>
              <p className="text-gray-500 mb-6">Add some amazing products to your cart!</p>
              <button
                onClick={() => router.push("/shop")}
                className="px-8 py-3 border border-black text-black rounded-none font-medium hover:bg-black hover:text-white transition"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Products list (left & middle) */}
              <div className="lg:col-span-8 space-y-6">
                {cartItems.map((item, index) => {
                  const id = item.productId ?? item.id;
                  const size = item.selectedSize ?? item.size;
                  return (
                    <motion.div
                      key={`${id}-${size}-${index}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: index * 0.02 }}
                      className="flex flex-col lg:flex-row items-center lg:items-start gap-6 pb-8 border-b border-gray-200"
                    >
                      {/* Image: medium and centered on small screens, left-aligned on lg */}
                      <div className="w-full lg:w-44 flex-shrink-0 flex justify-center lg:justify-start">
                        <div className="relative w-48 h-56 sm:w-56 sm:h-64 lg:w-44 lg:h-56 bg-gray-50 rounded-sm overflow-hidden border border-gray-100">
                          <Image
                            src={item.image || "/placeholder.svg"}
                            alt={item.name || "Product"}
                            fill
                            className="object-contain"
                            priority={index === 0} /* optional: prioritize first image */
                          />
                        </div>
                      </div>

                      {/* Text details: title, style#, variation, size */}
                      <div className="flex-1 text-center lg:text-left">
                        <h3 className="text-lg sm:text-xl lg:text-2xl font-medium tracking-tight mb-3">
                          {item.name}
                        </h3>

                        <div className="text-sm sm:text-base text-gray-600 space-y-2">
                          <div>
                            <span className="text-gray-500">Style# </span>
                            <span className="text-gray-800 font-medium">{id}</span>
                          </div>

                          <div>
                            <span className="text-gray-500">Variation: </span>
                            <span className="text-gray-800 font-medium">{item.color ?? "—"}</span>
                          </div>

                          <div>
                            <span className="text-gray-500">Size: </span>
                            <span className="text-gray-800 font-medium">{size ?? "—"}</span>
                          </div>
                        </div>

                        <div className="mt-7">
                          <button
                            onClick={() => handleRemove(id, size)}
                            className="underline text-gray-700"
                            aria-label="Remove item"
                          >
                            REMOVE
                          </button>
                        </div>
                      </div>

                      {/* Qty & Price (right) */}
                      <div className="w-full lg:w-48 flex flex-row lg:flex-col items-center justify-between lg:items-end gap-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleQuantityChange(id, size, -1)}
                            className="p-2 border border-gray-200 rounded-md hover:bg-gray-50"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>

                          <div className="min-w-[44px] text-center">{item.quantity ?? 1}</div>

                          <button
                            onClick={() => handleQuantityChange(id, size, 1)}
                            className="p-2 border border-gray-200 rounded-md hover:bg-gray-50"
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <div className="text-right">
                          {/* Show subtotal for this line (price × qty) */}
                          <div className="text-lg lg:text-xl font-semibold">
                            ₹{((item.price ?? 0) * (item.quantity ?? 1)).toFixed(2)}
                          </div>

                          {/* Strike-through = (MRP or price) × 1.25 × qty */}
                          <div className="text-sm text-gray-400 line-through">
                            ₹{Math.round(((item.mrp ?? item.price ?? 0) * 1.25 * (item.quantity ?? 1))).toLocaleString("en-IN")}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Order summary (right) */}
              <aside className="lg:col-span-4">
                <div className="sticky top-28">
                  <div
                    className="
        border border-gray-200 rounded-md 
        p-4 sm:p-6 
        bg-white shadow-sm 
        w-full max-w-sm mx-auto lg:max-w-full
      "
                  >
                    <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Order Summary</h2>

                    <div className="text-sm text-gray-700 space-y-2 sm:space-y-3 mb-3 sm:mb-4">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>₹{subtotal.toFixed(2)}</span>
                      </div>

                      <div className="flex justify-between">
                        <span>Shipping</span>
                        <span className="text-sm text-gray-600">Free (Premium Express)</span>
                      </div>
                    </div>

                    <hr className="border-t border-gray-200 my-3 sm:my-4" />

                    <div className="flex justify-between items-center mb-3 sm:mb-4">
                      <span className="text-sm font-medium">Estimated Total</span>
                      <span className="text-lg font-bold">₹{subtotal.toFixed(2)}</span>
                    </div>

                    {/* Checkout button — narrower on mobile, full width on desktop */}
                    <div className="flex justify-center sm:justify-stretch">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="
      w-2/3 sm:w-full   /* ⬅️ 2/3 width on mobile, full on larger screens */
      bg-black text-white 
      py-2.5 sm:py-4 
      text-sm sm:text-base 
      rounded-none 
      font-light tracking-wide 
      hover:bg-gray-900 transition
    "
                      >
                        Checkout
                      </motion.button>
                    </div>
                  </div>
                </div>
              </aside>

            </div>
          )}
        </div>
        {/* Address Selection Modal */}
<AnimatePresence>
  {isAddressModalOpen && (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm" 
        onClick={() => setIsAddressModalOpen(false)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      
      <motion.div
        className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2 }}
      >
        {/* Modal Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 rounded-t-2xl p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-gray-900">Select Delivery Address</h3>
            <button 
              type="button" 
              onClick={() => setIsAddressModalOpen(false)}
              className="text-gray-400 hover:text-gray-600 transition-colors p-1"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">SAVED ADDRESS</h4>
            <button
              onClick={() => {
                setIsAddressModalOpen(false);
                router.push('/address');
              }}
              className="flex items-center gap-2 px-4 py-2 border border-black text-black rounded-md hover:bg-black hover:text-white transition"
            >
              <Plus size={16} />
              Add New Address
            </button>
          </div>

          <div className="space-y-4">
            {addressesState.map((address) => (
              <div key={address.id} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-all">
                <div className="flex items-start gap-4">
                  <input
                    type="radio"
                    checked={address.isDefault}
                    onChange={() => makeDefault(address.id)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-gray-900">{address.name}</span>
                      {address.isDefault && (
                        <span className="bg-black text-white text-xs px-2 py-1 rounded-full">Default</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {address.houseNumber}, {address.addressLine}, {address.locality} {address.city}, {address.state} - {address.pincode}
                    </p>
                    <p className="text-sm text-gray-600">Mobile: <strong>{address.mobile}</strong></p>
                    
                    <div className="flex gap-4 mt-3">
                      <button
                        onClick={() => {
                          makeDefault(address.id);
                          setIsAddressModalOpen(false);
                        }}
                        className="px-4 py-2 bg-black text-white text-sm font-medium rounded-md hover:bg-gray-800 transition"
                      >
                        DELIVERING HERE
                      </button>
                      <button
                        onClick={() => {
                          setIsAddressModalOpen(false);
                          router.push('/address');
                        }}
                        className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50 transition"
                      >
                        EDIT
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )}
</AnimatePresence>
      </section>
    </>
  );
}
