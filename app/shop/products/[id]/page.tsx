"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove, collection, query, where, orderBy, limit, startAfter, getDocs } from "firebase/firestore";
import { firestore, auth } from "@/lib/firebaseConfig";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Heart, Star, User } from "lucide-react";
import Header from "@/components/header";
import { addToCart } from "@/lib/cartActions";

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [isFavourite, setIsFavourite] = useState(false);
  const [showSizeError, setShowSizeError] = useState(false);
  const [userDoc, setUserDoc] = useState<any>(null);
  const [alreadyInCart, setAlreadyInCart] = useState(false);

  // Reviews State
  const [reviews, setReviews] = useState<any[]>([]);
  const [lastReviewDoc, setLastReviewDoc] = useState<any>(null);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [hasMoreReviews, setHasMoreReviews] = useState(true);

  // Fetch product and user doc
  useEffect(() => {
    if (!id) return;
    fetchProduct();
    fetchUser();
    fetchReviews(true); // Initial load
  }, [id]);

  const fetchReviews = async (isInitial = false) => {
    if (!id) return;
    if (isInitial) {
      setReviews([]);
      setLastReviewDoc(null);
      setHasMoreReviews(true);
    }

    try {
      setReviewsLoading(true);
      const reviewsRef = collection(firestore, "reviews");
      let q = query(
        reviewsRef,
        where("productId", "==", id),
        orderBy("stars", "desc"),
        orderBy("createdAt", "desc"),
        limit(2)
      );

      if (!isInitial && lastReviewDoc) {
        q = query(
          reviewsRef,
          where("productId", "==", id),
          orderBy("stars", "desc"),
          orderBy("createdAt", "desc"),
          startAfter(lastReviewDoc),
          limit(3)
        );
      }

      const snapshot = await getDocs(q);
      const newReviews = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      if (snapshot.docs.length < 3) {
        setHasMoreReviews(false);
      } else {
        setLastReviewDoc(snapshot.docs[snapshot.docs.length - 1]);
      }

      setReviews(prev => isInitial ? newReviews : [...prev, ...newReviews]);
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setReviewsLoading(false);
    }
  };

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const docRef = doc(firestore, "products", id as string);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        const calculatedRating = data.ratingCount > 0 ? (data.ratingSum / data.ratingCount) : (data.rating || 0);
        setProduct({
          id: docSnap.id,
          ...data,
          rating: calculatedRating,
          ratingCount: data.ratingCount || 0
        });
      } else {
        setProduct(null);
      }
    } catch (error) {
      console.error("Error fetching product:", error);
    } finally {
      setLoading(false);
    }
  };


  const fetchUser = async () => {
    const user = auth.currentUser;
    if (!user) return;

    const userRef = doc(firestore, "users", user.uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const data = { id: userSnap.id, ...(userSnap.data() as any) };
      setUserDoc(data);

      // Check if product is in wishlist
      setIsFavourite(data.wishlist?.includes(id) ?? false);

      // Check if product is already in cart
      setAlreadyInCart(data.items?.some((item: any) => item.id === id) ?? false);
    }
  };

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

  const handleAddToCart = async () => {
    if (!auth.currentUser) return router.push("/signin");

    if (alreadyInCart) return router.push("/cart");

    if (!selectedSize) {
      setShowSizeError(true);
      setTimeout(() => setShowSizeError(false), 3000);
      return;
    }

    if (product.sizes?.[selectedSize] === 0) return;

    await addToCart(auth.currentUser.uid, product, selectedSize, 1);
    setAlreadyInCart(true);
  };

  const toggleWishlist = async () => {
    if (!auth.currentUser) return router.push("/signin");
    const userRef = doc(firestore, "users", auth.currentUser.uid);

    if (isFavourite) {
      await updateDoc(userRef, { wishlist: arrayRemove(product.id) });
      setIsFavourite(false);
    } else {
      await updateDoc(userRef, { wishlist: arrayUnion(product.id) });
      setIsFavourite(true);
    }
  };

  // Sizes sorted logically
  const allSizes = product?.sizes
    ? Object.keys(product.sizes).sort((a, b) => {
      const sizeOrder = { XS: 0, S: 1, M: 2, L: 3, XL: 4, XXL: 5 };
      return (sizeOrder[a as keyof typeof sizeOrder] || 6) - (sizeOrder[b as keyof typeof sizeOrder] || 6);
    })
    : [];

  const hasAvailableSizes = product?.sizes
    ? Object.values(product.sizes).some((quantity) => (quantity as number) > 0)
    : false;

  if (loading) {
    return (
      <section className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading product details...</p>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="min-h-screen flex flex-col items-center justify-center bg-white px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">😞</span>
          </div>
          <h2 className="text-2xl font-bold mb-2">Product Not Found</h2>
          <p className="text-gray-600 mb-6">
            The product you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => router.push("/shop")}
            className="px-6 py-3 bg-black text-white rounded-full font-medium transition-all duration-200 hover:bg-gray-800"
          >
            Continue Shopping
          </button>
        </div>
      </section>
    );
  }

  return (
    <>
      <Header />
      <section className="min-h-screen bg-white pt-20 pb-16">
        <div className="max-w-6xl mx-auto px-6 sm:px-16 lg:px-18">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-15 items-start">

            <div className="space-y-4">
              <div className="relative group">
                <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-50 touch-pan-y">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentImageIndex}
                      className="relative w-full h-full"
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={1}
                      onDragEnd={(e, { offset, velocity }) => {
                        const swipe = Math.abs(offset.x) * velocity.x;
                        if (swipe < -10000 || offset.x < -100) {
                          nextImage();
                        } else if (swipe > 10000 || offset.x > 100) {
                          prevImage();
                        }
                      }}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Image
                        src={product.images?.[currentImageIndex] || "/placeholder-product.jpg"}
                        alt={product.name}
                        fill
                        className="object-contain"
                        priority
                        draggable={false}
                      />
                    </motion.div>
                  </AnimatePresence>

                  {product.images?.length > 1 && (
                    <>
                      <button
                        onClick={(e) => { e.stopPropagation(); prevImage(); }}
                        className="hidden md:block absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 backdrop-blur-sm p-3 rounded-full hover:bg-white transition-all duration-200 opacity-0 group-hover:opacity-100 shadow-lg z-10"
                      >
                        <ChevronLeft size={20} className="text-black" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); nextImage(); }}
                        className="hidden md:block absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 backdrop-blur-sm p-3 rounded-full hover:bg-white transition-all duration-200 opacity-0 group-hover:opacity-100 shadow-lg z-10"
                      >
                        <ChevronRight size={20} className="text-black" />
                      </button>
                    </>
                  )}

                  {product.images?.length > 1 && (
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 md:hidden z-10">
                      {product.images.map((_: string, index: number) => (
                        <div
                          key={index}
                          className={`w-2 h-2 rounded-full transition-all duration-300 ${currentImageIndex === index ? "bg-black w-4" : "bg-gray-300/80"
                            }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {product.images?.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {product.images.map((img: string, index: number) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`flex-shrink-0 relative w-16 h-16 rounded-md overflow-hidden border transition-all duration-200 ${currentImageIndex === index ? "border-black" : "border-gray-300 hover:border-gray-500"
                        }`}
                    >
                      <Image src={img} alt="" fill className="object-contain" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="space-y-2">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 leading-tight capitalize">{product.name}</h1>
                <p className="text-lg text-gray-600 mb-2">{product.subCategory || "Premium Quality Product"}</p>

                {/* Rating */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg
                        key={star}
                        className={`w-4 h-4 ${star <= Math.floor(product.rating || 0)
                          ? "text-yellow-400 fill-current"
                          : "text-gray-300"
                          }`}
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">
                    {product.rating > 0
                      ? `${product.rating.toFixed(1)}${product.ratingCount ? ` (${product.ratingCount} reviews)` : ''}`
                      : "No reviews yet"}
                  </span>
                </div>
              </div>

              {/* Price Section */}
              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  {/* Discounted Price */}
                  <span className="text-2xl font-bold text-gray-900">
                    ₹{Math.round(product.mrp).toLocaleString()}
                  </span>

                  {/* Show MRP struck through if discount exists */}
                  {product.discountPercent && product.discountPercent > 0 && (
                    <span className="text-sm text-gray-500 line-through">
                      MRP ₹{Math.round(product.mrp + (product.mrp * (product.discountPercent || 0) / 100)).toLocaleString()}

                    </span>
                  )}

                  {/* Show discount percentage */}
                  {product.discountPercent && product.discountPercent > 0 && (
                    <span className="text-sm text-green-600 font-medium">
                      {product.discountPercent}% off
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600">Inclusive of all taxes</p>
                <p className="text-xs text-gray-500">(Also includes all applicable duties)</p>
              </div>

              {/* Size Selection */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Select Size</h3>
                  <button className="text-sm text-gray-600 underline hover:text-gray-900">Size Guide</button>
                </div>
                {showSizeError && <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-red-600 text-sm font-medium">Please select a size</motion.p>}

                {allSizes.length > 0 ? (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {allSizes.map((size) => {
                      const quantity = product.sizes[size];
                      const isOutOfStock = quantity === 0;
                      const isLowStock = quantity > 0 && quantity < 11;
                      const isSelected = selectedSize === size;
                      return (
                        <div key={size} className="flex flex-col items-center gap-1">
                          <motion.button
                            whileHover={!isOutOfStock ? { scale: 1.02 } : {}}
                            whileTap={!isOutOfStock ? { scale: 0.98 } : {}}
                            onClick={() => !isOutOfStock && setSelectedSize(size)}
                            className={`w-full p-4 rounded-lg border-2 text-center transition-all duration-200 relative overflow-hidden ${isOutOfStock
                              ? "border-gray-200 text-gray-400 cursor-not-allowed bg-gray-50"
                              : isSelected
                                ? "border-black bg-black text-white"
                                : "border-gray-300 text-gray-900 hover:border-gray-400"
                              }`}
                            disabled={isOutOfStock}
                          >
                            <span className={`font-medium text-sm ${isOutOfStock ? "line-through" : ""}`}>{size}</span>
                          </motion.button>
                          {isLowStock && (
                            <span className="text-[17px] font-semibold text-yellow-700">
                              {quantity} left
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500 text-lg">No sizes available</p>
                    <p className="text-gray-400 text-sm mt-2">This product is currently out of stock</p>
                  </div>
                )}

                {!hasAvailableSizes && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-4">
                    <p className="text-red-600 font-medium">All sizes are currently out of stock</p>
                    <p className="text-gray-500 text-sm mt-1">Check back later for restock</p>
                  </motion.div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <motion.button
                  whileHover={hasAvailableSizes ? { scale: 1.02 } : {}}
                  whileTap={hasAvailableSizes ? { scale: 0.98 } : {}}
                  onClick={handleAddToCart}
                  disabled={!hasAvailableSizes || product.sizes?.[selectedSize] === 0}
                  className={`w-full py-4 rounded-lg font-semibold text-lg transition-all duration-200 shadow-sm ${!hasAvailableSizes || product.sizes?.[selectedSize] === 0
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-black text-white hover:bg-gray-800"
                    }`}
                >
                  {alreadyInCart ? "Go To Cart" : !hasAvailableSizes ? "Out of Stock" : !selectedSize ? "Add to Bag" : product.sizes?.[selectedSize] === 0 ? "Size Out of Stock" : "Add to Bag"}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={toggleWishlist}
                  className={`w-full py-4 rounded-lg font-semibold text-lg border-2 transition-all duration-200 flex items-center justify-center gap-2 ${isFavourite ? "border-red-500 text-red-500 bg-red-50" : "border-gray-300 text-gray-900 hover:border-gray-400"
                    }`}
                >
                  <Heart size={20} className={isFavourite ? "fill-current" : ""} />
                  Favourite {isFavourite ? "😍" : "😊"}
                </motion.button>
              </div>

              {/* Product Details Section */}
              <div className="space-y-4 pt-6 border-t border-gray-200">
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900">Product Details</h4>
                  {product.description && product.description.toLowerCase() !== "na" && (
                    <p className="text-gray-600 text-sm leading-relaxed">{product.description}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-500">Category:</span>
                    <span className="ml-2 font-medium capitalize text-gray-900">{product.category}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Color:</span>
                    <span className="ml-2 font-medium capitalize text-gray-900">{product.color}</span>
                  </div>
                  {product.clothType && (
                    <div>
                      <span className="text-gray-500">Material:</span>
                      <span className="ml-2 font-medium capitalize text-gray-900">{product.clothType}</span>
                    </div>
                  )}
                  <div>
                    <span className="text-gray-500">Sub:</span>
                    <span className="ml-2 font-medium text-gray-900">{product.subCategory}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">SKU:</span>
                    <span className="ml-2 font-medium text-gray-900">{product.id}</span>
                  </div>
                </div>

                <h4 className="font-semibold text-gray-900 mb-3">Product Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {product.tags?.map((tag: string, i: number) => (
                    <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* REVIEWS SECTION */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-2xl font-bold mb-8 text-gray-900">Customer Reviews</h2>

          {reviews.length === 0 && !reviewsLoading ? (
            <div className="text-center py-10 bg-white rounded-xl shadow-sm border border-gray-100">
              <p className="text-gray-500">No reviews yet. Be the first to review!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 transition-shadow hover:shadow-md">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500">
                        <User size={18} />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{review.userName || "Anonymous"}</p>
                        <p className="text-xs text-gray-400">
                          {review.createdAt?.seconds
                            ? new Date(review.createdAt.seconds * 1000).toLocaleDateString()
                            : "Recently"}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1 bg-amber-50 px-2 py-1 rounded-full">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={14}
                          className={star <= review.stars ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"}
                        />
                      ))}
                    </div>
                  </div>

                  {review.comment && (
                    <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line mb-4">
                      {review.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {reviewsLoading && (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          {!reviewsLoading && hasMoreReviews && reviews.length > 0 && (
            <div className="mt-8 text-center">
              <button
                onClick={() => fetchReviews(false)}
                className="px-6 py-2 border border-gray-300 rounded-full text-sm font-medium hover:bg-gray-50 transition-colors"
                disabled={reviewsLoading}
              >
                Show More Reviews
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
