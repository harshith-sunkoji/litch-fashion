"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import { Reveal } from "./reveal"
import { collection, getDocs, query, where, limit } from "firebase/firestore"
import { firestore } from "@/lib/firebaseConfig"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
// removed unused router import
import { ArrowRight } from "lucide-react"

interface Product {
  id: string
  name: string
  price: string
  originalPrice?: string
  image: string
  badge: "New" | "Limited" | "Bestseller"
  materials: string[]
  color: string
  quickLookImages: string[]
  dimensions?: string
  description: string
  rating: number
  ratingCount?: number
  sizes: { [key: string]: number }
  discountPercent?: number
  mrp: number
  availability: string
  category: string
  clothType: string
  subCategory: string
}

export function FeaturedProducts() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [currentMobileIndex, setCurrentMobileIndex] = useState(0)
  const router = useRouter()

  useEffect(() => {
    if (featuredProducts.length === 0) return

    const timer = setInterval(() => {
      setCurrentMobileIndex((prev) => (prev + 1) % featuredProducts.length)
    }, 3000) // Change slides every 3 seconds

    return () => clearInterval(timer)
  }, [featuredProducts.length])

  useEffect(() => {
    const fetchLimitedEditionProducts = async () => {
      try {
        setLoading(true)
        const productsRef = collection(firestore, "products")
        const q = query(productsRef, where("tags", "array-contains", "limited edition"), limit(4))
        const querySnapshot = await getDocs(q)
        const products: Product[] = []

        querySnapshot.forEach((doc) => {
          const data = doc.data()
          const discountedPrice = data.mrp + (data.mrp * (data.discountPercent || 0)) / 100

          const product: Product = {
            id: doc.id,
            name: data.name || "Unnamed Product",
            price: `₹${data.mrp}`,
            originalPrice: data.discountPercent > 0 ? `₹${discountedPrice}` : undefined,
            image: data.images?.[0] || "/placeholder-product.jpg",
            badge: "Limited",
            materials: data.clothType ? [`${data.clothType} Material`] : ["Premium Material"],
            color: data.color || "N/A",
            quickLookImages: data.images || [],
            description: data.description || "No description available",
            rating: data.ratingCount > 0 ? (data.ratingSum / data.ratingCount) : (data.rating || 0),
            ratingCount: data.ratingCount || 0,
            sizes: data.sizes || {},
            discountPercent: data.discountPercent,
            mrp: data.mrp,
            availability: data.availability || "In Stock",
            category: data.category || "Unisex",
            clothType: data.clothType || "Cotton",
            subCategory: data.subCategory || "T-shirt",
          }

          products.push(product)
        })

        setFeaturedProducts(products)
      } catch (error) {
        console.error("Error fetching products:", error)
        setFeaturedProducts([])
      } finally {
        setLoading(false)
      }
    }

    fetchLimitedEditionProducts()
  }, [])

  const handleProductClick = (id: string) => {
    router.push(`/shop/products/${id}`)
  }

  if (loading) {
    return (
      <section className="py-12 lg:py-20 bg-neutral-50">
        <div className="px-2 sm:px-4 lg:px-6 mx-auto">
          {/* Skeleton Header */}
          <div className="mb-12 lg:mb-16">
            <div className="h-8 lg:h-12 bg-gray-200 rounded w-3/4 lg:w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-full lg:w-1/2 max-w-2xl"></div>
          </div>

          {/* Skeleton Products */}
          {/* Skeleton Products */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 justify-center">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="animate-pulse bg-white rounded-xl lg:rounded-2xl shadow-sm p-3 lg:p-4 w-full"
              >
                {/* Image */}
                <div className="w-full aspect-[3/4] bg-gray-200 rounded-lg mb-3 lg:mb-4" />

                {/* Text lines */}
                <div className="h-4 bg-gray-200 rounded w-4/5 mb-2" />
                <div className="h-3 bg-gray-200 rounded w-3/5 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
              </div>
            ))}
          </div>

        </div>
      </section>
    )
  }

  return (
    <section className="py-6 lg:py-12 bg-neutral-50" id="featured-products">
      <div className="px-2 sm:px-4 lg:px-6 mx-auto">
        {/* Header */}
        <Reveal>
          <div className="text-left mb-12 lg:mb-16">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-neutral-900 mb-3 lg:mb-4">
              Limited <span className="italic font-light text-amber-600">Edition</span>
            </h2>
            <p className="text-base lg:text-lg text-neutral-600 max-w-2xl leading-relaxed">
              Handpicked premium cotton pieces, crafted with comfort and style — only available for a limited time.
            </p>
          </div>
        </Reveal>

        {featuredProducts.length === 0 ? (
          <div className="text-center py-12 lg:py-16 text-gray-500 text-base lg:text-lg">
            No limited edition products found.
          </div>
        ) : (
          <>
            {/* --- DESKTOP/TABLET VIEW (Grid) --- */}
            <motion.div
              // Added "hidden sm:grid" to hide this grid on mobile
              className="hidden sm:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 justify-center"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
              }}
            >
              {featuredProducts.map((product) => (
                <motion.div
                  key={product.id}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                  }}
                >
                  <HoverProductCard product={product} onClick={() => handleProductClick(product.id)} />
                </motion.div>
              ))}
            </motion.div>

            {/* --- MOBILE VIEW (Auto-Playing Card) --- */}
            {/* Wrapper for Mobile View */}
            <div className="block sm:hidden w-full flex flex-col gap-2">
              {/* Carousel Container */}
              <div className="relative h-[580px] w-full flex items-center justify-center overflow-hidden">
                <AnimatePresence>
                  {featuredProducts.length > 0 && (
                    <motion.div
                      key={featuredProducts[currentMobileIndex].id}
                      initial={{ opacity: 0, scale: 1.05, filter: "blur(8px)" }}
                      animate={{ opacity: 1, scale: 1, filter: "blur(0px)", zIndex: 1 }}
                      exit={{ opacity: 0, scale: 0.95, filter: "blur(8px)", zIndex: 0 }}
                      transition={{ duration: 0.8, ease: "easeInOut" }}
                      className="absolute w-full max-w-[340px] px-4"
                    >
                      <HoverProductCard
                        product={featuredProducts[currentMobileIndex]}
                        onClick={() => handleProductClick(featuredProducts[currentMobileIndex].id)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Animated Pill Indicators (Below Cards) */}
              <div className="flex justify-center gap-2 z-10">
                <div className="flex gap-2 p-2 rounded-full bg-neutral-100/50 backdrop-blur-sm">
                  {featuredProducts.map((_, idx) => (
                    <motion.div
                      key={idx}
                      layout
                      initial={false}
                      animate={{
                        width: idx === currentMobileIndex ? 32 : 8,
                        backgroundColor: idx === currentMobileIndex ? "#0a0a0a" : "#d1d5db",
                      }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      className="h-2 rounded-full cursor-pointer hover:bg-neutral-400"
                      onClick={() => setCurrentMobileIndex(idx)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
        <div className="flex justify-center mt-12 lg:mt-16">
          <motion.button
            onClick={() => router.push("/shop")}
            className="group relative inline-flex items-center gap-3 px-8 py-4 bg-neutral-900 text-white rounded-full font-medium text-lg overflow-hidden transition-all duration-300 hover:bg-black hover:shadow-xl hover:scale-105 hover:gap-4 ring-1 ring-transparent hover:ring-neutral-900/50"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span>View All Products</span>
            <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
          </motion.button>
        </div>
      </div>
    </section>
  )
}

// 🧩 Hover Card Component
function HoverProductCard({ product, onClick }: { product: Product; onClick: () => void }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      className="bg-white rounded-xl lg:rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100 max-w-[300px] mx-auto"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
    >
      {/* Image */}
      <div className="relative w-full aspect-[3/4] overflow-hidden">
        <motion.div
          className="absolute inset-0"
          animate={{ opacity: hovered ? 0 : 1, scale: hovered ? 1.05 : 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}

        >
          <Image
            src={product.image || "/placeholder-product.jpg"}
            alt={product.name}
            fill
            className="object-cover"
          />
        </motion.div>

        {product.quickLookImages?.[1] && (
          <motion.div
            className="absolute inset-0 hidden lg:block"
            animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 1.05 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <Image
              src={product.quickLookImages[1]}
              alt={`${product.name} alternate view`}
              fill
              className="object-cover"
            />
          </motion.div>
        )}

        {/* Badges */}
        <div className="absolute top-2 lg:top-3 left-2 lg:left-3 flex flex-col items-start gap-1">
          {product.badge && (
            <div className="bg-amber-500 text-white text-xs font-semibold px-2 py-1 rounded-full shadow-sm">
              {product.badge}
            </div>
          )}
          {product.discountPercent && product.discountPercent > 0 && (
            <div className="bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-full shadow-sm">
              {product.discountPercent}% OFF
            </div>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="p-3 lg:p-4">
        <h3 className="text-sm lg:text-base font-semibold text-neutral-900 mb-1 lg:mb-2 line-clamp-2 leading-tight">
          {product.name}
        </h3>
        <p className="text-xs lg:text-sm text-neutral-600 mb-2 lg:mb-3 line-clamp-1">
          {product.category} • {product.subCategory}
        </p>

        {/* Color */}
        <div className="flex items-center gap-2 lg:mb-3">
          <span className="text-xs lg:text-sm text-gray-700">Color:</span>
          <div
            className={cn(
              "w-3 h-3 lg:w-4 lg:h-4 rounded-full border border-gray-300 flex-shrink-0",
              product.color
                ? product.color.toLowerCase() === "black"
                  ? "bg-black"
                  : product.color.toLowerCase() === "white"
                    ? "bg-white"
                    : product.color.toLowerCase() === "red"
                      ? "bg-red-500"
                      : product.color.toLowerCase() === "blue"
                        ? "bg-blue-600"
                        : product.color.toLowerCase() === "green"
                          ? "bg-green-700"
                          : "bg-gray-400"
                : "bg-gray-400"
            )}
          />
          <span className="text-xs lg:text-sm text-gray-700 capitalize truncate">
            {product.color}
          </span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-2 lg:mb-3">
          <span className="text-base lg:text-lg font-bold text-amber-600">{product.price}</span>
          {product.originalPrice && (
            <span className="text-xs lg:text-sm line-through text-gray-400">{product.originalPrice}</span>
          )}
        </div>

        {/* Availability & Rating */}
        <div className="flex items-center justify-between">
          <p
            className={cn(
              "text-xs lg:text-sm font-medium",
              product.availability === "In Stock" ? "text-green-600" : "text-red-600"
            )}
          >
            {product.availability}
          </p>
          <div className="hidden sm:flex items-center gap-1">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg
                  key={star}
                  className={`w-3 h-3 ${star <= Math.floor(product.rating || 0) ? "text-yellow-400 fill-current" : "text-gray-300"}`}
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-xs text-gray-500">
              {product.rating > 0
                ? `${product.rating.toFixed(1)}${product.ratingCount ? ` (${product.ratingCount})` : ''}`
                : "No reviews"}
            </span>
          </div>


        </div>

      </div>

    </div>

  )
}
