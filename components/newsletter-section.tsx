"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Check, Mail } from "lucide-react"
import { Reveal } from "./reveal"
import { BlurPanel } from "./blur-panel"
import { AnimatedText } from "./animated-text"
import { firestore } from "@/lib/firebaseConfig"
import { doc, updateDoc, arrayUnion, getDoc, setDoc } from "firebase/firestore"

export function RegisterSection() {
  const [email, setEmail] = useState("")
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isValid, setIsValid] = useState(true)
  const [loading, setLoading] = useState(false)

  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateEmail(email)) {
      setIsValid(false)
      return
    }

    setLoading(true)
    try {
      const mainDocRef = doc(firestore, "mainDocs", "registrations")
      const docSnap = await getDoc(mainDocRef)

      if (docSnap.exists()) {
        await updateDoc(mainDocRef, {
          emails: arrayUnion(email),
        })
      } else {
        await setDoc(mainDocRef, {
          emails: [email],
        })
      }

      setIsSubmitted(true)
      setEmail("")
      setIsValid(true)
    } catch (err) {
      console.error("Error saving email:", err)
      setIsValid(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="py-20 lg:py-32">
      <div className="container-custom">
        <Reveal>
          <div className="max-w-2xl mx-auto">
            <BlurPanel className="bg-white/40 backdrop-blur-md grain-texture">
              <div className="text-center mb-8">
                <h2 className="text-3xl lg:text-4xl font-bold text-neutral-900 mb-4">
                  <AnimatedText text="Register to get " delay={0.2} />
                  <span className="italic font-light">
                    <AnimatedText text="latest updates." delay={0.5} />
                  </span>
                </h2>
                <p className="text-lg text-neutral-600">
                  Be the first to know about new collections, offers, and exclusive updates.
                </p>
              </div>

              {!isSubmitted ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail size={20} className="text-neutral-400" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        setIsValid(true)
                      }}
                      placeholder="Enter your email address"
                      className={`w-full pl-12 pr-4 py-4 bg-white/60 backdrop-blur-sm border rounded-full text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all duration-200 ${
                        !isValid ? "border-red-300 focus:ring-red-500" : "border-neutral-200"
                      }`}
                    />
                  </div>

                  {!isValid && (
                    <motion.p
                      className="text-sm text-red-600 text-center"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      Please enter a valid email address
                    </motion.p>
                  )}

                  <motion.button
                    type="submit"
                    className="w-full bg-neutral-900 text-white py-4 rounded-full font-medium hover:bg-neutral-800 transition-all duration-200"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={loading}
                  >
                    {loading ? "Registering..." : "Register"}
                  </motion.button>
                </form>
              ) : (
                <motion.div
                  className="text-center py-8"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check size={24} className="text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-neutral-900 mb-2">
                    Successfully Registered!
                  </h3>
                  <p className="text-neutral-600">
                    Thank you for registering. You’ll now receive the latest updates, offers, and exclusive news.
                  </p>
                </motion.div>
              )}
            </BlurPanel>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
