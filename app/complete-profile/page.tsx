"use client"

import { useState, type FormEvent } from "react"
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function CompleteProfilePage() {
    const [userName, setUserName] = useState("")
    const [email] = useState("") // prefilling is out of scope; keep disabled UI to match AuthCard
    const [mobileNumber, setMobileNumber] = useState("")
    const [loading] = useState(false)
    const [generalError] = useState("")

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault()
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
                        Complete Your Profile
                    </CardTitle>
                    <p className="text-center text-sm text-muted-foreground">
                        Just a few more details to finish setting up your account.
                    </p>
                </CardHeader>

                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                placeholder="Username"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                autoComplete="username"
                            />
                        </div>

                        <div>
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" placeholder="you@example.com" value={email} disabled />
                        </div>

                        <div>
                            <Label htmlFor="mobile">Mobile number (optional)</Label>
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
