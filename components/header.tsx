"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { onAuthStateChanged, User, signOut as firebaseSignOut } from "firebase/auth";
import { auth, firestore } from "../lib/firebaseConfig"; // <-- ensure db is exported
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { doc, onSnapshot } from "firebase/firestore";

/* ---------- Animated Menu Toggle Component ---------- */
const MenuToggle = ({
  isOpen,
  toggle,
  className,
}: {
  isOpen: boolean;
  toggle: () => void;
  className?: string;
}) => {
  return (
    <button
      type="button"
      onClick={toggle}
      className={cn("z-50 relative flex items-center justify-center", className)} // Added z-50 to ensure it's above the menu overlay
      aria-label={isOpen ? "Close menu" : "Open menu"}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Top Line */}
        <motion.line
          x1="4" x2="20" y1="6" y2="6"
          animate={isOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
          style={{ originX: "50%", originY: "50%" }}
          transition={{ duration: 0.3, ease: "easeInOut", delay: isOpen ? 0 : 0.1 }} // Stagger effect on close
        />
        {/* Middle Line */}
        <motion.line
          x1="4" x2="20" y1="12" y2="12"
          animate={isOpen ? { opacity: 0, scale: 0.5 } : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
        />
        {/* Bottom Line */}
        <motion.line
          x1="4" x2="20" y1="18" y2="18"
          animate={isOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
          style={{ originX: "50%", originY: "50%" }}
          transition={{ duration: 0.3, ease: "easeInOut", delay: isOpen ? 0.1 : 0 }} // Stagger effect on open
        />
      </svg>
    </button>
  );
};

/* ---------- Icon components (unchanged) ---------- */
function OrdersIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* 3D Box Shape */}
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      {/* Top Flaps */}
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      {/* Vertical Center Line */}
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  )
}
function ContactIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  )
}
function EditIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}
function LogoutIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16,17 21,12 16,7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}
function UserIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}
function WalletIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5" />
      <path d="M16 12h6" />
    </svg>
  )
}
function HeartIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  )
}
function ShoppingCartIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  )
}
function MenuIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" x2="20" y1="12" y2="12" />
      <line x1="4" x2="20" y1="6" y2="6" />
      <line x1="4" x2="20" y1="18" y2="18" />
    </svg>
  )
}
function XIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" x2="6" y1="6" y2="18" />
      <line x1="6" x2="18" y1="6" y2="18" />
    </svg>
  )
}
function SearchIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}
function ShopIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 7l1-3h10l1 3" />
      <rect x="3" y="7" width="18" height="14" rx="2" />
      <path d="M8 11a4 4 0 0 0 8 0" />
    </svg>
  );
}

/* ---------- ProfileDropdown now accepts currentUser and handles both states ---------- */
interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  isScrolled: boolean;
  isMobile?: boolean;
  currentUser: User | null;
  onSignOut?: () => void;
  walletAmount?: number;
}

