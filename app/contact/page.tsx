"use client"

import { useState } from "react"
import { Mail, Phone, Copy } from "lucide-react"
import { motion } from "framer-motion"
import toast from "react-hot-toast"

import Header from "@/components/header"
import { Reveal } from "@/components/reveal"
import { BlurPanel } from "@/components/blur-panel"
import { AnimatedText } from "@/components/animated-text"

export default function ContactSection() {
  const EMAIL = "info.litchfashions@gmail.com"
  const PHONE = "+91 7013025261"

  const [copied, setCopied] = useState<"email" | "phone" | null>(null)

  const copyToClipboard = async (text: string, type: "email" | "phone") => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(type)
      toast.success(`${type === "email" ? "Email" : "Phone number"} copied`)
      setTimeout(() => setCopied(null), 2500)
    } catch {
      toast.error("Failed to copy")
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 flex items-center justify-center pt-16 sm:pt-20 md:pt-24 px-4 py-8 sm:py-12 lg:py-20">
        <div className="w-full max-w-6xl mx-auto mt-4 sm:mt-8">
          <Reveal>
            <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              
              <BlurPanel className="bg-white/40 backdrop-blur-md grain-texture p-6 sm:p-8 md:p-10 lg:p-12">
                
                {/* Centered Heading */}
                <div className="text-center mb-8 sm:mb-10 md:mb-12">
                  <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-neutral-900 mb-3 sm:mb-4 md:mb-6">
                    <AnimatedText text="Get in touch" delay={0.2} />
                  </h2>
                  <p className="text-base sm:text-lg md:text-xl text-neutral-600 px-2 sm:px-4">
                    Have a question or idea? We're always happy to help.
                  </p>
                </div>

                {/* Contact Grid - Responsive layout */}
                <div className="grid grid-cols-1 gap-4 sm:gap-6 md:gap-8 max-w-2xl mx-auto">
                  
                  {/* Email Card */}
                  <motion.div
                    className="flex items-center gap-3 sm:gap-4 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-neutral-200 bg-white/60 w-full"
                    whileHover={{ y: -2, scale: 1.01 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  >
                    <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 flex-shrink-0 rounded-lg sm:rounded-xl bg-neutral-100 flex items-center justify-center">
                      <Mail className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm md:text-base text-neutral-500 mb-1">Email</p>
                      <a
                        href={`mailto:${EMAIL}`}
                        className="block text-sm sm:text-base md:text-lg font-medium text-neutral-900 truncate hover:text-neutral-700 transition-colors"
                      >
                        {EMAIL}
                      </a>
                    </div>

                    <button
                      onClick={() => copyToClipboard(EMAIL, "email")}
                      className="p-2 sm:p-3 rounded-md hover:bg-neutral-100 active:scale-95 transition-transform flex-shrink-0"
                      aria-label="Copy email"
                    >
                      <Copy className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  </motion.div>

                  {/* Phone Card */}
                  {/* <motion.div
                    className="flex items-center gap-3 sm:gap-4 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-neutral-200 bg-white/60 w-full"
                    whileHover={{ y: -2, scale: 1.01 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  >
                    <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 flex-shrink-0 rounded-lg sm:rounded-xl bg-neutral-100 flex items-center justify-center">
                      <Phone className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm md:text-base text-neutral-500 mb-1">Phone</p>
                      <a
                        href={`tel:${PHONE}`}
                        className="block text-sm sm:text-base md:text-lg font-medium text-neutral-900 truncate hover:text-neutral-700 transition-colors"
                      >
                        {PHONE}
                      </a>
                    </div>

                    <button
                      onClick={() => copyToClipboard(PHONE, "phone")}
                      className="p-2 sm:p-3 rounded-md hover:bg-neutral-100 active:scale-95 transition-transform flex-shrink-0"
                      aria-label="Copy phone number"
                    >
                      <Copy className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  </motion.div> */}

                </div>

                {/* Additional responsive message for larger screens */}
                <div className="hidden md:block text-center mt-8 sm:mt-10 md:mt-12">
                  <p className="text-sm md:text-base text-neutral-500 italic">
                    Click to copy or tap directly to email/call us
                  </p>
                </div>

              </BlurPanel>
            </div>
          </Reveal>
        </div>
      </main>
    </div>
  )
}