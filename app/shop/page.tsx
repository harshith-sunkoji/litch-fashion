"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { collection, getDocs, query, orderBy, limit, startAfter } from "firebase/firestore";
import { firestore } from "@/lib/firebaseConfig";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import Header from "@/components/header";

interface Product {
  id: string;
  name: string;
  mrp: number;
  discountPercent: number;
  images: string[];
  color: string;
  category: string;
  subCategory: string;
  availability: string;
  rating: number;
}

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const [pageCache, setPageCache] = useState<Record<number, Product[]>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const PRODUCTS_PER_PAGE = 25;

  const fetchProducts = async (page: number, cursor?: any) => {
    setLoading(true);
    try {
      // Use cache if available
      if (pageCache[page]) {
        setProducts(pageCache[page]);
        setLoading(false);
        return;
      }

      const productsRef = collection(firestore, "products");
      const q = cursor
        ? query(productsRef, orderBy("createdAt", "desc"), startAfter(cursor), limit(PRODUCTS_PER_PAGE))
        : query(productsRef, orderBy("createdAt", "desc"), limit(PRODUCTS_PER_PAGE));

      const querySnapshot = await getDocs(q);

      const productData: Product[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        const discountedPrice = data.mrp - (data.mrp * (data.discountPercent || 0)) / 100;

        return {
          id: doc.id,
          name: data.name,
          mrp: data.mrp,
          discountPercent: data.discountPercent,
          images: data.images || [],
          color: data.color || "N/A",
          category: data.category || "Unisex",
          subCategory: data.subCategory || "",
          availability: data.availability || "In Stock",
          rating: data.rating || 0,
          price: `₹${Math.round(discountedPrice)}`,
        };
      });

      const lastVisible = querySnapshot.docs[querySnapshot.docs.length - 1];

      // Cache the page to reduce reads
      setPageCache((prev) => ({ ...prev, [page]: productData }));
      setLastDoc(lastVisible);
      setProducts(productData);
    } catch (error) {
      console.error("Error loading products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(1);
  }, []);

  const handleNextPage = () => {
    if (pageCache[currentPage + 1]) {
      setCurrentPage((p) => p + 1);
      setProducts(pageCache[currentPage + 1]);
    } else {
      fetchProducts(currentPage + 1, lastDoc);
      setCurrentPage((p) => p + 1);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage((p) => p - 1);
      setProducts(pageCache[currentPage - 1]);
    }
  };

  if (loading) {
  return (
    <section className="h-screen bg-black flex flex-col justify-center items-center text-center">
      {/* Glowing Spinner */}
      <motion.div
        className="relative w-16 h-16 flex items-center justify-center"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1, rotate: 360 }}
        transition={{ duration: 2, ease: "easeInOut", repeat: Infinity }}
      >
        <div className="absolute inset-0 border-t-4 border-amber-500 rounded-full blur-[1px]" />
        <div className="absolute inset-2 border-t-4 border-white/10 rounded-full" />
      </motion.div>

      {/* Brand Name */}
      <motion.h2
        className="text-2xl sm:text-3xl font-bold text-amber-500 tracking-widest mt-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        LITCH FASHION
      </motion.h2>

      {/* Sub Text */}
      <motion.p
        className="text-sm sm:text-base text-white/60 mt-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.6, repeat: Infinity, repeatType: 'mirror' }}
      >
        Fetching the finest fits for you...
      </motion.p>
    </section>
  );
}


  return (
    <>
      <Header />
      <section className="min-h-screen py-12 lg:py-16 bg-black text-white">
        <div className="px-4 sm:px-6 lg:px-8 mx-auto">
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
            }}
          >
            {products.map((product) => (
              <motion.div
                key={product.id}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
                }}
                whileHover={{ scale: 1.03 }}
                transition={{ duration: 0.3 }}
                className="bg-white text-black rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all cursor-pointer"
                onClick={() => router.push(`/shop/products/${product.id}`)}
              >
                <div className="relative w-full aspect-[3/4]">
                  <Image
                    src={product.images?.[0] || "/placeholder-product.jpg"}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="p-3">
                  <h3 className="text-sm font-semibold line-clamp-1">{product.name}</h3>
                  <p className="text-xs text-gray-600">
                    {product.category} • {product.subCategory}
                  </p>

                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-base font-bold text-amber-600">
                      ₹{Math.round(product.mrp - (product.mrp * (product.discountPercent || 0)) / 100)}
                    </span>
                    {product.discountPercent > 0 && (
                      <span className="text-xs line-through text-gray-400">₹{product.mrp}</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Pagination */}
          <div className="flex justify-center items-center gap-6 mt-10">
            <button
              onClick={handlePreviousPage}
              disabled={currentPage === 1}
              className={cn(
                "px-4 py-2 rounded-md text-sm font-medium transition",
                currentPage === 1
                  ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                  : "bg-white text-black hover:bg-gray-100"
              )}
            >
              Previous
            </button>

            <span className="text-sm text-gray-400">Page {currentPage}</span>

            <button
              onClick={handleNextPage}
              className="px-4 py-2 bg-white text-black rounded-md text-sm font-medium hover:bg-gray-100 transition"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
