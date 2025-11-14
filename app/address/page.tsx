// app/address/page.tsx
"use client";

import { useEffect, useState } from "react";
import { auth, firestore } from "@/lib/firebaseConfig";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Header from "@/components/header";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Edit, Trash2, MapPin, Home, Building, Star } from "lucide-react";

/**
 * Simple types for address item
 */
type AddressItem = {
    id: string;
    name: string;
    mobile: string;
    pincode: string;
    state: string;
    houseNumber: string;
    addressLine: string;
    locality: string;
    city: string;
    type: "Home" | "Office";
    openSaturday?: boolean;
    openSunday?: boolean;
    isDefault?: boolean;
    createdAt?: any;
};

export default function AddressPage() {
    const router = useRouter();
    const [userLoaded, setUserLoaded] = useState(false);
    const [addresses, setAddresses] = useState<AddressItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [openModal, setOpenModal] = useState(false);
    const [editing, setEditing] = useState<AddressItem | null>(null);
    const [wishlist, setWishlist] = useState<string[]>([]);

    // form state
    const emptyForm: AddressItem = {
        id: "",
        name: "",
        mobile: "",
        pincode: "",
        state: "",
        houseNumber: "",
        addressLine: "",
        locality: "",
        city: "",
        type: "Home",
        openSaturday: false,
        openSunday: false,
        isDefault: false,
    };
    const [form, setForm] = useState<AddressItem>(emptyForm);

    // single read on mount: wait for auth state
    useEffect(() => {
        const unsub = onAuthStateChanged(auth, async (u) => {
            if (!u) {
                setUserLoaded(true);
                router.push("/signin");
                return;
            }
            setUserLoaded(true);
            setLoading(true);
            try {
                const userRef = doc(firestore, "users", u.uid);
                const snap = await getDoc(userRef); // single read
const data = snap.exists() ? snap.data() : {};
const arr = data.addresses || [];
const wl = Array.isArray(data.wishlist) ? data.wishlist : [];
setAddresses(arr);
setWishlist(wl);
            } catch (err) {
                console.error("Failed to load addresses:", err);
                setAddresses([]);
            } finally {
                setLoading(false);
            }
        });
        return () => unsub();
    }, [router]);

    // helpers
    const uid = auth.currentUser?.uid ?? null;
    const saveAddressesToFirestore = async (newAddresses: AddressItem[]) => {
  if (!uid) return;
  try {
    // coerce mobile/pincode to numbers safely
    const normalized = newAddresses.map((a) => {
      // try to extract digits only for phone (removes stray chars) then convert
      const mobileDigits = String(a.mobile ?? "").replace(/\D/g, "");
      const mobileNum = mobileDigits.length ? Number(mobileDigits) : null;

      // pincode convert
      const pincodeDigits = String(a.pincode ?? "").replace(/\D/g, "");
      const pincodeNum = pincodeDigits.length ? Number(pincodeDigits) : null;

      return {
        ...a,
        mobile: mobileNum,
        pincode: pincodeNum,
      };
    });

    // single update: include wishlist so both fields are updated together.
    await updateDoc(doc(firestore, "users", uid), {
      // include the wishlist we captured earlier (if any) so we write both together
      wishlist: wishlist || [],
      addresses: normalized,
      addressesUpdatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.error("Failed to save addresses:", err);
    throw err;
  }
};


    const openAddModal = () => {
        setEditing(null);
        setForm({ ...emptyForm, id: crypto?.randomUUID?.() ?? `${Date.now()}` });
        setOpenModal(true);
    };

    const openEditModal = (a: AddressItem) => {
        setEditing(a);
        setForm({ ...a });
        setOpenModal(true);
    };

    const onSubmitForm = async (e: React.FormEvent) => {
        e.preventDefault();
        // simple validation
        if (!form.name || !form.mobile || !form.pincode || !form.addressLine) {
            alert("Please fill required fields (Name, Mobile, Pincode, Address).");
            return;
        }

        // ensure only one default address
        const newAddresses = [...addresses];
        if (editing) {
            const idx = newAddresses.findIndex((x) => x.id === editing.id);
            if (idx >= 0) newAddresses[idx] = { ...form, createdAt: newAddresses[idx].createdAt ?? new Date().toISOString() };
        } else {
            newAddresses.push({ ...form, createdAt: new Date().toISOString() });
        }

        if (form.isDefault) {
            // unset others
            for (let i = 0; i < newAddresses.length; i++) newAddresses[i].isDefault = newAddresses[i].id === form.id;
        } else {
            // if no default exists, keep the first as default
            if (!newAddresses.some((x) => x.isDefault)) {
                newAddresses[0] && (newAddresses[0].isDefault = true);
            }
        }

        // optimistic UI update
        setAddresses(newAddresses);
        setOpenModal(false);

        try {
            await saveAddressesToFirestore(newAddresses);
        } catch (err) {
            alert("Failed to save address. Check console.");
            // could revert or refetch; for now we leave optimistic UI
            console.error(err);
        }
    };

    const removeAddress = async (id: string) => {
        if (!confirm("Remove this address?")) return;
        const newAddresses = addresses.filter((a) => a.id !== id);

        // ensure one default remains
        if (!newAddresses.some((x) => x.isDefault) && newAddresses.length > 0) newAddresses[0].isDefault = true;

        setAddresses(newAddresses);
        try {
            await saveAddressesToFirestore(newAddresses);
        } catch (err) {
            console.error("Failed to remove address:", err);
        }
    };

    const makeDefault = async (id: string) => {
        const newAddresses = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
        setAddresses(newAddresses);
        try {
            await saveAddressesToFirestore(newAddresses);
        } catch (err) {
            console.error("Failed to set default:", err);
        }
    };

    if (!userLoaded || loading) {
        return (
            <section className="min-h-screen flex items-center justify-center bg-white text-black">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading addresses...</p>
                </div>
            </section>
        );
    }

    const defaultAddress = addresses.find((a) => a.isDefault);
    const otherAddresses = addresses.filter(a => !a.isDefault);

    return (
        <>
            <Header />
            <section className="min-h-screen bg-white text-black pt-24 pb-16 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    {/* Heading with thin rule underneath - matching cart/wishlist style */}
                    <div className="flex items-center justify-between mb-6">
                        <h1 className="text-lg lg:text-xl font-medium tracking-wider uppercase">My Addresses</h1>
                        <div className="text-sm text-gray-600 hidden lg:flex items-center gap-3">
                            {/* optional right header controls */}
                        </div>
                    </div>
                    <hr className="border-t border-gray-200 mb-8" />

                    {/* Add New Address Button */}
                    <div className="flex justify-end mb-8">
                        <motion.button
                            onClick={openAddModal}
                            className="px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-all duration-200 flex items-center gap-2"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <Plus size={16} />
                            Add New Address
                        </motion.button>
                    </div>

                    {/* Default Address Section */}
                    <div className="mb-12">
                        <div className="flex items-center gap-2 mb-6">
                            <div className="w-2 h-5 bg-black rounded-full"></div>
                            <h2 className="text-lg font-semibold text-gray-900">Default Address</h2>
                        </div>

                        {defaultAddress ? (
                            <motion.div
                                className="bg-white rounded-xl shadow-sm border-2 border-black p-6 relative"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div className="absolute top-4 right-4">
                                    <span className="bg-black text-white text-xs font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                        <Star size={12} fill="currentColor" />
                                        Default
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    <div className="lg:col-span-2">
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="p-2 bg-gray-100 rounded-full">
                                                {defaultAddress.type === "Home" ? <Home size={16} /> : <Building size={16} />}
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold text-gray-900">{defaultAddress.name}</h3>
                                                <p className="text-sm text-gray-600 capitalize">{defaultAddress.type} • {defaultAddress.mobile}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-2 text-gray-700">
                                            <p className="flex items-start gap-2">
                                                <MapPin size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
                                                <span>{defaultAddress.houseNumber}, {defaultAddress.addressLine}</span>
                                            </p>
                                            <p className="ml-6">{defaultAddress.locality}, {defaultAddress.city} - {defaultAddress.pincode}</p>
                                            <p className="ml-6">{defaultAddress.state}</p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3 lg:items-end lg:justify-end">
                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => openEditModal(defaultAddress)}
                                                className="flex items-center gap-1 text-black-600 hover:text-black-700 font-medium text-sm"
                                            >
                                                <Edit size={14} />
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => removeAddress(defaultAddress.id)}
                                                className="flex items-center gap-1 text-red-600 hover:text-red-700 font-medium text-sm"
                                            >
                                                <Trash2 size={14} />
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
                                <MapPin size={48} className="text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-700 mb-2">No default address set</h3>
                                <p className="text-gray-500 mb-4">Add a new address and set it as default for faster checkout</p>
                            </div>
                        )}
                    </div>

                    {/* Other Addresses Section */}
                    <div>
                        <div className="flex items-center gap-2 mb-6">
                            <div className="w-2 h-5 bg-gray-400 rounded-full"></div>
                            <h2 className="text-lg font-semibold text-gray-900">Other Addresses</h2>
                        </div>

                        {otherAddresses.length === 0 ? (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
                                <p className="text-gray-500">No other addresses saved</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {otherAddresses.map((address, index) => (
                                    <motion.div
                                        key={address.id}
                                        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.3, delay: index * 0.1 }}
                                    >
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-gray-100 rounded-full">
                                                    {address.type === "Home" ? <Home size={16} /> : <Building size={16} />}
                                                </div>
                                                <div>
                                                    <h3 className="text-base font-semibold text-gray-900">{address.name}</h3>
                                                    <p className="text-sm text-gray-600 capitalize">{address.type}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2 text-gray-700 mb-4">
                                            <p className="text-sm">{address.houseNumber}, {address.addressLine}</p>
                                            <p className="text-sm">{address.locality}, {address.city} - {address.pincode}</p>
                                            <p className="text-sm">{address.state}</p>
                                            <p className="text-sm font-medium">Mobile: {address.mobile}</p>
                                        </div>

                                        <div className="flex flex-col gap-4 pt-4 border-t border-gray-100 lg:flex-row lg:items-center lg:justify-between">
                                            <button
                                                onClick={() => makeDefault(address.id)}
                                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-all duration-200 text-sm lg:order-2"
                                            >
                                                Set as Default
                                            </button>

                                            <div className="flex gap-4 lg:order-1">
                                                <button
                                                    onClick={() => openEditModal(address)}
                                                    className="text-gray-600 hover:text-gray-800 font-medium text-sm flex items-center gap-1"
                                                >
                                                    <Edit size={14} />
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => removeAddress(address.id)}
                                                    className="text-red-600 hover:text-red-700 font-medium text-sm flex items-center gap-1"
                                                >
                                                    <Trash2 size={14} />
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Modal */}
                <AnimatePresence>
                    {openModal && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div
                                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                                onClick={() => setOpenModal(false)}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            />

                            <motion.form
                                onSubmit={onSubmitForm}
                                className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10"
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                transition={{ duration: 0.2 }}
                            >
                                {/* Modal Header */}
                                <div className="sticky top-0 bg-white border-b border-gray-200 rounded-t-2xl p-6">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xl font-bold text-gray-900">
                                            {editing ? "Edit Address" : "Add New Address"}
                                        </h3>
                                        <button
                                            type="button"
                                            onClick={() => setOpenModal(false)}
                                            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                                        >
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>

                                {/* Modal Body */}
                                <div className="p-6 space-y-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                                            <input
                                                value={form.name}
                                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                placeholder="Enter full name"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Mobile *</label>
                                            <input
                                                value={form.mobile}
                                                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                placeholder="Enter mobile number"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Pincode *</label>
                                            <input
                                                value={form.pincode}
                                                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                placeholder="Enter pincode"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">State *</label>
                                            <input
                                                value={form.state}
                                                onChange={(e) => setForm({ ...form, state: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                placeholder="Enter state"
                                                required
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">House Number / Tower / Block *</label>
                                            <input
                                                value={form.houseNumber}
                                                onChange={(e) => setForm({ ...form, houseNumber: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                placeholder="Enter house number, tower, or block"
                                                required
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Address (Building, Street, Area) *</label>
                                            <textarea
                                                value={form.addressLine}
                                                onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                                                rows={3}
                                                placeholder="Enter complete address"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Locality / Town *</label>
                                            <input
                                                value={form.locality}
                                                onChange={(e) => setForm({ ...form, locality: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                placeholder="Enter locality"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">City / District *</label>
                                            <input
                                                value={form.city}
                                                onChange={(e) => setForm({ ...form, city: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                placeholder="Enter city"
                                                required
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-3">Type of Address *</label>
                                            <div className="flex items-center gap-6">
                                                <label className="flex items-center gap-3 cursor-pointer">
                                                    <div className="relative">
                                                        <input
                                                            type="radio"
                                                            checked={form.type === "Home"}
                                                            onChange={() => setForm({ ...form, type: "Home" })}
                                                            className="sr-only"
                                                        />
                                                        <div className={`w-5 h-5 border-2 rounded-full flex items-center justify-center ${form.type === "Home" ? 'border-blue-600' : 'border-gray-300'}`}>
                                                            {form.type === "Home" && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full"></div>}
                                                        </div>
                                                    </div>
                                                    <span className="text-gray-700 flex items-center gap-2">
                                                        <Home size={16} />
                                                        Home
                                                    </span>
                                                </label>
                                                <label className="flex items-center gap-3 cursor-pointer">
                                                    <div className="relative">
                                                        <input
                                                            type="radio"
                                                            checked={form.type === "Office"}
                                                            onChange={() => setForm({ ...form, type: "Office" })}
                                                            className="sr-only"
                                                        />
                                                        <div className={`w-5 h-5 border-2 rounded-full flex items-center justify-center ${form.type === "Office" ? 'border-blue-600' : 'border-gray-300'}`}>
                                                            {form.type === "Office" && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full"></div>}
                                                        </div>
                                                    </div>
                                                    <span className="text-gray-700 flex items-center gap-2">
                                                        <Building size={16} />
                                                        Office
                                                    </span>
                                                </label>
                                            </div>
                                        </div>

                                        <div className="sm:col-span-2 space-y-3">
                                            <label className="block text-sm font-medium text-gray-700">Delivery Preferences</label>
                                            <div className="flex flex-wrap gap-6">
                                                <label className="flex items-center gap-3 cursor-pointer">
                                                    <div className="relative">
                                                        <input
                                                            type="checkbox"
                                                            checked={!!form.openSaturday}
                                                            onChange={(e) => setForm({ ...form, openSaturday: e.target.checked })}
                                                            className="sr-only"
                                                        />
                                                        <div className={`w-5 h-5 border-2 rounded flex items-center justify-center ${form.openSaturday ? 'bg-blue-600 border-blue-600' : 'border-gray-300'}`}>
                                                            {form.openSaturday && (
                                                                <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                                </svg>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <span className="text-gray-700">Open on Saturday</span>
                                                </label>
                                                <label className="flex items-center gap-3 cursor-pointer">
                                                    <div className="relative">
                                                        <input
                                                            type="checkbox"
                                                            checked={!!form.openSunday}
                                                            onChange={(e) => setForm({ ...form, openSunday: e.target.checked })}
                                                            className="sr-only"
                                                        />
                                                        <div className={`w-5 h-5 border-2 rounded flex items-center justify-center ${form.openSunday ? 'bg-blue-600 border-blue-600' : 'border-gray-300'}`}>
                                                            {form.openSunday && (
                                                                <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                                </svg>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <span className="text-gray-700">Open on Sunday</span>
                                                </label>
                                            </div>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="flex items-center gap-3 cursor-pointer">
                                                <div className="relative">
                                                    <input
                                                        type="checkbox"
                                                        checked={!!form.isDefault}
                                                        onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                                                        className="sr-only"
                                                    />
                                                    <div className={`w-5 h-5 border-2 rounded flex items-center justify-center ${form.isDefault ? 'bg-blue-600 border-blue-600' : 'border-gray-300'}`}>
                                                        {form.isDefault && (
                                                            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        )}
                                                    </div>
                                                </div>
                                                <span className="text-gray-700 font-medium">Make this as my default address</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {/* Modal Footer */}
                                <div className="sticky bottom-0 bg-white border-t border-gray-200 rounded-b-2xl p-6">
                                    <div className="flex items-center justify-end gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setOpenModal(false)}
                                            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-all duration-200"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-all duration-200 shadow-sm"
                                        >
                                            {editing ? "Update Address" : "Save Address"}
                                        </button>
                                    </div>
                                </div>
                            </motion.form>
                        </div>
                    )}
                </AnimatePresence>
            </section>
        </>
    );
}