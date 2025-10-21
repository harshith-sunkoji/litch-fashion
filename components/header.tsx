// src/components/Header.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { onAuthStateChanged, User, signOut as firebaseSignOut } from "firebase/auth";
import { auth } from "../lib/firebaseConfig";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";


/* ---------- Icon components (unchanged) ---------- */
function OrdersIcon(props: React.SVGProps<SVGSVGElement>) { /* ...same as before...*/ return (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 0 1-8 0" />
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
}


function ProfileDropdown({ isOpen, onClose, isScrolled, isMobile = false, currentUser, onSignOut }: ProfileDropdownProps) {
  const router = useRouter();

  const userFirstName = currentUser?.displayName
    ? currentUser.displayName.split(" ")[0]
    : currentUser?.email?.split("@")[0] ?? "Guest";

  const menuItems = [
    { icon: OrdersIcon, label: "Orders", href: "#" },
    { icon: HeartIcon, label: "Wishlist", href: "#" },
    { icon: ContactIcon, label: "Contact Us", href: "#" },
    // { icon: EditIcon, label: "Edit Profile", href: "#" },
  ];

  const dropdownClasses = cn(
    "absolute right-0 mt-2 w-64 rounded-lg border border-white/[0.02] backdrop-blur-md shadow-lg overflow-hidden",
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
              <div className="flex items-center gap-x-3">
                <div className={cn("p-2 rounded-full", welcomeIconBgClass)}>
                  <UserIcon className={cn("h-4 w-4", welcomeTextClass)} />
                </div>
                <div>
                  <p className={cn("text-sm font-medium", welcomeTextClass)}>Welcome</p>
                  <p className={cn("text-sm font-semibold", welcomeTextClass)}>{userFirstName}</p>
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
                    // optionally navigate to home after sign out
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
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setCurrentUser(u);
    });
    return () => unsubscribe();
  }, []);

  // ✅ Auto-focus search input when opened
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!(event.target as Element).closest(".search-container")) {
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

  // Focus search input when opened
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  // Close search when clicking outside (desktop)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isSearchOpen && !(event.target as Element).closest(".search-container")) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isSearchOpen]);

  const iconClasses = cn(
    "p-2 rounded-full transition-colors",
    isScrolled && !isMenuOpen ? "text-neutral-900 hover:text-neutral-700" : "text-white hover:text-white/80"
  );

  // Close profile dropdown when menu closes
  useEffect(() => {
    if (!isMenuOpen) {
      setIsProfileDropdownOpen(false);
    }
  }, [isMenuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      console.log("Searching for:", searchQuery);
      // Implement your search logic here
    }
  };

  const handleMobileSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      console.log("Mobile searching for:", searchQuery);
      setIsMenuOpen(false);
    }
  };

  return (
    <>
      <motion.header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          "backdrop-blur-md border-b border-white/[0.05]",
          "bg-gradient-to-b from-black via-black/95 to-transparent"
        )}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
      >
        <div className="container-custom !px:2 lg:!px-1 py-2 lg:py-3">
          <div className="flex items-center justify-between h-12 lg:h-16 relative">
            {/* Logo */}
            <motion.div
              className="flex-shrink-0 cursor-pointer"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
              onClick={() => router.push("/")}
            >
              <Image
                src="/litch-logo.png"
                alt="Litch Fashions Logo"
                width={120}
                height={40}
                className="h-8 lg:h-10 w-auto object-contain"
                priority
              />
            </motion.div>

            {/* Desktop Icon Group */}
            <div className="hidden lg:flex items-center gap-x-1 lg:gap-x-2 relative">
              {/* Desktop Icon Group */}
              <div className="hidden lg:flex items-center gap-x-4 relative">
                {/* Shop Icon (changes to Search on /shop route) */}
                {/* Shop / Search Icon */}
                {/* Shop / Search Icon with expanding bar on /shop */}
                <div className="relative flex items-center">
                  {pathname === "/shop" ? (
                    <motion.div
                      className="search-container flex items-center transition-all duration-300"
                      animate={{ width: isSearchOpen ? "20rem" : "auto" }}
                    >
                      {/* Search input (only visible when open) */}
                      <AnimatePresence>
                        {isSearchOpen && (
                          <motion.form
                            onSubmit={(e) => e.preventDefault()}
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: "100%" }}
                            exit={{ opacity: 0, width: 0 }}
                            transition={{ duration: 0.25 }}
                            className="flex-1 flex items-center"
                          >
                            <input
                              ref={searchInputRef}
                              type="text"
                              placeholder="Search products..."
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className={cn(
                                "w-full bg-white/10 backdrop-blur-md border-none outline-none text-sm",
                                "text-white placeholder-white/70 rounded-full py-1.5 pl-3 pr-2"
                              )}
                            />
                          </motion.form>
                        )}
                      </AnimatePresence>

                      {/* Search Icon */}
                      <motion.button
                        type="button"
                        onClick={() => setIsSearchOpen(!isSearchOpen)}
                        className={cn(
                          "p-2 rounded-full transition-colors",
                          isScrolled ? "text-neutral-900 hover:text-neutral-700" : "text-white hover:text-white/80"
                        )}
                        aria-label="Search"
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.2 }}
                      >
                        <SearchIcon className="h-5 w-5 lg:h-6 lg:w-6" />
                      </motion.button>
                    </motion.div>
                  ) : (
                    <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }} className="flex flex-col items-center">
                      <button
                        type="button"
                        className={iconClasses}
                        aria-label="Shop"
                        onClick={() => router.push("/shop")}
                      >
                        <ShopIcon className="h-5 w-5 lg:h-6 lg:w-6" />
                      </button>
                      <span className={cn("text-[10px] mt-[2px]", isScrolled ? "text-neutral-800" : "text-white/80")}>
                        Shop
                      </span>
                    </motion.div>
                  )}
                </div>

                {/* Wishlist */}
                <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }} className="flex flex-col items-center">
                  <button type="button" className={iconClasses} aria-label="Wishlist">
                    <HeartIcon className="h-5 w-5 lg:h-6 lg:w-6" />
                  </button>
                  <span className={cn("text-[10px] mt-[1px]", isScrolled ? "text-neutral-800" : "text-white/80")}>Wishlist</span>
                </motion.div>

                {/* Cart */}
                <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }} className="flex flex-col items-center">
                  <button type="button" className={iconClasses} aria-label="Cart">
                    <ShoppingCartIcon className="h-5 w-5 lg:h-6 lg:w-6" />
                  </button>
                  <span className={cn("text-[10px] mt-[1px]", isScrolled ? "text-neutral-800" : "text-white/80")}>Cart</span>
                </motion.div>

                {/* Profile */}
                <motion.div
                  className="relative flex flex-col items-center"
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
                  <span className={cn("text-[10px] mt-[1px]", isScrolled ? "text-neutral-800" : "text-white/80")}>Profile</span>

                  <ProfileDropdown
                    isOpen={isProfileDropdownOpen}
                    onClose={() => setIsProfileDropdownOpen(false)}
                    isScrolled={isScrolled}
                    currentUser={currentUser}
                  />
                </motion.div>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <div className="lg:hidden">
              <button type="button" onClick={() => setIsMenuOpen(!isMenuOpen)} className={iconClasses} aria-label="Open menu">
                {isMenuOpen ? <XIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Panel */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }} className="lg:hidden absolute top-full left-0 w-full bg-black/30 backdrop-blur-lg border-t border-white/[0.02] z-50">
              <div className="container-custom flex flex-col items-start py-4 relative">
                {/* Mobile Shop Icon */}
                <a href="/shop">
                <div className="w-full mb-4 px-2">
                  <button
                    type="button"
                    className="flex items-center gap-x-3 w-full p-3 text-white hover:text-white/80 hover:bg-white/10 rounded-lg transition-all duration-200"
                  >
                    <ShopIcon className="h-5 w-5 flex-shrink-0" />
                    <span>Shop</span>
                  </button>
                </div>
                </a>

                {/* Mobile Menu Items */}
                <div className="w-full space-y-1 px-2">
                  <a href="#" className="flex items-center gap-x-3 w-full p-3 text-white hover:text-white/80 hover:bg-white/10 rounded-lg transition-all duration-200" onClick={() => setIsMenuOpen(false)}>
                    <HeartIcon className="h-5 w-5 flex-shrink-0" />
                    <span>Wishlist</span>
                  </a>

                  <a href="#" className="flex items-center gap-x-3 w-full p-3 text-white hover:text-white/80 hover:bg-white/10 rounded-lg transition-all duration-200" onClick={() => setIsMenuOpen(false)}>
                    <ShoppingCartIcon className="h-5 w-5 flex-shrink-0" />
                    <span>Cart</span>
                  </a>

                  {/* Mobile Profile with Dropdown */}
                  <div className="relative w-full">
                    <button type="button" onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)} className="flex items-center gap-x-3 w-full p-3 text-white hover:text-white/80 hover:bg-white/10 rounded-lg transition-all duration-200">
                      <UserIcon className="h-5 w-5 flex-shrink-0" />
                      <span>Profile</span>
                    </button>

                    <ProfileDropdown isOpen={isProfileDropdownOpen} onClose={() => setIsProfileDropdownOpen(false)} isScrolled={isScrolled} isMobile={true} currentUser={currentUser} />
                  </div>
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
