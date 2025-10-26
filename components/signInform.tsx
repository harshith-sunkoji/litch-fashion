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
import { Eye, EyeOff, Check, X } from "lucide-react"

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
        if (googleUser.displayName) {
          await setDoc(doc(firestore, "usernames", googleUser.displayName.toLowerCase()), {
            uid: googleUser.uid,
            email: googleUser.email,
          })
        }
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
      setGeneralError(err.message || "Sign-up failed")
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



  return (
    <div className="min-h-dvh bg-background px-4 py-8 flex items-center justify-center">
      <Card className="w-full max-w-md border border-border shadow-xl rounded-2xl bg-card">
        <CardHeader>
          <div className="mx-auto mb-2">
            <Image src="/litch-logo.png" alt="Litch logo" width={100} height={80} priority />
          </div>
          <CardTitle className="text-2xl font-semibold text-center">
            {mode === "signin" ? "Sign in to your account" : "Create your account"}
          </CardTitle>
          <p className="text-center text-sm text-muted-foreground">
            {mode === "signin"
              ? "Welcome back. Enter your details to continue."
              : "Join in minutes. No credit card required."}
          </p>
        </CardHeader>
        {mode === "reset" ? (
          <form onSubmit={handlePasswordReset} className="space-y-4 p-6">
            <div>
              <Label htmlFor="resetEmail" className="mb-2">Email Address</Label>
              <Input
                id="resetEmail"
                type="email"
                placeholder="Enter your registered email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                required
              />
            </div>

            {resetError && <p className="text-sm text-destructive">{resetError}</p>}
            {resetMessage && <p className="text-sm text-green-600">{resetMessage}</p>}

            <div className="flex flex-col gap-2">
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Please wait..." : "Send reset link"}
              </Button>
              <button
                type="button"
                onClick={() => setMode("signin")}
                className="text-sm text-primary underline"
              >
                Back to sign in
              </button>
            </div>
          </form>
        ) : (
          <CardContent className="p-6">
            <form onSubmit={mode === "signin" ? handleSignIn : handleSignUp} className="space-y-4">
              <div>
                <Label htmlFor="identifier" className="mb-2">
                  {mode == "signin" ? "Email" : "Username"}
                </Label>
                <Input
                  id="identifier"
                  placeholder={
                    "Enter your username"
                  }
                  value={mode === "signin" ? identifier : userName}
                  onChange={(e) =>
                    mode === "signin"
                      ? setIdentifier(e.target.value)
                      : setUserName(e.target.value)
                  }
                  autoCapitalize="none"
                  required
                />
              </div>

              {mode === "signup" && (
                <>
                  <div>
                    <Label htmlFor="mobile" className="mb-2">Mobile Number</Label>
                    <Input
                      id="mobile"
                      placeholder="Mobile number"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ""))}
                      inputMode="numeric"
                      autoComplete="tel"
                    />
                  </div>

                  <div>
                    <Label htmlFor="email" className="mb-2">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </>
              )}

              <div>
                <Label htmlFor="password" className="mb-2">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-black"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <Eye className="w-5 h-5 transition-all duration-150" />
                    ) : (
                      <EyeOff className="w-5 h-5 transition-all duration-150" />
                    )}
                  </button>
                  {/* ✅ Live Password Rules */}
                  {mode === "signup" && password && (
                    (() => {
                      const feedback = getPasswordFeedback(password, email, userName);
                      return (
                        <div className="mt-2 text-xs space-y-1">
                          {/* Strength line */}
                          <div className="flex items-center gap-1">
                            {feedback.strengthLabel === "weak" ? (
                              <X size={12} className="text-red-500" />
                            ) : (
                              <Check size={12} className="text-green-500" />
                            )}
                            <span>
                              Password strength:{" "}
                              <span className={`font-medium ${feedback.strengthColor}`}>
                                {feedback.strengthLabel}
                              </span>
                            </span>
                          </div>

                          {/* Rule 1 */}
                          <div className="flex items-center gap-1">
                            {!feedback.containsNameOrEmail ? (
                              <Check size={12} className="text-green-500" />
                            ) : (
                              <X size={12} className="text-red-500" />
                            )}
                            <span
                              className={!feedback.containsNameOrEmail ? "text-teal-400" : "text-red-400"}
                            >
                              Cannot contain your name or email address
                            </span>
                          </div>

                          {/* Rule 2 */}
                          <div className="flex items-center gap-1">
                            {feedback.hasLength ? (
                              <Check size={12} className="text-green-500" />
                            ) : (
                              <X size={12} className="text-red-500" />
                            )}
                            <span className={feedback.hasLength ? "text-teal-400" : "text-red-400"}>
                              At least 8 characters
                            </span>
                          </div>

                          {/* Rule 3 */}
                          <div className="flex items-center gap-1">
                            {feedback.hasNumberOrSymbol ? (
                              <Check size={12} className="text-green-500" />
                            ) : (
                              <X size={12} className="text-red-500" />
                            )}
                            <span className={feedback.hasNumberOrSymbol ? "text-teal-400" : "text-red-400"}>
                              Contains a number or symbol
                            </span>
                          </div>
                        </div>
                      );
                    })()
                  )}
                </div>

                {pwError && <p className="text-sm text-destructive mt-1">{pwError}</p>}
              </div>


              {mode === "signin" && (
                <div className="text-right mt-1">
                  <button
                    type="button"
                    className="text-sm text-primary underline"
                    onClick={() => setMode("reset")}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {mode === "signup" && (
                <div>
                  <Label htmlFor="confirm" className="mb-2">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      id="confirm"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Re-enter password"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      required
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-black"
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? (
                        <Eye className="w-5 h-5 transition-all duration-150" />
                      ) : (
                        <EyeOff className="w-5 h-5 transition-all duration-150" />
                      )}
                    </button>
                  </div>
                  {matchError && <p className="text-sm text-destructive mt-1">{matchError}</p>}
                </div>
              )}

              {generalError && <p className="text-sm text-destructive">{generalError}</p>}

              <div className="flex flex-col gap-2">
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? "Please wait..." : mode === "signin" ? "Sign In" : "Create account"}
                </Button>

                <div className="text-center text-sm">
                  {mode === "signin" ? (
                    <>
                      Don’t have an account?
                      <button
                        type="button"
                        onClick={() => setMode("signup")}
                        className="text-primary underline ml-1"
                      >
                        Sign up
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?
                      <button
                        type="button"
                        onClick={() => setMode("signin")}
                        className="text-primary underline ml-1"
                      >
                        Sign in
                      </button>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-3 py-2">
                  <div className="h-px bg-border flex-1" />
                  <div className="text-xs text-muted-foreground">or</div>
                  <div className="h-px bg-border flex-1" />
                </div>

                <Button
                  variant="outline"
                  onClick={handleGoogle}
                  disabled={loading}
                  className="w-full justify-center gap-2"
                >
                  <img
                    src="https://developers.google.com/identity/images/g-logo.png"
                    alt="Google logo"
                    className="w-4 h-4"
                  />
                  Continue with Google
                </Button>
              </div>
            </form>
          </CardContent>
        )}
      </Card>
    </div>
  )
}