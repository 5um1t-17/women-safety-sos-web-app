"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Shield, CheckCircle, XCircle, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("No verification token provided");
      return;
    }

    verifyEmail(token);
  }, [token]);

  const verifyEmail = async (verificationToken: string) => {
    try {
      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ verificationToken }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus("success");
        setMessage("Your email has been verified successfully!");
        toast.success("Email verified! You can now login.");
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      } else {
        setStatus("error");
        if (data.code === "EXPIRED_TOKEN") {
          setMessage("This verification link has expired. Please request a new one.");
        } else if (data.code === "INVALID_TOKEN") {
          setMessage("Invalid verification link. Please check your email or request a new one.");
        } else {
          setMessage(data.error || "Verification failed");
        }
      }
    } catch (error) {
      console.error("Verification error:", error);
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  const handleResendVerification = async () => {
    if (!email || !email.trim()) {
      toast.error("Please enter your email address");
      return;
    }

    setIsResending(true);
    try {
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Verification email sent! Please check your inbox.");
        setEmail("");
      } else {
        if (data.code === "EMAIL_ALREADY_VERIFIED") {
          toast.error("This email is already verified. Please login.");
          setTimeout(() => router.push("/login"), 2000);
        } else {
          toast.error(data.error || "Failed to send verification email");
        }
      }
    } catch (error) {
      console.error("Resend error:", error);
      toast.error("Network error. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <Link href="/" className="flex items-center justify-center space-x-2 mb-8">
          <Shield className="w-10 h-10 text-purple-600" />
          <span className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            SafeHer
          </span>
        </Link>

        <Card className="p-8 shadow-2xl border-2 border-purple-100">
          <div className="text-center">
            {status === "loading" && (
              <>
                <Loader2 className="w-16 h-16 text-purple-600 animate-spin mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Verifying Your Email</h1>
                <p className="text-gray-600">Please wait while we verify your email address...</p>
              </>
            )}

            {status === "success" && (
              <>
                <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Email Verified!</h1>
                <p className="text-gray-600 mb-6">{message}</p>
                <p className="text-sm text-gray-500">Redirecting to login page...</p>
              </>
            )}

            {status === "error" && (
              <>
                <XCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Verification Failed</h1>
                <p className="text-gray-600 mb-6">{message}</p>

                {/* Resend verification section */}
                <div className="mt-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex items-center justify-center mb-3">
                    <Mail className="w-5 h-5 text-purple-600 mr-2" />
                    <p className="text-sm font-semibold text-purple-900">Need a new verification link?</p>
                  </div>
                  <div className="space-y-3">
                    <input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2 border-2 border-purple-300 rounded-lg focus:border-purple-500 focus:outline-none"
                    />
                    <Button
                      onClick={handleResendVerification}
                      disabled={isResending}
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    >
                      {isResending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        "Resend Verification Email"
                      )}
                    </Button>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <Link href="/login">
                    <Button variant="outline" className="w-full border-2 border-purple-600 text-purple-600 hover:bg-purple-50">
                      Go to Login
                    </Button>
                  </Link>
                  <Link href="/signup">
                    <Button variant="ghost" className="w-full text-gray-600 hover:text-purple-600">
                      Create New Account
                    </Button>
                  </Link>
                </div>
              </>
            )}
          </div>
        </Card>

        <div className="mt-6 text-center">
          <Link href="/" className="text-gray-600 hover:text-purple-600 transition-colors">
            ← Back to Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
