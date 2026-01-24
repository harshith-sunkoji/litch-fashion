"use client";

import { useEffect, useState } from "react";
import { doc, getDoc, updateDoc, setDoc, serverTimestamp, deleteField, collection } from "firebase/firestore";
import { firestore, auth } from "@/lib/firebaseConfig";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Header from "@/components/header";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import { randomUUID } from "crypto";

const loadScript = (src: string) => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

export default function CartPage() {
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const [addressesState, setAddressesState] = useState<any[]>([]);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  const [quickAddr, setQuickAddr] = useState({
    id: "",
    name: "",
    houseNumber: "",
    addressLine: "",
    locality: "",
    city: "",
    state: "",
    pincode: "",
    mobile: "",
    isDefault: true,
  });
  const [addingAddress, setAddingAddress] = useState(false);

  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // Wallet & Payment State
  const [walletBalance, setWalletBalance] = useState(0);
  const [useWallet, setUseWallet] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online" | null>(null);

  // Coupon State
  const [coupons, setCoupons] = useState<Record<string, number>>({});
  const [selectedCoupon, setSelectedCoupon] = useState<string | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; value: number } | null>(null);

  const defaultAddr = addressesState.find((a) => a.isDefault) ?? null;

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
          setAddressesState(data.addresses || []);
          setWalletBalance(data.walletAmount || 0);
          setCoupons(data.coupons || {}); // Fetch coupons
        } else {
          // New user — empty cart / addresses
          setCartItems([]);
          setAddressesState([]);
          setWalletBalance(0);
          setCoupons({});
        }
      } catch (err) {
        console.error("Error loading cart:", err);
        setCartItems([]);
        setAddressesState([]);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  // Update quantity using local state and a single updateDoc write (no extra reads)
  const handleQuantityChange = async (productIdOrId: string, sizeOrSelectedSize: string, delta: number) => {
    const user = auth.currentUser;
    if (!user) {
      router.push("/signin");
      return;
    }

    // compute updated items
    const updated = cartItems.map((item: any) => {
      const id = item.productId ?? item.id;
      const size = item.selectedSize ?? item.size;
      if (id === productIdOrId && size === sizeOrSelectedSize) {
        const newQty = Math.max(1, (item.quantity || 1) + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    });

    // optimistic UI
    setCartItems(updated);

    try {
      const userRef = doc(firestore, "users", user.uid);
      await updateDoc(userRef, {
        items: updated,
        cartUpdatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error("Failed to update quantity:", err);
      // optional: revert UI by refetching. For brevity, we keep optimistic UI.
    }
  };

  // Remove item using local state + single updateDoc write
  const handleRemove = async (productIdOrId: string, sizeOrSelectedSize: string) => {
    const user = auth.currentUser;
    if (!user) {
      router.push("/signin");
      return;
    }

    const filtered = cartItems.filter((item: any) => {
      const id = item.productId ?? item.id;
      const size = item.selectedSize ?? item.size;
      return !(id === productIdOrId && size === sizeOrSelectedSize);
    });

    // optimistic UI
    setCartItems(filtered);

    try {
      const userRef = doc(firestore, "users", user.uid);
      await updateDoc(userRef, {
        items: filtered,
        cartUpdatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error("Failed to remove item:", err);
      // optionally revert UI
    }
  };

  // Make an address default (updates both local state and Firestore)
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


  // Checkout logic
  const handleCheckout = async () => {

    const user = auth.currentUser;
    if (!user) {
      router.push("/signin");
      return;
    }

    if (!cartItems || cartItems.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    const addressToUse = defaultAddr ?? addressesState[0];
    if (!addressToUse) {
      setIsAddressModalOpen(true);
      return;
    }

    if (!paymentMethod) {
      toast.error("Please select a payment method");
      return;
    }

    setCheckoutLoading(true);

    const parentOrderId = crypto.randomUUID();

    const subtotal = cartItems.reduce(
      (acc, item) =>
        acc + Number(item.price || 0) * Number(item.quantity || 0),
      0
    );

    const shippingFee = paymentMethod === "cod" ? 50 : 0;

    // Calculate Coupon Deduction
    let couponDeduction = 0;
    if (appliedCoupon) {
      if (appliedCoupon.value <= 15) {
        couponDeduction = (subtotal * appliedCoupon.value) / 100;
      } else {
        couponDeduction = appliedCoupon.value;
      }
    }

    const totalAfterCoupon = subtotal + shippingFee - couponDeduction;
    const totalBeforeWallet = Math.max(0, totalAfterCoupon); // Ensure strictly non-negative

    let walletDeduction = 0;
    if (useWallet && walletBalance > 0) {
      walletDeduction = Math.min(walletBalance, totalBeforeWallet);
    }

    const finalAmount = totalBeforeWallet - walletDeduction;

    const createOrderInBackend = async (paymentDetails: any = {}) => {
      const paymentHistoryRef = doc(collection(firestore, "paymenthistory"));

      const paymentHistoryData = {
        id: paymentHistoryRef.id,
        userId: user.uid,
        parentOrderId,
        amount: finalAmount,
        method: paymentMethod,
        status: paymentMethod === "online" ? "success" : "pending",
        details: paymentDetails,
        createdAt: serverTimestamp(),
      };

      try {
        // 1️⃣ Payment history
        await setDoc(paymentHistoryRef, paymentHistoryData);

        // 2️⃣ Create ONE ORDER PER ITEM
        const orderPromises = cartItems.map(async (item) => {
          const orderId = crypto.randomUUID();
          const orderRef = doc(firestore, "orders", orderId);

          const orderData = {
            id: orderId,
            parentOrderId,
            userId: user.uid,
            paymentid: paymentHistoryRef.id,

            items: [item],
            price: Number(item.price || 0),
            quantity: Number(item.quantity || 0),
            itemTotal:
              Number(item.price || 0) * Number(item.quantity || 0),

            subtotal: Number(item.price || 0) * Number(item.quantity || 0),
            shippingFee,
            walletDeduction,
            finalAmount,
            appliedCoupon: appliedCoupon ? appliedCoupon.code : null, // Save applied coupon name

            paymentMethod,
            address: addressToUse,
            phoneNumber: addressToUse.mobile,
            email: user.email,

            status: "placed",
            createdAt: serverTimestamp(),
            paymentDetails,
          };

          return setDoc(orderRef, orderData);
        });

        await Promise.all(orderPromises);

        // 3️⃣ Clear cart + update wallet
        // 3️⃣ Clear cart + update wallet + remove used coupon
        const userRef = doc(firestore, "users", user.uid);
        const userUpdateData: any = {
          items: [],
          cartUpdatedAt: deleteField(),
        };

        if (walletDeduction > 0) {
          userUpdateData.walletAmount = walletBalance - walletDeduction;
        }

        if (appliedCoupon) {
          userUpdateData[`coupons.${appliedCoupon.code}`] = deleteField();

        }
        // userUpdateData["coupons.refresh10"] = 10;

        await updateDoc(userRef, userUpdateData);

        // 4️⃣ Email
        try {
          await fetch("/api/send-order-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: parentOrderId,
              userEmail: user.email,
              orderDetails: {
                items: cartItems,
                subtotal,
                shippingFee,
                walletDeduction,
                finalAmount,
                address: addressToUse,
              },
            }),
          });
        } catch (e) {
          console.error("Email failed", e);
        }

        router.push(`/order-success/${parentOrderId}`);
      } catch (err) {
        console.error("Checkout failed:", err);
        alert("Failed to place order. Please try again err:" + err);
      } finally {
        setCheckoutLoading(false);
      }
    };

    // 💳 WALLET / FREE
    if (finalAmount <= 0) {
      await createOrderInBackend();
      return;
    }

    // 💳 ONLINE PAYMENT
    if (paymentMethod === "online") {
      const res = await loadScript(
        "https://checkout.razorpay.com/v1/checkout.js"
      );

      if (!res) {
        toast.error("Payment initialization failed");
        setCheckoutLoading(false);
        return;
      }

      try {
        const orderRes = await fetch("/api/razorpay/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: Math.round(finalAmount),
            currency: "INR",
          }),
        });
        //

        if (!orderRes.ok) throw new Error();
        const orderJson = await orderRes.json();

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: orderJson.amount,
          currency: orderJson.currency,
          name: "Litch Fashions",
          description: "Order Payment",
          order_id: orderJson.id,

          handler: async (response: any) => {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });

            const verifyJson = await verifyRes.json();

            if (verifyJson.status === "success") {
              await createOrderInBackend(response);
            } else {
              toast.error("Payment verification failed");
              setCheckoutLoading(false);
            }
          },

          prefill: {
            name: addressToUse.name,
            email: user.email,
            contact: addressToUse.mobile,
          },

          theme: { color: "#000000" },
        };

        const paymentObject = new (window as any).Razorpay(options);
        paymentObject.open();

        paymentObject.on("payment.failed", () => {
          toast.error("Payment failed");
          setCheckoutLoading(false);
        });
      } catch {
        toast.error("Payment initialization failed");
        setCheckoutLoading(false);
      }
    } else {
      // 🚚 COD
      await createOrderInBackend();
    }
  };


  const subtotal = cartItems.reduce((acc, item) => acc + (Number(item.price || 0) * Number(item.quantity || 0)), 0);

  // Render Logic Helpers
  const shippingFee = paymentMethod === "cod" ? 50 : 0;

  let couponDeduction = 0;
  if (appliedCoupon) {
    if (appliedCoupon.value <= 15) {
      couponDeduction = (subtotal * appliedCoupon.value) / 100;
    } else {
      couponDeduction = appliedCoupon.value;
    }
  }

  const totalAfterCoupon = subtotal + shippingFee - couponDeduction;

  let walletDeduction = 0;
  if (useWallet && walletBalance > 0) {
    // Logic: Wallet can cover subtotal + shipping
    walletDeduction = Math.min(walletBalance, Math.max(0, totalAfterCoupon));
  }

  const finalTotal = Math.max(0, totalAfterCoupon - walletDeduction);

  const handleApplyCoupon = () => {
    if (!selectedCoupon) return;
    const value = coupons[selectedCoupon];
    if (value) {
      setAppliedCoupon({ code: selectedCoupon, value });
      toast.success(`Coupon ${selectedCoupon} applied!`);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setSelectedCoupon(null);
    toast.success("Coupon removed");
  }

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

  return (
    <>
      <Header />
      <section className="min-h-screen bg-white text-black pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* If user has no addresses, show a clear CTA */}
          {!loading && addressesState.length === 0 && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md text-sm text-yellow-800 flex items-center justify-between">
              <div>
                <strong>No delivery address found.</strong>
                <div className="text-sm text-yellow-900">Add a delivery address now to continue with checkout.</div>
              </div>
              <div className="flex gap-2">


                <button
                  onClick={() => router.push("/address")}
                  className="px-4 py-2 border border-black text-black rounded-md"
                >
                  Add Address
                </button>
              </div>
            </div>
          )}

          {/* Delivery Address Section */}
          {defaultAddr && (
            <div className="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-gray-900">Deliver to:</span>
                    <span className="text-sm font-semibold">
                      {defaultAddr.name}, {defaultAddr.pincode}
                    </span>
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
            <div className="text-sm text-gray-600 hidden lg:flex items-center gap-3">{/* optional right header controls */}</div>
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
                      {/* Image */}
                      <div className="w-full lg:w-44 flex-shrink-0 flex justify-center lg:justify-start">
                        <div className="relative w-48 h-56 sm:w-56 sm:h-64 lg:w-44 lg:h-56 bg-gray-50 rounded-sm overflow-hidden border border-gray-100">
                          <Image src={item.image || "/placeholder.svg"} alt={item.name || "Product"} fill className="object-contain" priority={index === 0} />
                        </div>
                      </div>

                      {/* Text details */}
                      <div className="flex-1 text-center lg:text-left">
                        <h3 className="text-lg sm:text-xl lg:text-2xl font-medium tracking-tight mb-3">{item.name}</h3>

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
                          <button onClick={() => handleRemove(id, size)} className="underline text-gray-700" aria-label="Remove item">
                            REMOVE
                          </button>
                        </div>
                      </div>

                      {/* Qty & Price (right) */}
                      <div className="w-full lg:w-48 flex flex-row lg:flex-col items-center justify-between lg:items-end gap-4">
                        <div className="flex items-center gap-3">
                          <button onClick={() => handleQuantityChange(id, size, -1)} className="p-2 border border-gray-200 rounded-md hover:bg-gray-50" aria-label="Decrease quantity">
                            <Minus size={14} />
                          </button>

                          <div className="min-w-[44px] text-center">{item.quantity ?? 1}</div>

                          <button onClick={() => handleQuantityChange(id, size, 1)} className="p-2 border border-gray-200 rounded-md hover:bg-gray-50" aria-label="Increase quantity">
                            <Plus size={14} />
                          </button>
                        </div>

                        <div className="text-right">
                          <div className="text-lg lg:text-xl font-semibold">₹{((item.price ?? 0) * (item.quantity ?? 1)).toFixed(2)}</div>
                          <div className="text-sm text-gray-400 line-through">₹{Math.round(((item.mrp ?? item.price ?? 0) * 1.25 * (item.quantity ?? 1))).toLocaleString("en-IN")}</div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Order summary (right) */}
              <aside className="lg:col-span-4">
                <div className="sticky top-28 space-y-4">

                  {/* COUPONS SECTION */}
                  {Object.keys(coupons).length > 0 && (
                    <div className="border border-gray-200 rounded-md p-4 bg-white shadow-sm">
                      <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wide">Available Coupons</h3>
                      <div className="space-y-3">
                        {Object.entries(coupons).map(([code, value]) => (
                          <label key={code} className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all ${selectedCoupon === code ? 'border-black bg-gray-50 ring-1 ring-black' : 'border-gray-200 hover:border-gray-300'}`}>
                            <div className="flex items-center gap-3">
                              <input
                                type="radio"
                                name="coupon"
                                value={code}
                                checked={selectedCoupon === code}
                                onChange={() => !appliedCoupon && setSelectedCoupon(code)}
                                // Disable changing selection if a coupon is already applied (must remove first)? 
                                // Or just let them switch. Let's allow switch if not applied, or simple re-apply.
                                disabled={!!appliedCoupon && appliedCoupon.code !== code}
                                className="w-4 h-4 text-black border-gray-300 focus:ring-black disabled:opacity-50"
                              />
                              <span className="text-sm font-medium uppercase">{code}</span>
                            </div>
                            <span className="text-sm font-semibold text-green-600">
                              {value <= 15 ? `-${value}%` : `-₹${value}`}
                            </span>
                          </label>
                        ))}
                      </div>

                      {selectedCoupon && !appliedCoupon && (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={handleApplyCoupon}
                          className="mt-4 w-full bg-black text-white text-sm font-medium py-2 rounded-md hover:bg-gray-800 transition"
                        >
                          APPLY COUPON
                        </motion.button>
                      )}

                      {appliedCoupon && (
                        <div className="mt-4 flex items-center justify-between p-2 bg-green-50 text-green-700 rounded border border-green-200 text-sm">
                          <span>Applied: <strong>{appliedCoupon.code}</strong></span>
                          <button onClick={handleRemoveCoupon} className="text-red-500 hover:text-red-700">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* WALLET SECTION */}
                  {walletBalance > 0 && (
                    <div className="border border-gray-200 rounded-md p-4 bg-white shadow-sm">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={useWallet}
                          onChange={(e) => setUseWallet(e.target.checked)}
                          className="mt-1 w-4 h-4 text-black border-gray-300 rounded focus:ring-black"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">Use Wallet Balance</p>
                          <p className="text-sm text-gray-500">Available: ₹{walletBalance.toLocaleString('en-IN')}</p>
                        </div>
                      </label>
                    </div>
                  )}

                  <div className="border border-gray-200 rounded-md p-4 sm:p-6 bg-white shadow-sm w-full max-w-sm mx-auto lg:max-w-full">
                    <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Order Summary</h2>

                    <div className="text-sm text-gray-700 space-y-2 sm:space-y-3 mb-3 sm:mb-4">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>₹{subtotal.toFixed(2)}</span>
                      </div>

                      <div className="flex justify-between">
                        <span>Shipping</span>
                        {paymentMethod === 'cod' ? (
                          <span>₹50.00</span>
                        ) : (
                          <span className={paymentMethod === 'online' ? "text-green-600" : "text-gray-500"}>
                            {paymentMethod === 'online' ? "Free" : "--"}
                          </span>
                        )}
                      </div>

                      {appliedCoupon && (
                        <div className="flex justify-between text-green-600">
                          <span>Coupon Discount</span>
                          <span>- ₹{couponDeduction.toFixed(2)}</span>
                        </div>
                      )}

                      {useWallet && walletDeduction > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Wallet Used</span>
                          <span>- ₹{walletDeduction.toFixed(2)}</span>
                        </div>
                      )}
                    </div>

                    <hr className="border-t border-gray-200 my-3 sm:my-4" />

                    <div className="flex justify-between items-center mb-6">
                      <span className="text-sm font-medium">Final To Pay</span>
                      <span className="text-lg font-bold">₹{Math.max(0, finalTotal).toFixed(2)}</span>
                    </div>

                    {/* PAYMENT METHOD SELECTION */}
                    <div className="mb-6 space-y-3">
                      <p className="font-semibold text-sm text-gray-900">Payment Method</p>

                      <label className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-black bg-gray-50 ring-1 ring-black' : 'border-gray-200 hover:border-gray-300'}`}>
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment"
                            value="cod"
                            checked={paymentMethod === 'cod'}
                            onChange={() => setPaymentMethod('cod')}
                            className="w-4 h-4 text-black border-gray-300 focus:ring-black"
                          />
                          <span className="text-sm font-medium">Cash on Delivery</span>
                        </div>
                        <span className="text-xs text-gray-500">+₹50</span>
                      </label>

                      <label className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'online' ? 'border-black bg-gray-50 ring-1 ring-black' : 'border-gray-200 hover:border-gray-300'}`}>
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment"
                            value="online"
                            checked={paymentMethod === 'online'}
                            onChange={() => setPaymentMethod('online')}
                            className="w-4 h-4 text-black border-gray-300 focus:ring-black"
                          />
                          <span className="text-sm font-medium">Pay Online</span>
                        </div>
                        <span className="text-xs text-green-600 font-medium">Free Shipping</span>
                      </label>
                    </div>

                    {/* Checkout button */}
                    <div className="flex justify-center sm:justify-stretch">
                      <motion.button
                        whileHover={!checkoutLoading && paymentMethod ? { scale: 1.02 } : {}}
                        whileTap={!checkoutLoading && paymentMethod ? { scale: 0.98 } : {}}
                        disabled={checkoutLoading || !paymentMethod}
                        //onClick={handleCheckout}
                        onClick={() => toast.success("currently we are not accepting orders")}
                        className="w-2/3 sm:w-full bg-black text-white py-2.5 sm:py-4 text-sm sm:text-base rounded-none font-light tracking-wide hover:bg-gray-900 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {checkoutLoading ? "Placing order…" : `Pay ₹${Math.max(0, finalTotal).toFixed(2)}`}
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
              <motion.div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsAddressModalOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />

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
                    <button type="button" onClick={() => setIsAddressModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors p-1">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Modal Body */}
                <div className="p-6">
                  <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <h4 className="text-lg font-semibold text-gray-900 mb-0">SAVED ADDRESS</h4>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setIsAddressModalOpen(false);
                          router.push("/address");
                        }}
                        className="flex items-center gap-2 px-4 py-2 border border-black text-black rounded-md hover:bg-black hover:text-white transition"
                      >
                        <Plus size={16} />
                        Add New Address
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {addressesState.map((address) => (
                      <div key={address.id} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-all">
                        <div className="flex items-start gap-4">
                          <input type="radio" checked={address.isDefault} onChange={() => makeDefault(address.id)} className="mt-1" />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-semibold text-gray-900">{address.name}</span>
                              {address.isDefault && <span className="bg-black text-white text-xs px-2 py-1 rounded-full">Default</span>}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">
                              {address.houseNumber}, {address.addressLine}, {address.locality} {address.city}, {address.state} - {address.pincode}
                            </p>
                            <p className="text-sm text-gray-600">
                              Mobile: <strong>{address.mobile}</strong>
                            </p>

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
                                  router.push("/address");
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
