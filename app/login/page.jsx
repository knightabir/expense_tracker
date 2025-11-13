"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

// Optional: simple email validator
const validateEmail = (email) =>
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  // For accessibility: Focus error div on error
  const errorRef = useRef(null)

  const handleSignInClick = async () => {
    setError(null)
    if (!email.trim()) {
      setError("Email is required.")
      errorRef.current?.focus()
      return
    }
    if (!validateEmail(email)) {
      setError("Please enter a valid email address.")
      errorRef.current?.focus()
      return
    }
    if (!password) {
      setError("Password is required.")
      errorRef.current?.focus()
      return
    }
    setLoading(true)
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || "Login failed")
      }
      // Store user data and redirect
      localStorage.setItem("token", data.data.token)
      localStorage.setItem("email", data.data.email)
      localStorage.setItem("firstName", data.data.name?.firstName)
      localStorage.setItem('lastName', data.data.name?.lastName)
      localStorage.setItem('currency', data.data?.currency || "USD")
      router.push("/dashboard")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      errorRef.current?.focus()
    } finally {
      setLoading(false)
    }
  }

  // We separate the form submit handler for accessibility: prevents accidental submit on Enter
  const handleFormSubmit = async (e) => {
    if (e) e.preventDefault()
    await handleSignInClick()
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[rgb(var(--color-background))] px-2 py-8">
      <Card className="w-full max-w-[100vw] sm:max-w-120 md:max-w-md border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] shadow-lg rounded-2xl transition-all">
        <CardHeader className="text-center pt-8 pb-2 px-2 md:px-8">
          <CardTitle className="text-3xl font-bold tracking-tight text-[rgb(var(--color-text-primary))]">
            Sign in
          </CardTitle>
          <CardDescription className="mt-1 text-base text-[rgb(var(--color-text-secondary))]">
            Access your expense tracker account
          </CardDescription>
        </CardHeader>
        <CardContent className="px-2 md:px-8 pb-8">
          <form
            onSubmit={handleFormSubmit}
            className="space-y-6"
            autoComplete="off"
            noValidate
          >
            {error && (
              <div
                ref={errorRef}
                tabIndex={-1}
                className="p-3 bg-[rgb(var(--color-danger),0.08)] border border-[rgb(var(--color-danger))] rounded-lg text-sm text-red-400 font-medium focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-danger))]"
                aria-live="assertive"
              >
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-[rgb(var(--color-text-primary))]"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
                className="w-full px-4 py-2 rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-elevated))] text-[rgb(var(--color-text-primary))] text-base focus:ring-2 focus:ring-[rgb(var(--color-primary))] focus:outline-none transition disabled:opacity-50"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-[rgb(var(--color-text-primary))]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                name="password"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full px-4 py-2 rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-elevated))] text-[rgb(var(--color-text-primary))] text-base focus:ring-2 focus:ring-[rgb(var(--color-primary))] focus:outline-none transition disabled:opacity-50"
              />
            </div>

            {/* Centered Sign In button inside the card */}
            <div className="flex justify-center">
              <Button
                type="button"
                disabled={loading}
                onClick={handleSignInClick}
                className="items-center justify-center"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="inline animate-spin h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-20"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-70"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  "Sign In"
                )}
              </Button>
            </div>
          </form>
          <div className="mt-6 text-center text-sm text-[rgb(var(--color-text-secondary))]">
            Don't have an account?{" "}
            <Link href="/signup" className="text-[rgb(var(--color-primary))] hover:underline font-semibold">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
