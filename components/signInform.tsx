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
import { createUserDoc, passwordMeetsStandard } from "@/lib/auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { collection, query, where, getDocs } from "firebase/firestore"

export default function AuthCard(): JSX.Element {
  const router = useRouter()
  const [mode, setMode] = useState<"signin" | "signup">("signin")
  const [loading, setLoading] = useState<boolean>(false)
  const [showMobileForm, setShowMobileForm] = useState<boolean>(false)
  const [tempGoogleUser, setTempGoogleUser] = useState<User | null>(null)

  // form fields
  const [email, setEmail] = useState<string>("") // <-- used for email input
  const [userName, setUserName] = useState<string>("") // <-- used for username input
  const [mobileNumber, setMobileNumber] = useState<string>("") // <-- used for mobile number input
  const [password, setPassword] = useState<string>("") // <-- used for password input
  const [confirm, setConfirm] = useState<string>("") // <-- used for confirm password input
  const [identifier, setIdentifier] = useState("") // <-- used for username/email combo input

  // validation states
  const [pwValid, setPwValid] = useState<boolean>(false)
  const [pwError, setPwError] = useState<string>("") // <-- used for password validation error message
  const [matchError, setMatchError] = useState<string>("") // <-- used for password match error message
  const [generalError, setGeneralError] = useState<string>("") // <-- used for general error message

  // redirect if signed-in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u: User | null) => {
      if (u) router.push("/")
    })
    return () => unsub()
  }, [router])

  // live password check
  useEffect(() => {
    const ok = passwordMeetsStandard(password)
    setPwValid(ok)
    setPwError(password && !ok ? "Password does not meet the standard" : "") // <-- updated error message
  }, [password])

  // confirm validation
  useEffect(() => {
    if (mode === "signup") {
      setMatchError(confirm && password !== confirm ? "Passwords do not match" : "") // <-- updated error message
    } else setMatchError("")
  }, [password, confirm, mode])

  const handleGoogle = async (): Promise<void> => {
    setLoading(true)
    setGeneralError("")

    try {
      const res = await signInWithPopup(auth, googleProvider)
      const googleUser = res.user

      // Check if user exists in Firestore
      const usersRef = collection(firestore, "users")
      const q = query(usersRef, where("email", "==", googleUser.email))
      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        // 🔹 New user → redirect to complete profile page
        router.push("/complete-profile")
      } else {
        // 🔹 Existing user → go to home page
        router.push("/")
      }
    } catch (err) {
      console.error(err)
      setGeneralError("Google sign-in failed")
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleMobileSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    if (!tempGoogleUser) return
    setLoading(true)
    try {
      await createUserDoc(tempGoogleUser, {
        userName: userName || tempGoogleUser.displayName || tempGoogleUser.email?.split("@")[0] || "unknown",
        mobileNumber: mobileNumber || undefined,
      })
      setShowMobileForm(false)
      setTempGoogleUser(null)
      router.push("/")
    } catch (err) {
      console.error(err)
      setGeneralError("Failed to save profile")
    } finally {
      setLoading(false)
    }
  }

  const handleSignUp = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    setGeneralError("")

    if (!pwValid) {
      setPwError("Password does not meet the standard")
      return
    }
    if (password !== confirm) {
      setMatchError("Passwords do not match")
      return
    }
    if (!userName || !email) {
      setGeneralError("Please enter all required fields")
      return
    }
    console.log("Created user doc:", {
      userName,
      mobileNumber,
    })

    setLoading(true)
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await createUserDoc(cred.user, { userName, mobileNumber: mobileNumber || undefined })
      router.push("/")
    } catch (err: any) {
      console.error(err)
      setGeneralError(err.message || "Sign-up failed")
    } finally {
      setLoading(false)
    }
  }

  // ✅ Simplified Sign-In
  const handleSignIn = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    setGeneralError("")

    if (!identifier || !password) {
      setGeneralError("Please enter your username or email and password")
      return
    }

    setLoading(true)
    try {
      let emailToUse = identifier

      // if it's not an email, look up Firestore for the email via username
      if (!identifier.includes("@")) {
        const usersRef = collection(firestore, "users")
        const q = query(usersRef, where("userName", "==", identifier))
        const snapshot = await getDocs(q)
        if (snapshot.empty) throw new Error("No account found with this username")
        emailToUse = snapshot.docs[0].data().email
      }

      await signInWithEmailAndPassword(auth, emailToUse, password)
      router.push("/")
    } catch (err: any) {
      console.error(err)
      setGeneralError("Sign-in failed: " + (err.message || ""))
    } finally {
      setLoading(false)
    }
  }

  // Google mobile form (updated)
  if (showMobileForm && tempGoogleUser) {
    return (
      <div className="min-h-dvh bg-background px-4 py-8 flex items-center justify-center">
        <Card className="w-full max-w-md border border-border shadow-xl rounded-2xl bg-card">
          <CardHeader>
            <div className="mx-auto mb-2">
              <Image src="/placeholder-logo.svg" alt="Brand logo" width={32} height={32} className="h-8 w-8" />
            </div>
            <CardTitle className="text-2xl font-semibold tracking-tight text-center text-balance">
              Complete Your Profile
            </CardTitle>
            <p className="text-center text-sm text-muted-foreground">
              Just a few more details to finish setting up your account.
            </p>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleGoogleMobileSubmit} className="space-y-4">
              <div>
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  placeholder="Username"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  defaultValue={tempGoogleUser.displayName || tempGoogleUser.email?.split("@")[0] || ""}
                  autoComplete="username"
                />
              </div>
              <div>
                <Label htmlFor="mobile">Mobile number</Label>
                <Input
                  id="mobile"
                  placeholder="Mobile number"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ""))}
                  inputMode="numeric"
                  autoComplete="tel"
                />
              </div>
              {generalError && (
                <p className="text-sm text-destructive" role="alert" aria-live="polite">
                  {generalError}
                </p>
              )}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Saving..." : "Complete Registration"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-background px-4 py-8 flex items-center justify-center">
      <Card className="w-full max-w-md border border-border shadow-xl rounded-2xl bg-card">
        <CardHeader>
          <div className="mx-auto mb-2">
            <Image
              src="/litch-logo.png"
              alt="Litch brand logo"
              width={64}
              height={64}
              className="h-16 w-29"
            />
          </div>
          <CardTitle className="text-2xl font-semibold tracking-tight text-center text-balance">
            {mode === "signin" ? "Sign in to your account" : "Create your account"}
          </CardTitle>
          <p className="text-center text-sm text-muted-foreground">
            {mode === "signin"
              ? "Welcome back. Enter your details to continue."
              : "Join in minutes. No credit card required."}
          </p>
        </CardHeader>

        <CardContent className="p-6">
          <form onSubmit={mode === "signin" ? handleSignIn : handleSignUp} className="space-y-4">
            {/* ✅ SINGLE FIELD for username/email */}
            <div>
              <Label htmlFor="identifier">{mode === "signin" ? "Username or Email" : "Username"}</Label>
              <Input
                id="identifier"
                placeholder={mode === "signin" ? "Enter your username or email" : "Choose a username"}
                value={mode === "signin" ? identifier : userName}
                onChange={(e) => (mode === "signin" ? setIdentifier(e.target.value) : setUserName(e.target.value))}
                autoCapitalize="none"
                autoComplete={mode === "signin" ? "username email" : "username"}
                required
              />
              <p className="mt-1 text-xs text-muted-foreground">
                {mode === "signin"
                  ? "You can use either your username or your email address."
                  : "Pick a unique, memorable username."}
              </p>
            </div>

            {/* Only show these fields for signup */}
            {mode === "signup" && (
              <>
                <div>
                  <Label htmlFor="mobile">Mobile number</Label>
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
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </>
            )}

            {/* Password field */}
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                aria-invalid={Boolean(pwError) || undefined}
                required
              />
              {pwError && (
                <p className="text-sm text-destructive mt-1" role="alert" aria-live="polite">
                  {pwError}
                </p>
              )}
            </div>

            {mode === "signup" && (
              <div>
                <Label htmlFor="confirm">Confirm Password</Label>
                <Input
                  id="confirm"
                  type="password"
                  placeholder="Re-enter password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  aria-invalid={Boolean(matchError) || undefined}
                  required
                />
                {matchError && (
                  <p className="text-sm text-destructive mt-1" role="alert" aria-live="polite">
                    {matchError}
                  </p>
                )}
              </div>
            )}

            {generalError && (
              <p className="text-sm text-destructive" role="alert" aria-live="polite">
                {generalError}
              </p>
            )}

            <div className="flex flex-col gap-2">
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Please wait..." : mode === "signin" ? "Sign In" : "Create account"}
              </Button>

              <div className="text-center">
                {mode === "signin" ? (
                  <>
                    <span className="text-sm text-muted-foreground">Don't have an account? </span>
                    <button
                      type="button"
                      onClick={() => setMode("signup")}
                      className="text-sm text-primary underline ml-1"
                    >
                      Sign up
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-sm text-muted-foreground">Already have an account? </span>
                    <button
                      type="button"
                      onClick={() => setMode("signin")}
                      className="text-sm text-primary underline ml-1"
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
                className="w-full bg-transparent justify-center gap-2"
                aria-label="Continue with Google"
              >
                <img
                  src="https://developers.google.com/identity/images/g-logo.png"
                  alt="Google logo"
                  className="w-4 h-4"
                />
                <span>Continue with Google</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
