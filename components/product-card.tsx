"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import { cn } from "@/lib/utils"

interface ProductCardProps {
  product: {
    id: string
    name: string
    price: string
    originalPrice?: string
    image: string
    badge?: "New" | "Limited" | "Bestseller"
    materials: string[]
    swatches: { name: string; color: string }[]
    quickLookImages: string[]
    dimensions?: string
    description: string
    rating: number
    sizes: { [key: string]: number }
    discountPercent?: number
    mrp: number
  }
  onQuickLook: (product: any) => void
  onProductClick?: () => void
}

export function ProductCard({ product, onQuickLook, onProductClick }: ProductCardProps) {
  const handleQuickLook = (e: React.MouseEvent) => {
    e.stopPropagation()
    onQuickLook(product)
  }

  const handleCardClick = () => {
    if (onProductClick) {
      onProductClick()
    }
  }

  return (
    <motion.div
      className="group relative bg-white overflow-hidden cursor-pointer"
      style={{
        borderRadius: "24px",
        boxShadow: "rgba(0, 0, 0, 0.1) 0px 10px 50px",
      }}
      layout
      onClick={handleCardClick}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {/* Badge */}
      {product.badge && (
        <div className="absolute top-4 left-4 z-20">
          <span
            className={cn(
              "px-3 py-1 text-xs font-medium rounded-full backdrop-blur-sm",
              product.badge === "New" && "bg-green-500/90 text-white",
              product.badge === "Bestseller" && "bg-blue-500/90 text-white",
              product.badge === "Limited" && "bg-amber-500/90 text-white",
            )}
          >
            {product.badge}
          </span>
        </div>
      )}

      {/* Discount Badge */}
      {product.discountPercent && product.discountPercent > 0 && (
        <div className="absolute top-4 right-4 z-20">
          <span className="px-3 py-1 text-xs font-medium rounded-full bg-red-500/90 text-white backdrop-blur-sm">
            {product.discountPercent}% OFF
          </span>
        </div>
      )}

      {/* Product Image */}
      <div className="relative overflow-hidden" style={{ aspectRatio: "25/36" }}>
        <div className="relative w-full h-full">
          <motion.div
            className="w-full h-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <Image
              src={product.image || "/placeholder.svg"}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              onError={(e) => {
                e.currentTarget.src = "/placeholder.svg"
              }}
            />
          </motion.div>
        </div>

        {/* Quick Look Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
          <motion.button
            className="opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 bg-white/90 backdrop-blur-sm px-6 py-3 rounded-full text-sm font-medium hover:bg-white"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleQuickLook}
          >
            Quick Look
          </motion.button>
        </div>
      </div>

      {/* Product Info */}
      <div className="absolute bottom-0 left-0 right-0 p-6">
        <div
          className="absolute inset-0 backdrop-blur-sm"
          style={{
            maskImage: "linear-gradient(to top, black 0%, black 60%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to top, black 0%, black 60%, transparent 100%)",
          }}
        />
        <div
          className="absolute inset-0 backdrop-blur-md"
          style={{
            maskImage: "linear-gradient(to top, black 0%, black 40%, transparent 80%)",
            WebkitMaskImage: "linear-gradient(to top, black 0%, black 40%, transparent 80%)",
          }}
        />
        <div
          className="absolute inset-0 backdrop-blur-lg"
          style={{
            maskImage: "linear-gradient(to top, black 0%, black 20%, transparent 60%)",
            WebkitMaskImage: "linear-gradient(to top, black 0%, black 20%, transparent 60%)",
          }}
        />
        <div className="relative z-10">
          <div>
            <h3 className="text-lg font-semibold text-white mb-1 drop-shadow-sm line-clamp-1">{product.name}</h3>
            <p className="text-sm text-white/90 mb-2 drop-shadow-sm line-clamp-1">{product.materials.join(", ")}</p>
            
            {/* Single Color Display */}
            {product.swatches.length > 0 && (
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-white/80 drop-shadow-sm">Color:</span>
                <div className="flex items-center gap-1">
                  <div 
                    className="w-4 h-4 rounded-full border border-white/30"
                    style={{ backgroundColor: product.swatches[0].color }}
                  />
                  <span className="text-xs text-white/80 drop-shadow-sm">{product.swatches[0].name}</span>
                </div>
              </div>
            )}
            
            {/* Price Section */}
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-white drop-shadow-sm">{product.price}</span>
              {product.originalPrice && (
                <span className="text-sm text-white/70 line-through drop-shadow-sm">{product.originalPrice}</span>
              )}
            </div>

            {/* Rating */}
            <div className="flex items-center gap-1 mt-1">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <svg
                    key={star}
                    className={`w-3 h-3 ${
                      star <= Math.floor(product.rating || 0)
                        ? "text-yellow-400 fill-current"
                        : "text-gray-300"
                    }`}
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="text-xs text-white/80 drop-shadow-sm">
                {product.rating > 0 ? product.rating.toFixed(1) : "No reviews"}
              </span>
            </div>

            {/* Available Sizes */}
            {product.sizes && (
              <div className="mt-2">
                <p className="text-xs text-white/80 drop-shadow-sm line-clamp-1">
                  Sizes: {Object.entries(product.sizes)
                    .filter(([_, quantity]) => quantity > 0)
                    .map(([size]) => size)
                    .join(", ")}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}