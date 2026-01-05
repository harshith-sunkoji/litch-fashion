"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  startAfter,
  where,
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import { auth, firestore } from "@/lib/firebaseConfig";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import Header from "@/components/header";

import { onAuthStateChanged, User, signOut as firebaseSignOut } from "firebase/auth";
import React from "react";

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
  ratingCount?: number;
  clothType: string;
  sizes: Record<string, number>;
  tags: string[];
  isWishlisted?: boolean;
}

interface Filters {
  categories: string[];
  subCategories: string[];
  colors: string[];
  clothTypes: string[];
  sizes: string[];
  tags: string[];
  rating: number;
}

type SortOption = "newest" | "price-low-high" | "price-high-low" | "rating";

// Your exact filter options
const PREDEFINED_FILTERS = {
  categories: ["men", "women", "unisex"],
  clothTypes: [
    "cotton",
    "polyester",
    "silk",
    "wool",
    "denim",
    "linen",
    "rayon",
    "nylon",
    "leather",
    "velvet",
  ],
  sizes: ["XS", "S", "M", "L", "XL", "XXL"],
  tags: ["recommended", "trending", "best seller", "limited edition"],
  colors: [
    "red",
    "blue",
    "black",
    "white",
    "green",
    "yellow",
    "pink",
    "grey",
    "brown",
    "orange",
    "purple",
    "violet",
    "beige",
    "maroon",
    "cyan",
    "magenta",
    "olive",
    "navy",
    "teal",
    "indigo",
    "turquoise",
    "lime",
    "peach",
    "silver",
    "gold",
  ],
  subCategories: {
    men: [
      "tshirt",
      "oversize tshirt",
      "customizable tshirt",
      "shirt",
      "jeans",
      "hoodie",
      "sweatshirt",
      "shorts",
      "jacket",
      "shoes",
      "trousers",
      "track pants",
    ],
    women: [
      "dresses",
      "tops",
      "jeans",
      "kurtas",
      "sarees",
      "skirts",
      "tshirts",
      "oversize tshirt",
      "customizable tshirt",
      "leggings",
      "shorts",
      "jackets",
      "sweatshirt",
      "palazzos",
      "shoes",
      "trousers",
      "track pants",
      "hoodie",
    ],
    unisex: [
      "tshirt",
      "oversize tshirt",
      "customizable tshirt",
      "hoodie",
      "sweatshirt",
      "shorts",
      "jacket",
      "shoes",
      "trousers",
      "track pants",
    ],
  },
};

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);
  const [sortOption, setSortOption] = useState<SortOption>("newest");
  const [availableSubCategories, setAvailableSubCategories] = useState<
    string[]
  >([]);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    categories: false,
    subCategories: false,
    colors: false,
    clothTypes: false,
    sizes: false,
    tags: false
  });
  const [seenProductIds, setSeenProductIds] = useState<Set<string>>(new Set());
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userWishlist, setUserWishlist] = useState<string[]>([]);
  const router = useRouter();
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setShowFilters(true) // large screens (lg: 1024px and up)
      } else {
        setShowFilters(false) // small screens
      }
    }

    handleResize() // Run on first render
    window.addEventListener("resize", handleResize)

    return () => window.removeEventListener("resize", handleResize)
  }, [])
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setCurrentUser(u);
      if (u) {
        // Load user's wishlist when user is authenticated
        await loadUserWishlist(u.uid);
      } else {
        setUserWishlist([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const PRODUCTS_PER_PAGE = 25;

  const [filters, setFilters] = useState<Filters>({
    categories: [],
    subCategories: [],
    colors: [],
    clothTypes: [],
    sizes: [],
    tags: [],
    rating: 0,
  });
  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };
  const FilterSection = ({
    title,
    children,
    sectionKey,
    maxItems = 5
  }: {
    title: string;
    children: React.ReactNode;
    sectionKey: string;
    maxItems?: number;
  }) => {
    const isExpanded = expandedSections[sectionKey];
    const childrenArray = React.Children.toArray(children);
    const displayChildren = isExpanded ? childrenArray : childrenArray.slice(0, maxItems);
    const canExpand = childrenArray.length > maxItems;

    return (
      <div className="border-b border-gray-700 pb-4 mb-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold text-white text-sm lg:text-base">
            {title}
          </h3>
          {canExpand && (
            <button
              onClick={() => toggleSection(sectionKey)}
              className="text-amber-500 hover:text-amber-400 text-3xl"
            >
              {isExpanded ? '−' : '+'}
            </button>
          )}
        </div>
        <div className="space-y-2">
          {displayChildren}
        </div>
      </div>
    );
  };
  // Load user's wishlist from Firestore
  const loadUserWishlist = async (userId: string) => {
    try {
      const userRef = doc(firestore, 'users', userId);
      const userDoc = await getDoc(userRef);

      if (userDoc.exists()) {
        const userData = userDoc.data();
        const wishlist = userData.wishlist || [];
        setUserWishlist(wishlist);

        // Update products with wishlist status
        setProducts(prev => prev.map(product => ({
          ...product,
          isWishlisted: wishlist.includes(product.id)
        })));
      }
    } catch (error) {
      console.error('Error loading wishlist:', error);
    }
  };

  // Update available subcategories when categories change
  useEffect(() => {
    if (filters.categories.length === 0) {
      setAvailableSubCategories([]);
    } else {
      const newSubCategories: string[] = [];
      filters.categories.forEach((category) => {
        const categorySubs =
          PREDEFINED_FILTERS.subCategories[
          category as keyof typeof PREDEFINED_FILTERS.subCategories
          ] || [];
        newSubCategories.push(...categorySubs);
      });
      setAvailableSubCategories([...new Set(newSubCategories)]);
    }
  }, [filters.categories]);

  // Calculate active filters count
  useEffect(() => {
    const count =
      filters.categories.length +
      filters.subCategories.length +
      filters.colors.length +
      filters.clothTypes.length +
      filters.sizes.length +
      filters.tags.length +
      (filters.rating > 0 ? 1 : 0);

    setActiveFiltersCount(count);
  }, [filters]);

  // Reset seen products when filters or sort change
  useEffect(() => {
    setSeenProductIds(new Set());
  }, [filters, sortOption]);

  // Update products wishlist status when userWishlist changes
  useEffect(() => {
    if (userWishlist.length > 0 && products.length > 0) {
      setProducts(prev => prev.map(product => ({
        ...product,
        isWishlisted: userWishlist.includes(product.id)
      })));
    }
  }, [userWishlist]);

  // Wishlist functionality
  const toggleWishlist = async (productId: string) => {
    try {
      if (!currentUser) {
        // Redirect to login if user is not authenticated
        router.push('/signin');
        return;
      }

      const userId = currentUser.uid;
      const isCurrentlyWishlisted = userWishlist.includes(productId);

      // Update local state optimistically
      setUserWishlist(prev =>
        isCurrentlyWishlisted
          ? prev.filter(id => id !== productId)
          : [...prev, productId]
      );

      setProducts(prev => prev.map(product =>
        product.id === productId
          ? { ...product, isWishlisted: !isCurrentlyWishlisted }
          : product
      ));

      // Direct Firestore operation
      const userRef = doc(firestore, 'users', userId);
      const userDoc = await getDoc(userRef);

      if (!userDoc.exists()) {
        // Create user document if it doesn't exist
        await updateDoc(userRef, {
          wishlist: arrayUnion(productId)
        });
      } else {
        if (isCurrentlyWishlisted) {
          // Remove from wishlist
          await updateDoc(userRef, {
            wishlist: arrayRemove(productId)
          });
          console.log('Product removed from wishlist');
        } else {
          // Add to wishlist
          await updateDoc(userRef, {
            wishlist: arrayUnion(productId)
          });
          console.log('Product added to wishlist');
        }
      }

    } catch (error) {
      // Revert if Firestore operation fails
      const isCurrentlyWishlisted = userWishlist.includes(productId);
      setUserWishlist(prev =>
        isCurrentlyWishlisted
          ? prev
          : prev.filter(id => id !== productId)
      );

      setProducts(prev => prev.map(product =>
        product.id === productId
          ? { ...product, isWishlisted: isCurrentlyWishlisted }
          : product
      ));

      console.error('Error updating wishlist:', error);
    }
  };

  // Function to check initial wishlist status when loading products
  const checkWishlistStatus = (products: Product[]): Product[] => {
    return products.map(product => ({
      ...product,
      isWishlisted: userWishlist.includes(product.id)
    }));
  };

  // Build Firestore query based on filters and sort option
  const buildQuery = (cursor?: any) => {
    let q = query(collection(firestore, "products"));

    const conditions: any[] = [];

    // Category filter
    if (filters.categories.length > 0) {
      conditions.push(where("category", "in", filters.categories));
    }

    // SubCategory filter
    if (filters.subCategories.length > 0) {
      conditions.push(where("subCategory", "in", filters.subCategories));
    }

    // Color filter
    if (filters.colors.length > 0) {
      conditions.push(where("color", "in", filters.colors));
    }

    // Cloth Type filter
    if (filters.clothTypes.length > 0) {
      conditions.push(where("clothType", "in", filters.clothTypes));
    }

    // Tags filter
    if (filters.tags.length > 0) {
      conditions.push(where("tags", "array-contains-any", filters.tags));
    }

    // Rating filter
    if (filters.rating > 0) {
      conditions.push(where("rating", ">=", filters.rating));
    }

    // Start with base query
    if (conditions.length > 0) {
      q = query(q, ...conditions);
    }

    // Add ordering based on sort option
    switch (sortOption) {
      case "price-low-high":
        q = query(q, orderBy("mrp", "asc"));
        break;
      case "price-high-low":
        q = query(q, orderBy("mrp", "desc"));
        break;
      case "rating":
        q = query(q, orderBy("rating", "desc"));
        break;
      case "newest":
      default:
        q = query(q, orderBy("createdAt", "desc"));
        break;
    }

    // Always apply limit
    if (cursor) {
      q = query(q, startAfter(cursor), limit(PRODUCTS_PER_PAGE));
    } else {
      q = query(q, limit(PRODUCTS_PER_PAGE));
    }

    return q;
  };

  // Remove duplicates from product array
  const removeDuplicates = (products: Product[]): Product[] => {
    const seen = new Set<string>();
    const uniqueProducts: Product[] = [];

    for (const product of products) {
      if (!seen.has(product.id)) {
        seen.add(product.id);
        uniqueProducts.push(product);
      }
    }

    return uniqueProducts;
  };

  const fetchProducts = useCallback(
    async (isInitialLoad = false, resetProducts = false) => {
      if (resetProducts) {
        setProducts([]);
        setLastDoc(null);
        setHasMore(true);
        setSeenProductIds(new Set());
      }

      if (isInitialLoad) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      try {
        const q = buildQuery(resetProducts ? null : lastDoc);
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          setHasMore(false);
          return;
        }

        const productData: Product[] = querySnapshot.docs.map((doc) => {
          const data = doc.data();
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
            rating: data.ratingCount > 0 ? (data.ratingSum / data.ratingCount) : (data.rating || 0),
            ratingCount: data.ratingCount || 0,
            clothType: data.clothType || "",
            sizes: data.sizes || {},
            tags: data.tags || [],
            isWishlisted: false, // Default to false, will be updated
          };
        });

        // Apply size filter locally since it's a map field
        const sizeFilteredProducts =
          filters.sizes.length > 0
            ? productData.filter((product) =>
              filters.sizes.some(
                (size) => product.sizes && product.sizes[size] > 0
              )
            )
            : productData;

        // Remove duplicates from the new data
        const uniqueNewProducts = removeDuplicates(sizeFilteredProducts);

        // Check wishlist status for the products
        const productsWithWishlist = checkWishlistStatus(uniqueNewProducts);

        const lastVisible = querySnapshot.docs[querySnapshot.docs.length - 1];

        if (resetProducts) {
          setProducts(productsWithWishlist);
          setSeenProductIds(new Set(productsWithWishlist.map((p) => p.id)));
        } else {
          // Filter out any products we've already seen
          const unseenProducts = productsWithWishlist.filter(
            (product) => !seenProductIds.has(product.id)
          );

          if (unseenProducts.length > 0) {
            setProducts((prev) => {
              const combined = [...prev, ...unseenProducts];
              return removeDuplicates(combined);
            });

            // Update seen product IDs
            setSeenProductIds((prev) => {
              const newSet = new Set(prev);
              unseenProducts.forEach((product) => newSet.add(product.id));
              return newSet;
            });
          }
        }

        setLastDoc(lastVisible);

        // Check if we have fewer products than requested, indicating end of data
        if (productData.length < PRODUCTS_PER_PAGE) {
          setHasMore(false);
        }
      } catch (error) {
        console.error("Error loading products:", error);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [lastDoc, filters, sortOption, seenProductIds, userWishlist]
  );

  // Refetch products when filters or sort option changes
  useEffect(() => {
    fetchProducts(false, true);
  }, [
    filters.categories,
    filters.subCategories,
    filters.colors,
    filters.clothTypes,
    filters.tags,
    filters.rating,
    sortOption,
  ]);

  // Refetch when sizes change
  useEffect(() => {
    fetchProducts(false, true);
  }, [filters.sizes]);

  // Initial load
  useEffect(() => {
    fetchProducts(true, true);
  }, []);

  // Scroll handler
  useEffect(() => {
    const handleScroll = () => {
      if (loading || loadingMore || !hasMore) return;

      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = window.innerHeight;

      if (scrollTop + clientHeight >= scrollHeight - 200) {
        fetchProducts(false, false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading, loadingMore, hasMore, fetchProducts]);

  const handleFilterChange = (filterType: keyof Filters, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
  };

  const handleCheckboxChange = (filterType: keyof Filters, item: string) => {
    setFilters((prev) => {
      const currentArray = prev[filterType] as string[];
      const updatedArray = currentArray.includes(item)
        ? currentArray.filter((i) => i !== item)
        : [...currentArray, item];

      return { ...prev, [filterType]: updatedArray };
    });
  };

  const clearAllFilters = () => {
    setFilters({
      categories: [],
      subCategories: [],
      colors: [],
      clothTypes: [],
      sizes: [],
      tags: [],
      rating: 0,
    });
  };

  const toTitleCase = (str: string) =>
    str.replace(
      /\w\S*/g,
      (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase()
    );

  if (loading) {
    return (
      <section className="h-screen bg-white flex flex-col justify-center items-center text-center px-4">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="absolute inset-0 border-t-4 border-amber-500 rounded-full blur-[1px]" />
          <div className="absolute inset-2 border-t-4 border-white/10 rounded-full" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-amber-500 tracking-widest mt-8">
          LITCH FASHION
        </h2>

        <p className="text-sm sm:text-base text-white/60 mt-3">
          Fetching the finest fits for you...
        </p>
      </section>
    );
  }

  return (
    <>
      <Header />
      <section className="min-h-screen py-4 lg:py-18 bg-gray-300 text-white">
        <div className="px-2 sm:px-4 lg:px-6 mx-auto max-w-8xl">
          {/* Mobile Filter Bar */}
          <div className="lg:hidden fixed bottom-4 left-4 right-4 z-50 flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex-1 bg-amber-500 text-black py-1 rounded-lg font-semibold flex items-center justify-center gap-2 shadow-lg"
            >
              {showFilters ? "Hide Filters" : "Show Filters"}
              {/* {activeFiltersCount > 0 && (
                <span className="bg-black text-amber-500 rounded-full w-6 h-6 text-xs flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )} */}
            </button>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              className="flex-1 bg-gray-800 border border-gray-600 rounded-lg text-white px-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="newest">Newest</option>
              <option value="price-low-high">Price: Low</option>
              <option value="price-high-low">Price: High</option>
              <option value="rating">Rating</option>
            </select>
          </div>

          {/* Desktop Filter Header */}
          <div className="hidden lg:flex flex-col lg:flex-row justify-end items-start lg:items-center mb-6 gap-4">
            <div className="flex flex-wrap gap-3">
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as SortOption)}
                className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm lg:text-base"
              >
                <option value="newest">Newest First</option>
                <option value="price-low-high">Price: Low to High</option>
                <option value="price-high-low">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>

              <button
                onClick={clearAllFilters}
                className="px-4 py-2 border border-gray-600 rounded-lg hover:bg-gray-800 transition-colors text-sm lg:text-base bg-black"
              >
                Clear All
              </button>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-2 bg-amber-500 text-black rounded-lg font-semibold hover:bg-amber-400 transition-colors flex items-center gap-2 text-sm lg:text-base"
              >
                {showFilters ? "Hide Filters" : "Show Filters"}
                {activeFiltersCount > 0 && (
                  <span className="bg-black text-amber-500 rounded-full w-5 h-5 text-xs flex items-center justify-center">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 mt-16 lg:mt-0">
            {/* Filters Sidebar - Mobile Overlay */}
            {showFilters && (
              <>
                {/* Mobile Overlay */}
                <div
                  className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
                  onClick={() => setShowFilters(false)}
                />

                {/* Filters Panel */}
                <div className="lg:w-80 bg-gray-900 rounded-xl p-4 lg:p-6 h-fit lg:sticky lg:top-24 max-h-[84vh] overflow-y-auto fixed lg:relative inset-4 lg:inset-auto bottom-20 lg:bottom-auto z-40">
                  <div className="flex justify-between items-center mb-4 lg:mb-6">
                    <h2 className="text-lg lg:text-xl font-bold">Filters</h2>
                    <div className="flex gap-2">
                      <button
                        onClick={clearAllFilters}
                        className="text-sm text-amber-500 hover:text-amber-400 bg"
                      >
                        Clear All
                      </button>
                      <button
                        onClick={() => setShowFilters(false)}
                        className="lg:hidden text-gray-400 hover:text-black"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* Categories */}
                  <FilterSection title="Categories" sectionKey="categories" maxItems={5}>
                    {PREDEFINED_FILTERS.categories.map((category) => (
                      <label key={category} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.categories.includes(category)}
                          onChange={() => handleCheckboxChange("categories", category)}
                          className="rounded border-gray-600 bg-gray-700 text-amber-500 focus:ring-amber-500 w-4 h-4"
                        />
                        <span className="text-sm capitalize">{category}</span>
                      </label>
                    ))}
                  </FilterSection>

                  {/* Sub Categories */}
                  {availableSubCategories.length > 0 && (
                    <FilterSection title="Sub Categories" sectionKey="subCategories" maxItems={5}>
                      {availableSubCategories.map((subCategory) => (
                        <label key={subCategory} className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={filters.subCategories.includes(subCategory)}
                            onChange={() => handleCheckboxChange("subCategories", subCategory)}
                            className="rounded border-gray-600 bg-gray-700 text-amber-500 focus:ring-amber-500 w-4 h-4"
                          />
                          <span className="text-sm capitalize">{subCategory}</span>
                        </label>
                      ))}
                    </FilterSection>
                  )}

                  {/* Colors */}
                  <FilterSection title="Colors" sectionKey="colors" maxItems={0}>
                    {PREDEFINED_FILTERS.colors.map((color) => (
                      <label key={color} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.colors.includes(color)}
                          onChange={() => handleCheckboxChange("colors", color)}
                          className="rounded border-gray-600 bg-gray-700 text-amber-500 focus:ring-amber-500 w-4 h-4"
                        />
                        <span className="text-sm capitalize">{color}</span>
                      </label>
                    ))}
                  </FilterSection>

                  {/* Cloth Types */}
                  <FilterSection title="Cloth Material" sectionKey="clothTypes" maxItems={0}>
                    {PREDEFINED_FILTERS.clothTypes.map((clothType) => (
                      <label key={clothType} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.clothTypes.includes(clothType)}
                          onChange={() => handleCheckboxChange("clothTypes", clothType)}
                          className="rounded border-gray-600 bg-gray-700 text-amber-500 focus:ring-amber-500 w-4 h-4"
                        />
                        <span className="text-sm capitalize">{clothType}</span>
                      </label>
                    ))}
                  </FilterSection>

                  <FilterSection title="Sizes" sectionKey="sizes" maxItems={0}>
                    <div className="flex flex-wrap gap-2">
                      {PREDEFINED_FILTERS.sizes.map((size) => (
                        <label key={size} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={filters.sizes.includes(size)}
                            onChange={() => handleCheckboxChange("sizes", size)}
                            className="rounded border-gray-600 bg-gray-700 text-amber-500 focus:ring-amber-500 w-4 h-4"
                          />
                          <span className="text-sm">{size}</span>
                        </label>
                      ))}
                    </div>
                  </FilterSection>

                  {/* Tags */}
                  <FilterSection title="Tags" sectionKey="tags" maxItems={0}>
                    <div className="flex flex-wrap gap-2">
                      {PREDEFINED_FILTERS.tags.map((tag) => (
                        <label key={tag} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={filters.tags.includes(tag)}
                            onChange={() => handleCheckboxChange("tags", tag)}
                            className="rounded border-gray-600 bg-gray-700 text-amber-500 focus:ring-amber-500 w-4 h-4"
                          />
                          <span className="text-sm capitalize">{tag}</span>
                        </label>
                      ))}
                    </div>
                  </FilterSection>


                </div>
              </>
            )}

            {/* Products Grid */}
            <div className="flex-1 lg:ml-0">
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 lg:gap-6">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white text-black overflow-hidden shadow-lg hover:shadow-2xl transition-all cursor-pointer relative group"

                    onClick={(e) => {
                      // Don't navigate if wishlist button was clicked
                      const target = e.target;
                      if (!(target instanceof HTMLElement) || !target.closest('.wishlist-btn')) {
                        router.push(`/shop/products/${product.id}`);
                      }
                    }}
                  >
                    <div className="relative w-full aspect-[3/4]">
                      <Image
                        src={product.images?.[0] || "/placeholder-product.jpg"}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                      />

                      {/* Wishlist Button */}
                      <button
                        className={`wishlist-btn absolute top-1 lg:top-2 right-1 lg:right-2 w-6 h-6 lg:w-7 lg:h-7 rounded-full flex items-center justify-center transition-all ${product.isWishlisted
                          ? 'bg-red-500 text-white'
                          : 'bg-black/80 text-white hover:bg-red-500 hover:text-red-500'
                          }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(product.id);
                        }}
                      >
                        <svg
                          className={`w-3 h-3 lg:w-4 lg:h-4 ${product.isWishlisted ? 'fill-current' : ''}`}
                          viewBox="0 0 24 24"
                          stroke={product.isWishlisted ? "none" : "currentColor"}
                          strokeWidth="2"
                        >
                          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                        </svg>
                      </button>

                      {/* Discount Badge */}
                      {product.discountPercent > 0 && (
                        <div className="absolute top-1 lg:top-2 left-1 lg:left-2 bg-amber-500 text-black px-1 lg:px-2 py-0.5 lg:py-1 rounded-full text-xs font-bold">
                          {product.discountPercent}% OFF
                        </div>
                      )}
                    </div>

                    <div className="p-2 lg:p-3">
                      {/* Product Name */}
                      <h3 className="text-xs lg:text-sm font-medium line-clamp-2 mb-1 leading-tight">
                        {toTitleCase(product.name)}
                      </h3>

                      {/* Price Section */}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-sm lg:text-base font-bold text-black">
                          ₹{product.mrp}
                        </span>
                        {product.discountPercent > 0 && (
                          <>
                            <span className="text-xs line-through text-gray-400">
                              ₹
                              {Math.round(
                                product.mrp +
                                (product.mrp * (product.discountPercent || 0)) /
                                100
                              )}
                            </span>
                            <span className="text-xs font-bold text-amber-600">
                              {product.discountPercent}% OFF
                            </span>
                          </>
                        )}
                      </div>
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
                ))}
              </div>

              {/* Loading indicator */}
              {loadingMore && (
                <div className="flex justify-center items-center mt-6 lg:mt-8">
                  <div className="w-6 lg:w-8 h-6 lg:h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                  <span className="ml-2 lg:ml-3 text-gray-400 text-sm lg:text-base">
                    Loading more products...
                  </span>
                </div>
              )}

              {/* End of results message */}
              {!hasMore && products.length > 0 && (
                <div className="text-center mt-6 lg:mt-8 text-gray-400">
                  <p className="text-sm lg:text-base">
                    Showing {products.length} unique products
                  </p>
                  <p className="text-xs lg:text-sm mt-1 lg:mt-2">
                    You've reached the end
                  </p>
                </div>
              )}

              {/* No products message */}
              {!loading && products.length === 0 && (
                <div className="text-center mt-12 lg:mt-16">
                  <h3 className="text-lg lg:text-xl text-gray-400 mb-3 lg:mb-4">
                    No products found
                  </h3>
                  <button
                    onClick={clearAllFilters}
                    className="px-4 lg:px-6 py-2 bg-amber-500 text-black rounded-lg font-semibold hover:bg-amber-400 transition-colors text-sm lg:text-base"
                  >
                    Clear All Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}