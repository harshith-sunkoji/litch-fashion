"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

// --- Icon Components (No changes here) ---

function UserIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

function HeartIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  )
}

function ShoppingCartIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" >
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
  );
}

function XIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" x2="6" y1="6" y2="18" />
      <line x1="6" x2="18" y1="6" y2="18" />
    </svg>
  );
}


// --- Header Component ---

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Lock body scroll when menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  const iconClasses = cn(
    "p-2 rounded-full transition-colors",
    isScrolled && !isMenuOpen
      ? "text-neutral-900 hover:text-neutral-700"
      : "text-white hover:text-white/80",
  )

  return (
    <>
      <motion.header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          "backdrop-blur-md border-b border-white/[0.02]",
          isScrolled ? "bg-white/[0.02]" : "bg-white/[0.02]",
        )}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
      >
        <div className="container-custom">
          <div className="flex items-center justify-between h-12 lg:h-16 relative">
            {/* Logo */}
            <motion.div className="flex-shrink-0" whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
              <a href="#" className={cn("text-xl lg:text-2xl font-bold tracking-tight transition-colors", isScrolled && !isMenuOpen ? "text-neutral-900 hover:text-neutral-700" : "text-white hover:text-white/80")} aria-label="Litch Fashions Studio Home">
                Litch Fashions
              </a>
            </motion.div>

            {/* Desktop Icon Group */}
            <div className="hidden lg:flex items-center gap-x-1 lg:gap-x-2">
              <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}>
                <button type="button" className={iconClasses} aria-label="Wishlist">
                  <HeartIcon className="h-5 w-5 lg:h-6 lg:w-6" />
                </button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}>
                <button type="button" className={iconClasses} aria-label="Shopping cart">
                  <ShoppingCartIcon className="h-5 w-5 lg:h-6 lg:w-6" />
                </button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}>
                <button type="button" className={iconClasses} aria-label="User profile">
                  <UserIcon className="h-5 w-5 lg:h-6 lg:w-6" />
                </button>
              </motion.div>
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
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden absolute top-full left-0 w-full bg-black/30 backdrop-blur-lg border-t border-white/[0.02]"
            >
              <div className="container-custom flex flex-col items-start gap-y-2 py-4">
                <a href="#" className="flex items-center gap-x-3 w-full p-2 text-white hover:text-white/80"><HeartIcon /> Wishlist</a>
                <a href="#" className="flex items-center gap-x-3 w-full p-2 text-white hover:text-white/80"><ShoppingCartIcon /> Cart</a>
                <a href="#" className="flex items-center gap-x-3 w-full p-2 text-white hover:text-white/80"><UserIcon /> Profile</a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Background Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setIsMenuOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>
    </>
  )
}