"use client"

import { useState, useRef } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

// Utility for email validation (production-grade best effort)
const validateEmail = (email) =>
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)

export default function SignupPage() {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [successPopup, setSuccessPopup] = useState(false)

  // For accessibility, focus the error on submit
  const errorRef = useRef(null)

  // Separated register handler for the new "Sign Up" button
  const handleRegisterClick = async () => {
    setError(null)

    // Light touch front-end validation
    if (!firstName.trim() || !lastName.trim()) {
      setError("First name and last name are required.")
      errorRef.current?.focus()
      return
    }
    if (!validateEmail(email)) {
      setError("Enter a valid email address.")
      errorRef.current?.focus()
      return
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.")
      errorRef.current?.focus()
      return
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      errorRef.current?.focus()
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email,
          password,
          confirmPassword,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || "Signup failed")
      }
      setSuccessPopup(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      errorRef.current?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleSignup = async (e) => {
    if (e) e.preventDefault()
    await handleRegisterClick()
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-2 py-8 bg-white text-black dark:bg-black dark:text-white transition-colors duration-150">
      {/* Popup for registration success */}
      {successPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 dark:bg-white/20">
          <div className="bg-white text-black dark:bg-neutral-900 dark:text-white rounded-xl shadow-lg max-w-xs w-full p-6 text-center transition-colors">
            <div className="mb-3 text-green-600 dark:text-green-400">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <circle cx="12" cy="12" r="10" strokeWidth="2.5" className="text-green-200 dark:text-green-800" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M7 13l3 3 5-5" />
              </svg>
            </div>
            <div className="text-xl font-semibold mb-2 text-black dark:text-white">
              Registration successful
            </div>
            <div className="mb-5 text-gray-700 dark:text-gray-200">
              Please go to <span className="font-medium">/login</span> to log in to your account.
            </div>
            <Link href="/login">
              <Button className="w-full bg-[rgb(var(--color-primary))] hover:bg-[rgb(var(--color-primary-dark))] text-white">
                Go to Login
              </Button>
            </Link>
          </div>
        </div>
      )}

      <Card className="w-full max-w-[100vw] sm:max-w-120 md:max-w-md border-[rgb(var(--color-border))] bg-white dark:bg-neutral-900 text-black dark:text-white shadow-lg rounded-2xl transition-all">
        <CardHeader className="text-center pt-8 pb-2 px-2 md:px-8">
          <CardTitle className="text-3xl font-bold tracking-tight text-black dark:text-white">
            Create your account
          </CardTitle>
          <CardDescription className="mt-1 text-base text-gray-500 dark:text-gray-300">
            Join Expense Tracker today and take control of your finances.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-2 md:px-8 pb-8">
          <form
            onSubmit={handleSignup}
            className="space-y-5"
            autoComplete="off"
            noValidate
          >
            {error && (
              <div
                ref={errorRef}
                tabIndex={-1}
                className="p-3 bg-red-50 border border-red-400 rounded-lg text-sm text-red-600 font-medium focus:outline-none focus:ring-2 focus:ring-red-400 dark:bg-red-900/30 dark:text-red-400 dark:border-red-400"
                aria-live="assertive"
              >
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label
                htmlFor="firstName"
                className="block text-sm font-semibold text-black dark:text-white"
              >
                First Name
              </label>
              <input
                id="firstName"
                type="text"
                name="firstName"
                autoComplete="firstName"
                placeholder="John"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                maxLength={50}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-neutral-800 text-black dark:text-white text-base focus:ring-2 focus:ring-[rgb(var(--color-primary))] focus:outline-none transition disabled:opacity-50"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="lastName"
                className="block text-sm font-semibold text-black dark:text-white"
              >
                Last Name
              </label>
              <input
                id="lastName"
                type="text"
                name="lastName"
                autoComplete="lastName"
                placeholder="Doe"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                maxLength={50}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-neutral-800 text-black dark:text-white text-base focus:ring-2 focus:ring-[rgb(var(--color-primary))] focus:outline-none transition disabled:opacity-50"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-black dark:text-white"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value.trim())}
                required
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-neutral-800 text-black dark:text-white text-base focus:ring-2 focus:ring-[rgb(var(--color-primary))] focus:outline-none transition disabled:opacity-50"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-black dark:text-white"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                name="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-neutral-800 text-black dark:text-white text-base focus:ring-2 focus:ring-[rgb(var(--color-primary))] focus:outline-none transition disabled:opacity-50"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="confirm"
                className="block text-sm font-semibold text-black dark:text-white"
              >
                Confirm Password
              </label>
              <input
                id="confirm"
                type="password"
                name="confirm"
                autoComplete="new-password"
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-neutral-800 text-black dark:text-white text-base focus:ring-2 focus:ring-[rgb(var(--color-primary))] focus:outline-none transition disabled:opacity-50"
              />
            </div>

            {/* Register Buttons */}
            <div className="flex flex-col gap-3 mt-6">

              {/* The new explicit Sign Up button required by instructions */}
              <Button
                type="button"
                disabled={loading}
                onClick={handleRegisterClick}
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
                    Signing up...
                  </span>
                ) : (
                  "Sign Up"
                )}
              </Button>

              {/* Retain original Register with Email for backward compatibility but can be removed */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-[rgb(var(--color-primary))] hover:bg-[rgb(var(--color-primary-dark))] text-white font-semibold py-3 rounded-lg transition focus:ring-2 focus:ring-[rgb(var(--color-primary))] focus:outline-none text-base"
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
                    Creating account...
                  </span>
                ) : (
                  "Register with Email"
                )}
              </Button>
              {/* Future social registration buttons, styled with shadcn/ui */}
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-100 bg-white dark:bg-neutral-800 hover:bg-gray-100 dark:hover:bg-neutral-700"
                onClick={() => {
                  window.alert("Google registration not implemented in demo.")
                }}
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 48 48"
                  fill="none"
                  aria-hidden="true"
                >
                  <g>
                    <path
                      d="M44.5,20H24v8.5h11.7C34.2,34.7,29.6,38,24,38c-7.2,0-13-5.8-13-13s5.8-13,13-13c3.1,0,5.9,1.1,8.1,2.9l6.4-6.4
                        C34.3,5.5,29.5,3.5,24,3.5C12.7,3.5,3.5,12.7,3.5,24S12.7,44.5,24,44.5S44.5,35.3,44.5,24C44.5,22.7,44.4,21.3,44.5,20z"
                      fill="#E0E0E0"
                    />
                    <path
                      d="M6.3,14.7l7,5.1C15.2,17.3,19.2,14.5,24,14.5c3.1,0,5.9,1.1,8.1,2.9l6.4-6.4C34.3,5.5,29.5,3.5,24,3.5
                        C15.2,3.5,7.7,9.9,6.3,14.7z"
                      fill="#FBC02D"
                    />
                    <path
                      d="M24,44.5c5.5,0,10.3-1.8,14.1-4.9l-6.6-5.4c-2.2,1.7-5.1,2.8-8.1,2.8c-5.5,0-10.1-3.5-11.8-8.4l-7,5.4
                        C7.7,38.1,15.2,44.5,24,44.5z"
                      fill="#388E3C"
                    />
                    <path
                      d="M44.5,24c0-1.2-0.1-2.4-0.3-3.5H24v8.5h11.7c-0.9,2.9-3,5.4-5.4,6.9l7,5.4C42.8,38.2,44.5,31.6,44.5,24z"
                      fill="#1976D2"
                    />
                    <path
                      d="M6.3,14.7l7,5.1C15.2,17.3,19.2,14.5,24,14.5c3.1,0,5.9,1.1,8.1,2.9l6.4-6.4C34.3,5.5,29.5,3.5,24,3.5
                        C15.2,3.5,7.7,9.9,6.3,14.7z"
                      fill="#FBC02D"
                    />
                  </g>
                </svg>
                Register with Google
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-100 bg-white dark:bg-neutral-800 hover:bg-gray-100 dark:hover:bg-neutral-700"
                onClick={() => {
                  window.alert("GitHub registration not implemented in demo.")
                }}
              >
                <svg
                  className="h-5 w-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.387.6.113.82-.258.82-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.389-1.333-1.757-1.333-1.757-1.089-.745.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.834 2.807 1.304 3.492.997.108-.776.418-1.304.76-1.604-2.665-.305-5.466-1.335-5.466-5.933 0-1.311.469-2.381 1.236-3.221-.123-.303-.535-1.527.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.289-1.553 3.295-1.23 3.295-1.23.654 1.649.242 2.873.12 3.176.77.84 1.235 1.91 1.235 3.221 0 4.609-2.804 5.625-5.475 5.921.43.37.812 1.104.812 2.225v3.293c0 .323.218.694.825.576C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
                  />
                </svg>
                Register with GitHub
              </Button>
            </div>
          </form>

          <div className="mt-8 text-center text-sm text-gray-600 dark:text-gray-300">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-[rgb(var(--color-primary))] font-semibold hover:underline transition"
            >
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
