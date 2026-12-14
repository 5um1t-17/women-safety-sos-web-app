"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "@/components/ThemeToggle";
import SafeHerBrandLink from "@/components/SafeHerBrandLink";
import { clearAuthSession } from "@/lib/auth-session";
import { useAuthSession } from "@/hooks/useAuthSession";
import { toast } from "sonner";

export default function Navigation() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { user, isReady } = useAuthSession();

  const handleLogout = () => {
    clearAuthSession();
    setIsOpen(false);
    toast.success("Logged out successfully");
    router.replace("/");
  };

  const homeHref = user ? "/dashboard" : "/";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/85 backdrop-blur-lg border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <SafeHerBrandLink />

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href={homeHref} className="text-gray-700 hover:text-purple-600 transition-colors">
              Home
            </Link>
            <Link href="/resources" className="text-gray-700 hover:text-purple-600 transition-colors">
              Safety Resources
            </Link>
            <Link href="/about" className="text-gray-700 hover:text-purple-600 transition-colors">
              About
            </Link>
            {user ? (
              <>
                <Link href="/settings/profile">
                  <Button variant="outline" className="border-purple-600 text-purple-600 hover:bg-purple-50">
                    Profile
                  </Button>
                </Link>
                <Button variant="outline" onClick={handleLogout} className="border-border text-foreground">
                  Logout
                </Button>
              </>
            ) : isReady ? (
              <>
                <Link href="/login">
                  <Button variant="outline" className="border-purple-600 text-purple-600 hover:bg-purple-50">
                    Login
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                    Sign Up
                  </Button>
                </Link>
              </>
            ) : null}
            <ThemeToggle />
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-muted text-foreground"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <div className="md:hidden absolute right-16 top-3">
        <ThemeToggle />
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-card border-t border-border"
          >
            <div className="px-4 py-4 space-y-3">
              <Link href={homeHref} onClick={() => setIsOpen(false)} className="block py-2 text-gray-700 hover:text-purple-600">
                Home
              </Link>
              <Link href="/resources" onClick={() => setIsOpen(false)} className="block py-2 text-gray-700 hover:text-purple-600">
                Safety Resources
              </Link>
              <Link href="/about" onClick={() => setIsOpen(false)} className="block py-2 text-gray-700 hover:text-purple-600">
                About
              </Link>
              {user ? (
                <>
                  <Link href="/settings/profile" onClick={() => setIsOpen(false)} className="block">
                    <Button variant="outline" className="w-full border-purple-600 text-purple-600">
                      Profile
                    </Button>
                  </Link>
                  <Button onClick={handleLogout} variant="outline" className="w-full border-border text-foreground">
                    Logout
                  </Button>
                </>
              ) : isReady ? (
                <>
                  <Link href="/login" onClick={() => setIsOpen(false)} className="block">
                    <Button variant="outline" className="w-full border-purple-600 text-purple-600">
                      Login
                    </Button>
                  </Link>
                  <Link href="/signup" onClick={() => setIsOpen(false)} className="block">
                    <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600">
                      Sign Up
                    </Button>
                  </Link>
                </>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
