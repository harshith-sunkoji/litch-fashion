"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { firestore } from "@/lib/firebaseConfig";
import { motion } from "framer-motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Star, Shield, Truck, RotateCcw } from "lucide-react";
import Header from "@/components/header";
import { addToCart } from "@/lib/cartActions";
import { auth } from "@/lib/firebaseConfig";


export default function ProductDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [selectedSize, setSelectedSize] = useState<string>("");
    const [quantity, setQuantity] = useState<number>(1);
    const [showSizeError, setShowSizeError] = useState<boolean>(false);
    const [buttonText, setButtonText] = useState("Add to Cart");

    useEffect(() => {
        if (!id) return;

        const fetchProduct = async () => {
            try {
                setLoading(true);
                const docRef = doc(firestore, "products", id as string);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setProduct({ id: docSnap.id, ...docSnap.data() });
                } else {
                    console.error("No such product found!");
                    setProduct(null);
                }
            } catch (error) {
                console.error("Error fetching product:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const nextImage = () => {
        if (product?.images?.length > 1) {
            setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
        }
    };

    const prevImage = () => {
        if (product?.images?.length > 1) {
            setCurrentImageIndex(
                (prev) => (prev - 1 + product.images.length) % product.images.length
            );
        }
    };

    if (loading) {
        return (
            <section className="min-h-screen flex items-center justify-center bg-black text-white">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-lg text-gray-300">Loading product details...</p>
                </div>
            </section>
        );
    }

    if (!product) {
        return (
            <section className="min-h-screen flex flex-col items-center justify-center bg-black text-white px-4">
                <div className="text-center max-w-md">
                    <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-4xl">😞</span>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Product Not Found</h2>
                    <p className="text-gray-400 mb-6">The product you're looking for doesn't exist or has been removed.</p>
                    <button
                        onClick={() => router.push("/shop")}
                        className="px-6 py-3 bg-amber-500 hover:bg-amber-400 rounded-full text-black font-medium transition-all duration-200 transform hover:scale-105"
                    >
                        Continue Shopping
                    </button>
                </div>
            </section>
        );
    }

    // Show MRP as main price, strike 25% higher
    const strikePrice = Math.round(product.mrp * 1.25);
    const mainPrice = Math.round(product.mrp);


    return (
        <>
            <Header />

            {/* Enhanced Product Detail Section */}
            <section className="min-h-screen bg-black text-white pt-24 lg:pt-28 pb-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Breadcrumb */}
                    <nav className="flex items-center gap-2 text-sm text-gray-400 mb-8">
                        <button
                            onClick={() => router.push("/shop")}
                            className="hover:text-amber-400 transition-colors"
                        >
                            Shop
                        </button>
                        <span>›</span>
                        <span className="capitalize">{product.category}</span>
                        <span>›</span>
                        <span className="text-amber-400 capitalize">{product.name}</span>
                    </nav>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">

                        {/* Enhanced Image Gallery */}
                        <div className="space-y-4">
                            {/* Main Image Container */}
                            <div className="relative group">
                                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-gradient-to-br from-gray-900 to-black border border-gray-800">
                                    <Image
                                        src={product.images?.[currentImageIndex] || "/placeholder-product.jpg"}
                                        alt={product.name}
                                        fill
                                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                                        priority
                                    />

                                    {/* Discount Badge */}
                                    {product.discountPercent > 0 && (
                                        <div className="absolute top-4 left-4 bg-gradient-to-r from-amber-500 to-orange-500 text-black px-3 py-1 rounded-full text-sm font-bold z-10">
                                            {product.discountPercent}% OFF
                                        </div>
                                    )}

                                    {/* Navigation Arrows */}
                                    {product.images?.length > 1 && (
                                        <>
                                            <button
                                                onClick={prevImage}
                                                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/60 backdrop-blur-sm p-3 rounded-full hover:bg-black/80 transition-all duration-200 opacity-0 group-hover:opacity-100"
                                            >
                                                <ChevronLeft size={24} className="text-white" />
                                            </button>
                                            <button
                                                onClick={nextImage}
                                                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/60 backdrop-blur-sm p-3 rounded-full hover:bg-black/80 transition-all duration-200 opacity-0 group-hover:opacity-100"
                                            >
                                                <ChevronRight size={24} className="text-white" />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Enhanced Thumbnails */}
                            {product.images?.length > 1 && (
                                <div className="flex gap-3 overflow-x-auto pb-2">
                                    {product.images?.map((img: string, index: number) => (
                                        <button
                                            key={index}
                                            onClick={() => setCurrentImageIndex(index)}
                                            className={`flex-shrink-0 relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all duration-200 ${currentImageIndex === index
                                                ? "border-amber-400 shadow-lg shadow-amber-400/20"
                                                : "border-gray-700 hover:border-gray-500"
                                                }`}
                                        >
                                            <Image
                                                src={img}
                                                alt=""
                                                fill
                                                className="object-cover"
                                            />
                                            {currentImageIndex === index && (
                                                <div className="absolute inset-0 bg-amber-400/20" />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Enhanced Product Details */}
                        <div className="space-y-6">
                            {/* Header Info */}
                            <div>
                                <h1 className="text-4xl lg:text-5xl font-bold mb-3 capitalize bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                                    {product.name}
                                </h1>
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="flex items-center gap-2 bg-gray-900 px-3 py-1 rounded-full">
                                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                                        <span className="text-sm font-medium">
                                            {product.rating ? `${product.rating.toFixed(1)}` : "New"}
                                        </span>
                                    </div>
                                    <span className="text-sm text-gray-400 capitalize">
                                        {product.category} • {product.subCategory}
                                    </span>
                                </div>
                            </div>

                            {/* Price Section */}
                            <div className="space-y-1">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl font-bold text-amber-400">₹{mainPrice}</span>
                                    <span className="text-base line-through text-gray-500">₹{strikePrice}</span>
                                </div>
                                <p className="text-xs text-gray-400">Inclusive of all taxes</p>
                            </div>


                            {/* Trust Badges */}
                            <div className="flex flex-wrap gap-4 py-4">
                                <div className="flex items-center gap-2 text-sm text-gray-300">
                                    <Shield className="w-4 h-4 text-green-400" />
                                    <span>Authenticity Guaranteed</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-300">
                                    <Truck className="w-4 h-4 text-blue-400" />
                                    <span>Free Shipping</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-300">
                                    <RotateCcw className="w-4 h-4 text-purple-400" />
                                    <span>Easy Returns</span>
                                </div>
                            </div>

                            {/* Enhanced Description */}
                            {product.description && product.description.toLowerCase() !== "na" ? (
                                <div className="bg-gradient-to-r from-gray-900 to-black p-6 rounded-2xl border border-gray-800">
                                    <h3 className="font-semibold text-lg mb-3">Product Description</h3>
                                    <p className="text-gray-300 leading-relaxed">
                                        {product.description}
                                    </p>
                                </div>
                            ) : (
                                <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-800">
                                    <p className="text-gray-400 italic text-center">
                                        Product description coming soon
                                    </p>
                                </div>
                            )}

                            {/* Enhanced Tags */}
                            {product.tags && product.tags.length > 0 && (
                                <div className="space-y-3">
                                    <h4 className="font-semibold text-lg">Product Tags</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {product.tags.map((tag: string, i: number) => (
                                            <span
                                                key={i}
                                                className="px-4 py-2 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-400/30 text-amber-300 rounded-full text-sm font-medium hover:bg-amber-500/20 transition-colors"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Enhanced Attributes */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-800">
                                    <p className="text-sm text-gray-400 mb-1">Cloth Type</p>
                                    <p className="font-medium capitalize">{product.clothType || "N/A"}</p>
                                </div>
                                <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-800">
                                    <p className="text-sm text-gray-400 mb-2">Color</p>
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-6 h-6 rounded-full border-2 border-gray-600"
                                            style={{ backgroundColor: product.color?.toLowerCase() || "#ccc" }}
                                        />
                                        <span className="font-medium capitalize text-gray-300">{product.color}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Enhanced Sizes */}
                            {product.sizes && Object.keys(product.sizes).length > 0 && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-semibold text-lg">Select Size</h4>
                                        <button className="text-amber-400 text-sm hover:underline">
                                            Size Guide
                                        </button>
                                    </div>
                                    {showSizeError && (
                                        <motion.p
                                            initial={{ opacity: 0, y: -5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            className="text-red-400 text-sm mb-2 font-medium"
                                        >
                                            Please select a size
                                        </motion.p>
                                    )}
                                    <motion.div
                                        animate={showSizeError ? { x: [0, -6, 6, -6, 6, 0] } : {}}
                                        transition={{ duration: 0.4 }}
                                        className="grid grid-cols-4 sm:grid-cols-6 gap-3"
                                    >
                                    </motion.div>

                                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                                        {Object.entries(product.sizes)
                                            .filter(([_, qty]) => (qty as number) > 0)
                                            .map(([size, qty]) => (
                                                <button
                                                    key={size}
                                                    onClick={() => setSelectedSize(size)}
                                                    className={`p-3 rounded-xl border-2 text-center transition-all duration-200 ${selectedSize === size
                                                        ? "border-amber-400 bg-amber-400/10 text-amber-400"
                                                        : "border-gray-700 hover:border-gray-500 text-gray-300 hover:text-white"
                                                        }`}
                                                >
                                                    <div className="font-medium">{size}</div>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        {qty as number > 0 ? `${qty} left` : "Out of stock"}
                                                    </div>
                                                </button>
                                            ))}
                                    </div>
                                </div>
                            )}

                            {/* Quantity Selector */}
                            <div className="space-y-2 mt-4">
                                <h4 className="font-semibold text-sm">Select Quantity</h4>
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                                        className="w-8 h-8 rounded-full bg-gray-800 text-white text-lg flex items-center justify-center hover:bg-gray-700"
                                    >
                                        −
                                    </button>
                                    <span className="text-lg font-medium w-6 text-center">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity((prev) => Math.min(10, prev + 1))}
                                        className="w-8 h-8 rounded-full bg-gray-800 text-white text-lg flex items-center justify-center hover:bg-gray-700"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>




                            {/* Enhanced Action Buttons */}
                            <div className="flex flex-col sm:flex-row gap-4 pt-6">
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={async () => {
                                        if (!selectedSize) {
                                            setShowSizeError(true);
                                            setTimeout(() => setShowSizeError(false), 1500);
                                            return;
                                        }
                                        const user = auth.currentUser;
                                        if (!user) return router.push("/signin");
                                        await addToCart(user.uid, product, selectedSize, quantity);
                                        setButtonText("Go to Cart");
                                        router.push("/cart");
                                    }}

                                    className="flex-1 px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-black rounded-2xl font-bold text-lg hover:from-amber-400 hover:to-orange-400 transition-all duration-200 shadow-lg shadow-amber-500/25"
                                >
                                    {buttonText}

                                </motion.button>

                            </div>

                            {/* Additional Info */}
                            <div className="bg-gray-900/30 p-6 rounded-2xl border border-gray-800 mt-6">
                                <h4 className="font-semibold text-lg mb-3">Product Information</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-400">Availability:</span>
                                        <span className={`ml-2 font-medium ${product.availability === "In Stock"
                                            ? "text-green-400"
                                            : "text-red-400"
                                            }`}>
                                            {product.availability}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-gray-400">SKU:</span>
                                        <span className="ml-2 font-medium text-gray-300">{product.id}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}