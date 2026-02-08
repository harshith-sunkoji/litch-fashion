"use client"

import { type JSX, useState, useEffect, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  onAuthStateChanged,
  type User,
} from "firebase/auth"
import { auth, googleProvider, firestore } from "../lib/firebaseConfig"
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  collection,
  query,
  where,
  getDocs,
  limit,
} from "firebase/firestore"
import { passwordMeetsStandard } from "@/lib/auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { sendPasswordResetEmail } from "firebase/auth"
import { Eye, EyeOff, Check, X, ArrowRight, Sparkles } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

export default function AuthCard(): JSX.Element {
  const router = useRouter()
  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin")
  const [loading, setLoading] = useState<boolean>(false)

  // form fields
  const [email, setEmail] = useState("")
  const [userName, setUserName] = useState("")
  const [mobileNumber, setMobileNumber] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [identifier, setIdentifier] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)


  // validation states
  const [pwValid, setPwValid] = useState<boolean>(false)
  const [pwError, setPwError] = useState("")
  const [matchError, setMatchError] = useState("")
  const [generalError, setGeneralError] = useState("")
  const [resetEmail, setResetEmail] = useState("")
  const [resetError, setResetError] = useState("")
  const [resetMessage, setResetMessage] = useState("")


  function getPasswordFeedback(password: string, email: string, userName: string) {
    const hasLength = password.length >= 8;
    const hasNumberOrSymbol = /[\d!@#$%^&*(),.?":{}|<>_\-\\[\]\/;'+=~`]/.test(password);
    const containsNameOrEmail =
      userName && password.toLowerCase().includes(userName.toLowerCase()) ||
      email && password.toLowerCase().includes(email.toLowerCase());
    const strengthScore =
      (hasLength ? 1 : 0) + (hasNumberOrSymbol ? 1 : 0) + (!containsNameOrEmail ? 1 : 0);

    let strengthLabel = "weak";
    let strengthColor = "text-red-500";
    if (strengthScore === 2) {
      strengthLabel = "medium";
      strengthColor = "text-yellow-500";
    } else if (strengthScore === 3) {
      strengthLabel = "strong";
      strengthColor = "text-green-500";
    }

    return {
      hasLength,
      hasNumberOrSymbol,
      containsNameOrEmail,
      strengthLabel,
      strengthColor,
    };
  }

  useEffect(() => {
    let mounted = true
    const unsub = onAuthStateChanged(auth, (u: User | null) => {
      if (mounted && u) router.push("/")
    })
    return () => {
      mounted = false
      unsub()
    }
  }, [router])

  // Handle back button navigation when not logged in
  useEffect(() => {
    const handlePopState = () => {
      // If user is not logged in, redirect them home
      if (!auth.currentUser) {
        router.push("/");
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [router]);


  // Password validation
  useEffect(() => {
    const ok = passwordMeetsStandard(password)
    setPwValid(ok)
    setPwError(password && !ok ? "Password does not meet the standard" : "")
  }, [password])

  // Confirm validation
  useEffect(() => {
    if (mode === "signup") {
      const ok = passwordMeetsStandard(password)
      setPwValid(ok)
      setPwError(password && !ok ? "Password does not meet the standard" : "")
    } else {
      // In signin mode, always consider password valid
      setPwValid(true)
      setPwError("")
    }
  }, [password, mode])


  // ✅ Google Sign-In (optimized for 1 read)
  const handleGoogle = async (): Promise<void> => {
    setLoading(true)
    setGeneralError("")
    try {
      const res = await signInWithPopup(auth, googleProvider)
      const googleUser = res.user

      const userDocRef = doc(firestore, "users", googleUser.uid)
      const userSnap = await getDoc(userDocRef)

      // Only 1 Firestore read here
      if (!userSnap.exists()) {
        await setDoc(userDocRef, {
          email: googleUser.email,
          userName: googleUser.displayName ? googleUser.displayName.toLowerCase() : null,
          phone: googleUser.phoneNumber || null,
          createdAt: serverTimestamp(),
        })

        // Create username mapping if available
      } else {
        router.push("/")
      }
    } catch (err) {
      console.error(err)
      setGeneralError("Google sign-in failed")
    } finally {
      setLoading(false)
    }
  }

  // ✅ Email + Password Sign-Up (1 write, 1 mapping write)
  const handleSignUp = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    setGeneralError("")

    if (!pwValid) return setPwError("Password does not meet the standard")
    if (password !== confirm) return setMatchError("Passwords do not match")
    if (!userName || !email) return setGeneralError("Please enter all required fields")

    setLoading(true)
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)

      // Write user doc
      await setDoc(doc(firestore, "users", cred.user.uid), {
        email: cred.user.email,
        userName: userName.toLowerCase(),
        phone: mobileNumber || null,
        createdAt: serverTimestamp(),
      })


      router.push("/")
    } catch (err: any) {
      console.error(err)
      if (err.code === "auth/email-already-in-use") {
        setGeneralError("This email is already in use. Please sign in instead.")
      } else {
        setGeneralError(err.message || "Sign-up failed")
      }
    } finally {
      setLoading(false)
    }
  }


  const handleSignIn = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setGeneralError("");

    if (!identifier || !password)
      return setGeneralError("Please enter your email and password");

    setLoading(true);
    try {
      const usersRef = collection(firestore, "users");
      const q = query(usersRef, where("email", "==", identifier.toLowerCase()), limit(1));
      const snapshot = await getDocs(q);
      if (snapshot.empty) throw new Error("No account found with this email");
      await signInWithEmailAndPassword(auth, identifier, password);

      router.push("/");
    } catch (err: any) {
      console.error(err);
      setGeneralError("Sign-in failed: " + (err.message || ""));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    setResetError("")
    setResetMessage("")
    setLoading(true)

    if (!resetEmail) {
      setResetError("Please enter your email")
      setLoading(false)
      return
    }

    try {
      await sendPasswordResetEmail(auth, resetEmail)
      setResetMessage("Password reset email sent successfully. Check your inbox.")
    } catch (err: any) {
      console.error(err)
      if (err.code === "auth/user-not-found")
        setResetError("No account found with this email.")
      else if (err.code === "auth/invalid-email")
        setResetError("Invalid email format.")
      else
        setResetError(err.message || "Failed to send password reset email.")
    } finally {
      setLoading(false)
    }
  }



  const fadeInUp = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
    transition: { duration: 0.3 }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center relative bg-neutral-950 overflow-hidden px-4 py-8">
      {/* Modern Grid Pattern with Fade */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          maskImage: 'radial-gradient(circle at center, black 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(circle at center, black 40%, transparent 100%)'
        }}
      />
      
      {/* Top Ambient Yellow Glow */}
      <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-yellow-500/10 blur-[100px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-xl overflow-hidden sm:rounded-3xl">
          <CardHeader className="text-center pb-2 pt-8">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="mx-auto mb-4 relative w-24 h-20"
            >
              <Image src="/litch-logo.png" alt="Litch logo" fill className="object-contain" priority />
            </motion.div>
            <CardTitle className="text-2xl font-bold tracking-tight text-gray-900">
              <AnimatePresence mode="wait">
                <motion.span
                  key={mode}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.2 }}
                >
                  {mode === "signin" ? "Welcome Back" : mode === "signup" ? "Create Account" : "Reset Password"}
                </motion.span>
              </AnimatePresence>
            </CardTitle>
            <p className="text-sm text-gray-500 mt-1">
              <AnimatePresence mode="wait">
                <motion.span
                  key={mode}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {mode === "signin"
                    ? "Enter your details to access your account"
                    : mode === "signup"
                      ? "Join us and start shopping in style"
                      : "We'll send you a link to reset it"}
                </motion.span>
              </AnimatePresence>
            </p>
          </CardHeader>

          <CardContent className="p-8">
            <AnimatePresence mode="wait">
              {mode === "reset" ? (
                <motion.form
                  key="reset"
                  {...fadeInUp}
                  onSubmit={handlePasswordReset}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="resetEmail" className="text-gray-700 font-medium">Email Address</Label>
                    <Input
                      id="resetEmail"
                      type="email"
                      placeholder="Enter your registered email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      required
                      className="h-12 border-gray-200 bg-gray-50 focus:bg-white focus:border-black focus:ring-1 focus:ring-black transition-all duration-200 rounded-xl"
                    />
                  </div>

                  {resetError && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="text-sm text-red-500 bg-red-50 p-2 rounded-lg text-center"
                    >
                      {resetError}
                    </motion.p>
                  )}
                  {resetMessage && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="text-sm text-green-600 bg-green-50 p-2 rounded-lg text-center"
                    >
                      {resetMessage}
                    </motion.p>
                  )}

                  <div className="flex flex-col gap-3 pt-2">
                    <Button type="submit" disabled={loading} className="w-full h-12 text-base font-semibold rounded-xl bg-black hover:bg-gray-800 transition-all shadow-lg hover:shadow-xl hover:scale-[1.01]">
                      {loading ? "Sending..." : "Send Reset Link"}
                    </Button>
                    <button
                      type="button"
                      onClick={() => setMode("signin")}
                      className="text-sm text-gray-600 hover:text-black transition-colors font-medium flex items-center justify-center gap-1 group"
                    >
                      <ArrowRight className="w-4 h-4 rotate-180 group-hover:-translate-x-1 transition-transform" />
                      Back to Sign In
                    </button>
                  </div>
                </motion.form>
              ) : (
                <motion.form
                  key="auth"
                  {...fadeInUp}
                  onSubmit={mode === "signin" ? handleSignIn : handleSignUp}
                  className="space-y-5"
                >
                  <div className="space-y-2">
                    <Label htmlFor="identifier" className="text-gray-700 font-medium">
                      {mode == "signin" ? "Email" : "Username"}
                    </Label>
                    <Input
                      id="identifier"
                      placeholder={mode === "signin" ? "Enter your email" : "Choose a username"}
                      value={mode === "signin" ? identifier : userName}
                      onChange={(e) =>
                        mode === "signin"
                          ? setIdentifier(e.target.value)
                          : setUserName(e.target.value)
                      }
                      autoCapitalize="none"
                      required
                      className="h-12 border-gray-200 bg-gray-50 focus:bg-white focus:border-black focus:ring-1 focus:ring-black transition-all duration-200 rounded-xl"
                    />
                  </div>

                  {mode === "signup" && (
                     <motion.div
                       initial={{ opacity: 0, height: 0 }}
                       animate={{ opacity: 1, height: "auto" }}
                       exit={{ opacity: 0, height: 0 }}
                       className="space-y-5"
                     >
                      <div className="space-y-2">
                        <Label htmlFor="mobile" className="text-gray-700 font-medium">Mobile Number <span className="text-xs text-gray-400 font-normal">(Optional)</span></Label>
                        <Input
                          id="mobile"
                          placeholder="Your mobile number"
                          value={mobileNumber}
                          onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ""))}
                          inputMode="numeric"
                          autoComplete="tel"
                          className="h-12 border-gray-200 bg-gray-50 focus:bg-white focus:border-black focus:ring-1 focus:ring-black transition-all duration-200 rounded-xl"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-gray-700 font-medium">Email Address</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="h-12 border-gray-200 bg-gray-50 focus:bg-white focus:border-black focus:ring-1 focus:ring-black transition-all duration-200 rounded-xl"
                        />
                      </div>
                    </motion.div>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password" className="text-gray-700 font-medium">Password</Label>
                      {mode === "signin" && (
                        <button
                          type="button"
                          className="text-xs text-gray-500 hover:text-black hover:underline transition-colors"
                          onClick={() => setMode("reset")}
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="h-12 pr-10 border-gray-200 bg-gray-50 focus:bg-white focus:border-black focus:ring-1 focus:ring-black transition-all duration-200 rounded-xl"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-black transition-colors"
                      >
                        {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                      </button>
                    </div>

                     {/* ✅ Live Password Rules */}
                    <AnimatePresence>
                      {mode === "signup" && password && (
                         <motion.div
                           initial={{ opacity: 0, height: 0 }}
                           animate={{ opacity: 1, height: "auto" }}
                           exit={{ opacity: 0, height: 0 }}
                         >
                          {(() => {
                             const hasUpper = /[A-Z]/.test(password);
                             const hasLower = /[a-z]/.test(password);
                             const hasNumber = /\d/.test(password);
                             const hasSpecial = /[!@#$%^&*(),.?":{}|<>_\-\\[\]\/;'+=~`]/.test(password);
                             const hasLength = password.length >= 8;
                             
                             const strengthScore = (hasUpper ? 1 : 0) + (hasLower ? 1 : 0) + (hasNumber ? 1 : 0) + (hasSpecial ? 1 : 0) + (hasLength ? 1 : 0);
                             
                             let strengthLabel = "weak";
                             let strengthColor = "text-red-500";
                             if (strengthScore >= 3 && strengthScore < 5) {
                               strengthLabel = "medium";
                               strengthColor = "text-yellow-500";
                             } else if (strengthScore === 5) {
                               strengthLabel = "strong";
                               strengthColor = "text-green-500";
                             }

                            return (
                              <div className="mt-2 text-xs space-y-2 p-3 bg-gray-50 rounded-lg border border-gray-100">
                                {/* Strength line */}
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium text-gray-600">Strength:</span>
                                  <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                     <div
                                       className={`h-full transition-all duration-500 rounded-full ${strengthLabel === "weak" ? "bg-red-500 w-1/3" : strengthLabel === "medium" ? "bg-yellow-500 w-2/3" : "bg-green-500 w-full"}`}
                                     />
                                  </div>
                                  <span className={`font-bold capitalize ${strengthColor}`}>
                                    {strengthLabel}
                                  </span>
                                </div>

                                {/* Rule 1: Length */}
                                <div className="flex items-center gap-2">
                                  {hasLength ? <Check size={12} className="text-green-500" /> : <X size={12} className="text-red-500" />}
                                  <span className={hasLength ? "text-gray-600" : "text-gray-400"}>At least 8 characters</span>
                                </div>

                                {/* Rule 2: Uppercase */}
                                <div className="flex items-center gap-2">
                                  {hasUpper ? <Check size={12} className="text-green-500" /> : <X size={12} className="text-red-500" />}
                                  <span className={hasUpper ? "text-gray-600" : "text-gray-400"}>Uppercase letter (A-Z)</span>
                                </div>

                                {/* Rule 3: Lowercase */}
                                <div className="flex items-center gap-2">
                                  {hasLower ? <Check size={12} className="text-green-500" /> : <X size={12} className="text-red-500" />}
                                  <span className={hasLower ? "text-gray-600" : "text-gray-400"}>Lowercase letter (a-z)</span>
                                </div>

                                {/* Rule 4: Number */}
                                <div className="flex items-center gap-2">
                                  {hasNumber ? <Check size={12} className="text-green-500" /> : <X size={12} className="text-red-500" />}
                                  <span className={hasNumber ? "text-gray-600" : "text-gray-400"}>Number (0-9)</span>
                                </div>

                                {/* Rule 5: Special */}
                                <div className="flex items-center gap-2">
                                  {hasSpecial ? <Check size={12} className="text-green-500" /> : <X size={12} className="text-red-500" />}
                                  <span className={hasSpecial ? "text-gray-600" : "text-gray-400"}>Special character (!@#...)</span>
                                </div>
                              </div>
                            );
                          })()}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {pwError && <p className="text-sm text-red-500 mt-1">{pwError}</p>}
                  </div>

                  {mode === "signup" && (
                    <motion.div
                       initial={{ opacity: 0, height: 0 }}
                       animate={{ opacity: 1, height: "auto" }}
                       className="space-y-2"
                    >
                      <Label htmlFor="confirm" className="text-gray-700 font-medium">Confirm Password</Label>
                      <div className="relative">
                        <Input
                          id="confirm"
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={confirm}
                          onChange={(e) => setConfirm(e.target.value)}
                          required
                          className="h-12 pr-10 border-gray-200 bg-gray-50 focus:bg-white focus:border-black focus:ring-1 focus:ring-black transition-all duration-200 rounded-xl"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-black transition-colors"
                        >
                          {showConfirmPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                        </button>
                      </div>
                      {matchError && <p className="text-sm text-red-500 mt-1">{matchError}</p>}
                    </motion.div>
                  )}

                  {generalError && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center justify-center gap-2"
                    >
                       <X size={14} /> {generalError}
                    </motion.div>
                  )}

                  <div className="flex flex-col gap-4 pt-2">
                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full h-12 text-base font-semibold rounded-xl bg-black hover:bg-gray-800 transition-all shadow-lg hover:shadow-xl hover:scale-[1.01]"
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Processing...
                        </span>
                      ) : (
                        mode === "signin" ? "Sign In" : "Create Account"
                      )}
                    </Button>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-gray-200" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white px-2 text-gray-500 font-medium tracking-wide">Or continue with</span>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleGoogle}
                      disabled={loading}
                      className="w-full h-11 justify-center gap-2 bg-white text-black border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all rounded-xl shadow-sm"
                    >
                      <img
                        src="https://developers.google.com/identity/images/g-logo.png"
                        alt="Google logo"
                        className="w-5 h-5"
                      />
                      <span className="font-medium">Google</span>
                    </Button>
                  </div>

                  <div className="text-center mt-6">
                    <p className="text-sm text-gray-500">
                      {mode === "signin" ? "Don't have an account?" : "Already have an account?"}
                      <button
                        type="button"
                        onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                        className="ml-1.5 text-black font-semibold hover:underline transition-all"
                      >
                        {mode === "signin" ? "Sign up" : "Sign in"}
                      </button>
                    </p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