function ProfileDropdown({ isOpen, onClose, isScrolled, isMobile = false, currentUser, onSignOut, walletAmount = 0 }: ProfileDropdownProps) {
  const router = useRouter();

  const userFirstName = currentUser?.displayName
    ? currentUser.displayName.split(" ")[0]
    : currentUser?.email?.split("@")[0] ?? "Guest";

  let menuItems = [
    { icon: OrdersIcon, label: "Orders", href: "/orders" },
    { icon: ShopIcon, label: "My Address", href: "/address" },
    { icon: ContactIcon, label: "Contact Us", href: "#" },
    // { icon: EditIcon, label: "Edit Profile", href: "#" },
  ];

  // In mobile view, "Orders" and "My Address" are already shown in the main menu, so remove them from dropdown
  if (isMobile) {
    menuItems = menuItems.filter(item => item.label !== "Orders" && item.label !== "My Address");
  }

  const dropdownClasses = cn(
    "absolute right-0 mt-2 w-72 rounded-lg border border-white/[0.02] backdrop-blur-md shadow-lg overflow-hidden",
    isScrolled ? "bg-white/95 text-neutral-900" : "bg-black/95 text-white",
    isMobile ? "top-full left-0 w-full mt-1" : "top-full"
  );

  const welcomeBgClass = isScrolled ? "bg-gradient-to-r from-blue-50 to-indigo-50" : "bg-gradient-to-r from-blue-500/10 to-indigo-500/10";
  const welcomeTextClass = isScrolled ? "text-blue-900" : "text-blue-100";
  const welcomeIconBgClass = isScrolled ? "bg-blue-100" : "bg-blue-500/20";

  // If user is not signed in, show login/signup CTA
  if (!currentUser) {
    return (
      <AnimatePresence>
        {isOpen && (
          <>
            {isMobile && (
              <motion.div className="fixed inset-0 bg-black/20 z-40" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            )}

            <motion.div
              className={dropdownClasses}
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <div className={cn("p-4 border-b border-white/10", welcomeBgClass)}>
                <div className="flex items-center gap-x-3">
                  <div className={cn("p-2 rounded-full", welcomeIconBgClass)}>
                    <UserIcon className={cn("h-4 w-4", welcomeTextClass)} />
                  </div>
                  <div>
                    <p className={cn("text-sm font-medium", welcomeTextClass)}>Welcome</p>
                    <p className={cn("text-sm font-semibold", welcomeTextClass)}>To access account and manage orders</p>
                  </div>
                </div>
              </div>

              <div className="p-4">
                <button
                  onClick={() => {
                    onClose();
                    router.push("/signin");
                  }}
                  className={cn(
                    "w-full py-2 px-3 rounded-md text-sm font-medium transition",
                    isScrolled ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-white text-black hover:bg-slate-100"
                  )}
                >
                  LOGIN / SIGNUP
                </button>
                <p className={cn("mt-3 text-xs", isScrolled ? "text-neutral-700" : "text-white/80")}>
                  Or continue with Google on the sign-in page.
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    );
  }

  // If user is signed in, show regular menu with "Log Out"
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {isMobile && (
            <motion.div className="fixed inset-0 bg-black/20 z-40" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          )}

          <motion.div
            className={dropdownClasses}
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            <div className={cn("p-4 border-b border-white/10", welcomeBgClass)}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-x-3">
                  <div className={cn("p-2 rounded-full", welcomeIconBgClass)}>
                    <UserIcon className={cn("h-4 w-4", welcomeTextClass)} />
                  </div>
                  <div>
                    <p className={cn("text-xs font-medium opacity-80", welcomeTextClass)}>Welcome</p>
                    <p className={cn("text-sm font-semibold", welcomeTextClass)}>{userFirstName}</p>
                  </div>
                </div>

                {/* Wallet Amount Display */}
                <div className="flex flex-col items-end">
                  <div className="flex items-center gap-1 text-xs opacity-70 mb-0.5">
                    <WalletIcon className="w-3 h-3" />
                    <span>Wallet</span>
                  </div>
                  <span className={cn("text-sm font-bold", welcomeTextClass)}>
                    ₹{walletAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-2">
              {menuItems.map((item) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-x-3 w-full p-3 rounded-md transition-colors",
                    isScrolled ? "hover:bg-neutral-100 hover:text-neutral-900" : "hover:bg-white/10 hover:text-white"
                  )}
                  whileHover={{ x: 4 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => {
                    onClose();
                    // keep href behavior: you can replace with router.push if needed
                  }}
                >
                  <item.icon className="h-4 w-4 flex-shrink-0" />
                  <span className="text-sm">{item.label}</span>
                </motion.a>
              ))}

              <motion.button
                onClick={async () => {
                  onClose();
                  try {
                    await firebaseSignOut(auth);
                    router.push("/");
                  } catch (err) {
                    console.error("Sign-out error:", err);
                  }
                }}
                className={cn(
                  "flex items-center gap-x-3 w-full p-3 mt-2 rounded-md transition-colors",
                  isScrolled ? "hover:bg-neutral-100 hover:text-neutral-900" : "hover:bg-white/10 hover:text-white"
                )}
              >
                <LogoutIcon className="h-4 w-4 flex-shrink-0" />
                <span className="text-sm">Log Out</span>
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export const Header: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [cartCount, setCartCount] = useState<number>(0);
  const [walletAmount, setWalletAmount] = useState<number>(0);
  const [hasCart, setHasCart] = useState<boolean>(false);
  const router = useRouter();
  const pathname = usePathname();

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setCurrentUser(u);
    });
    return () => unsubscribe();
  }, []);

  // Realtime cart listener and wallet fetch
  useEffect(() => {
    if (!currentUser) {
      setCartCount(0);
      setWalletAmount(0);
      setHasCart(false);
      return;
    }

    const userDocRef = doc(firestore, "users", currentUser.uid);
    const unsubscribe = onSnapshot(
      userDocRef,
      (snap) => {
        const data = snap.data() as any | undefined;

        // Wallet Amount
        setWalletAmount(data?.walletAmount || 0);

        // Preferred: data.items is an array of maps (with .quantity)
        const itemsArray = Array.isArray(data?.items) ? data.items : null;

        let count = 0;

        if (itemsArray) {
          // Sum quantities across all items. If an item doesn't have quantity, treat it as 1.
          for (const it of itemsArray) {
            const q = typeof it?.quantity === "number" ? it.quantity : 1;
            count += q;
          }
        } else {
          // Fallbacks for other possible shapes
          const fallback = data?.cart ?? data?.cartList ?? [];
          if (Array.isArray(fallback)) {
            count = fallback.length; // unique product count
          } else if (fallback && typeof fallback === "object") {
            count = Object.keys(fallback).length;
          } else {
            count = 0;
          }
        }

        setCartCount(count);
        setHasCart(count > 0);
      },
      (err) => {
        console.error("Error listening to user doc:", err);
        setCartCount(0);
        setHasCart(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  // Auto-focus search input when opened
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  // Close search when clicking outside (single consolidated listener)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isSearchOpen && !(event.target as Element).closest(".search-container")) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isSearchOpen]);

  // Lock body scroll when menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMenuOpen]);

  // Close profile dropdown when menu closes
  useEffect(() => {
    if (!isMenuOpen) {
      setIsProfileDropdownOpen(false);
    }
  }, [isMenuOpen]);

  // Header background behaviour based on pathname
  useEffect(() => {
    if (pathname === "/") {
      const handleScroll = () => {
        if (window.scrollY > 40) setIsScrolled(true);
        else setIsScrolled(false);
      };
      window.addEventListener("scroll", handleScroll);
      handleScroll();
      return () => window.removeEventListener("scroll", handleScroll);
    } else {
      setIsScrolled(true); // Always solid on non-home pages
    }
  }, [pathname]);

  const iconClasses = cn(
    "p-2 rounded-full transition-colors",
    pathname === "/"
      ? "text-white hover:text-white/80"
      : "text-white hover:text-white/80"
  );

  return (
    <>
      <motion.header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
          pathname === "/"
            ? isScrolled
              ? "bg-black/95 backdrop-blur-md border-none"
              : "bg-transparent border-none backdrop-blur-none"
            : "bg-black/95 backdrop-blur-md border-none"
        )}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
      >
        {/* UPDATED: cleaner, consistent horizontal padding for all views */}
        <div className="w-full px-3 sm:px-4 lg:px-6 py-2 lg:py-1">
          <div className="flex items-center justify-between h-12 lg:h-14 relative">

            {/* Logo Group */}
            <motion.div
              className="flex-shrink-0 cursor-pointer flex items-center gap-x-3"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
              onClick={() => router.push("/")}
            >
              {/* 1. Square Logo (Always Visible) */}
              <div className="relative">
                <Image
                  src="/litch-logo.png"
                  alt="Litch Logo Icon"
                  width={50}
                  height={50}
                  className="h-10 lg:h-10 w-auto object-contain"
                  priority
                />
              </div>

              {/* 2. Text Logo (Animates in on Scroll) */}
              <motion.div
                initial={{ width: 0, opacity: 0, x: -20 }}
                animate={{
                  width: isScrolled ? "auto" : 0,
                  opacity: isScrolled ? 1 : 0,
                  x: isScrolled ? 0 : -20,
                }}
                transition={{
                  duration: 0.6,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="overflow-hidden flex items-center h-10 lg:h-10"
              >
                {/* NOTE: Since this is a JPG... */}
                <Image
                  src="/litch-logo2.png"
                  alt="Litch Fashions Text"
                  width={200}
                  height={50}
                  className="h-8 lg:h-8 w-auto object-contain min-w-[140px]"
                  priority
                />
              </motion.div>
            </motion.div>

            {/* Desktop Icon Group (labels removed, icons lowered) */}
            <div className="hidden lg:flex items-center gap-x-1 lg:gap-x-2 relative">
              <div className="hidden lg:flex items-end gap-x-6 relative pb-1">
                <div className="relative flex items-center">
                  {/* Shop Icon (hidden on /shop page) */}
                  {pathname !== "/shop" && (
                    <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }} className="flex items-center">
                      <button
                        type="button"
                        className={iconClasses}
                        aria-label="Shop"
                        onClick={() => router.push("/shop")}
                      >
                        <ShopIcon className="h-5 w-5 lg:h-6 lg:w-6" />
                      </button>
                    </motion.div>
                  )}
                </div>

                {/* Wishlist (Hidden on /wishlist page) */}
                {pathname !== "/wishlist" && (
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center"
                  >
                    <button
                      type="button"
                      className={iconClasses}
                      aria-label="Wishlist"
                      onClick={() => router.push("/wishlist")}
                    >
                      <HeartIcon className="h-5 w-5 lg:h-6 lg:w-6" />
                    </button>
                  </motion.div>
                )}

                {/* Cart */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center"
                >
                  <button
                    type="button"
                    className={cn(iconClasses, "relative")}
                    aria-label={`Cart${cartCount > 0 ? ` (${cartCount})` : ""}`}
                    onClick={() => router.push("/cart")}
                  >
                    <ShoppingCartIcon className="h-5 w-5 lg:h-6 lg:w-6" />
                    {hasCart && (
                      <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-semibold leading-none rounded-full bg-red-500 text-white">
                        {cartCount > 99 ? "99+" : cartCount > 9 ? "9+" : cartCount}
                      </span>
                    )}
                  </button>
                </motion.div>

                {/* Profile (keeps dropdown) */}
                <motion.div
                  className="relative flex items-center"
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.2 }}
                  onHoverStart={() => setIsProfileDropdownOpen(true)}
                  onHoverEnd={() => setIsProfileDropdownOpen(false)}
                >
                  <button
                    type="button"
                    className={iconClasses}
                    aria-label="Profile"
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  >
                    <UserIcon className="h-5 w-5 lg:h-6 lg:w-6" />
                  </button>

                  <ProfileDropdown
                    isOpen={isProfileDropdownOpen}
                    onClose={() => setIsProfileDropdownOpen(false)}
                    isScrolled={isScrolled}
                    currentUser={currentUser}
                    walletAmount={walletAmount}
                  />
                </motion.div>
              </div>
            </div>

            {/* Mobile Icons + Menu Button */}
            <div className="flex items-center gap-x-1 lg:hidden">
              {/* Mobile Wishlist (hidden on /wishlist page to match desktop logic) */}
              {pathname !== "/wishlist" && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.2 }}
                  className={iconClasses}
                  aria-label="Wishlist"
                  onClick={() => router.push("/wishlist")}
                >
                  <HeartIcon className="h-5 w-5" />
                </motion.button>
              )}

              {/* Mobile Cart with badge (same logic as desktop) */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
                className={cn(iconClasses, "relative")}
                aria-label={`Cart${cartCount > 0 ? ` (${cartCount})` : ""}`}
                onClick={() => router.push("/cart")}
              >
                <ShoppingCartIcon className="h-5 w-5" />
                {hasCart && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-semibold leading-none rounded-full bg-red-500 text-white">
                    {cartCount > 99 ? "99+" : cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </motion.button>

              {/* Mobile Menu Toggle (three lines) */}
              <MenuToggle
                isOpen={isMenuOpen}
                toggle={() => setIsMenuOpen(!isMenuOpen)}
                className={iconClasses}
              />
            </div>
          </div>
        </div>

        {/* Mobile Menu Panel */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden absolute top-full left-0 w-full bg-black/30 backdrop-blur-lg border-t border-white/[0.02] z-50"
            >
              <div className="w-full px-3 sm:px-4 flex flex-col items-start py-4 relative">
                {/* Mobile Shop */}
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    router.push("/shop");
                  }}
                  className="flex items-center gap-x-3 w-full p-3 text-white hover:text-white/80 hover:bg-white/10 rounded-lg transition-all duration-200"
                >
                  <ShopIcon className="h-5 w-5 flex-shrink-0" />
                  <span>Shop</span>
                </button>

                {/* orders */}
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    router.push("/orders");
                  }}
                  className="flex items-center gap-x-3 w-full p-3 text-white hover:text-white/80 hover:bg-white/10 rounded-lg transition-all duration-200"
                >
                  <OrdersIcon className="h-5 w-5 flex-shrink-0" />
                  <span>Orders</span>
                </button>

                {/* My Address */}
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    router.push("/address");
                  }}
                  className="flex items-center gap-x-3 w-full p-3 text-white hover:text-white/80 hover:bg-white/10 rounded-lg transition-all duration-200"
                >
                  <ShopIcon className="h-5 w-5 flex-shrink-0" />
                  <span>My Address</span>
                </button>

                {/* Profile Dropdown */}
                <div className="relative w-full">
                  <button
                    type="button"
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    className="flex items-center gap-x-3 w-full p-3 text-white hover:text-white/80 hover:bg-white/10 rounded-lg transition-all duration-200"
                  >
                    <UserIcon className="h-5 w-5 flex-shrink-0" />
                    <span>Profile</span>
                  </button>

                  <ProfileDropdown
                    isOpen={isProfileDropdownOpen}
                    onClose={() => setIsProfileDropdownOpen(false)}
                    isScrolled={isScrolled}
                    isMobile={true}
                    currentUser={currentUser}
                    walletAmount={walletAmount}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </motion.header>

      {/* Background Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div className="fixed inset-0 bg-black/50 z-40" onClick={() => setIsMenuOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
