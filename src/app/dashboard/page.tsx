"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertCircle, MapPin, Phone, Shield, Clock, CheckCircle, LogOut, Camera, MapPinned, UserRound, BookOpen } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import SOSButton from "@/components/SOSButton";
import MapComponent from "@/components/MapComponent";
import EmergencyContacts from "@/components/EmergencyContacts";
import RecentAlerts from "@/components/RecentAlerts";
import ThemeToggle from "@/components/ThemeToggle";
import SafeHerBrandLink from "@/components/SafeHerBrandLink";
import { clearAuthSession, getAuthSessionUser } from "@/lib/auth-session";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [permissionsGranted, setPermissionsGranted] = useState({
    location: false,
    camera: false,
  });

  useEffect(() => {
    // Get user from localStorage
    const parsedUser = getAuthSessionUser();

    if (!parsedUser) {
      toast.error("Please login to access the dashboard");
      router.push("/login");
      return;
    }

    setUser(parsedUser);
    setIsLoading(false);

    // Request permissions after user is authenticated.
    requestPermissions();
  }, [router]);

  const requestPermissions = async () => {
    // Request Location Permission
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setPermissionsGranted(prev => ({ ...prev, location: true }));
          toast.success("Location access granted", { 
            icon: <MapPinned className="w-4 h-4" />,
            duration: 2000 
          });
        },
        (error) => {
          console.error("Location error:", error);
          setLocationError("Location access denied. Please enable location in your browser settings for emergency features.");
          // Default to Delhi coordinates
          setLocation({ lat: 28.6139, lng: 77.209 });
          toast.error("Location access denied. SOS features require location access.", {
            duration: 4000
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    } else {
      setLocationError("Geolocation is not supported by your browser.");
      setLocation({ lat: 28.6139, lng: 77.209 });
      toast.error("Geolocation not supported by your browser.");
    }

    // Request Camera Permission
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' } 
      });
      
      // Permission granted - stop the stream immediately
      stream.getTracks().forEach(track => track.stop());
      setPermissionsGranted(prev => ({ ...prev, camera: true }));
      toast.success("Camera access granted", { 
        icon: <Camera className="w-4 h-4" />,
        duration: 2000 
      });
    } catch (error) {
      console.error("Camera error:", error);
      toast.error("Camera access denied. SOS alerts will be sent without photos.", {
        duration: 4000
      });
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    toast.success("Logged out successfully");
    router.push("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      {/* Header */}
      <header className="border-b border-border bg-card/85 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-8 lg:py-4">
          <div className="flex min-w-0 items-center justify-between gap-4">
            <SafeHerBrandLink className="shrink-0 flex items-center space-x-2" />
            <div className="min-w-0 max-w-[58vw] text-right lg:hidden">
              <p className="truncate text-sm font-semibold text-foreground">{user?.fullName || "Loading..."}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.email || ""}</p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 sm:justify-end sm:gap-3">
            <div className="hidden min-w-0 text-right lg:block lg:max-w-44">
              <p className="truncate text-sm font-semibold text-foreground">{user?.fullName || "Loading..."}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.email || ""}</p>
            </div>
            <ThemeToggle className="shrink-0" />
            <Link href="/settings/profile" aria-label="Profile settings" className="shrink-0">
              <Button variant="outline" className="h-9 px-2.5 text-foreground lg:px-3">
                <UserRound className="size-4" />
                <span className="hidden lg:inline">Profile</span>
              </Button>
            </Link>
            <Link href="/resources" aria-label="Safety resources" className="shrink-0">
              <Button variant="outline" className="h-9 border-primary/50 px-2.5 text-primary lg:px-3">
                <BookOpen className="size-4 lg:hidden" />
                <span className="lg:hidden">Help</span>
                <span className="hidden lg:inline">Safety Resources</span>
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={handleLogout}
              aria-label="Log out"
              className="h-9 shrink-0 border-red-500/50 px-2.5 text-red-600 hover:bg-red-50 lg:px-3"
            >
              <LogOut className="size-4" />
              <span className="hidden lg:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.fullName?.split(" ")[0] || ""}! 👋
          </h1>
          <p className="text-gray-600">Your safety dashboard is ready to protect you 24/7</p>
        </motion.div>

        {/* Permissions Status Banner */}
        {(!permissionsGranted.location || !permissionsGranted.camera) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Card className="p-4 bg-amber-50 border-amber-200">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-amber-900 mb-2">Permission Status</p>
                  <div className="space-y-1">
                    <div className="flex items-center text-xs">
                      <MapPinned className="w-4 h-4 mr-2" />
                      <span className={permissionsGranted.location ? "text-green-700" : "text-amber-800"}>
                        Location: {permissionsGranted.location ? "✓ Granted" : "⚠ Required for SOS alerts"}
                      </span>
                    </div>
                    <div className="flex items-center text-xs">
                      <Camera className="w-4 h-4 mr-2" />
                      <span className={permissionsGranted.camera ? "text-green-700" : "text-amber-800"}>
                        Camera: {permissionsGranted.camera ? "✓ Granted (10 photos captured only when SOS is triggered)" : "⚠ Needed to attach photos to SOS emails"}
                      </span>
                    </div>
                  </div>
                  {(!permissionsGranted.location || !permissionsGranted.camera) && (
                    <Button 
                      onClick={requestPermissions}
                      size="sm"
                      className="mt-3 bg-amber-600 hover:bg-amber-700 text-white"
                    >
                      Grant Permissions
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Location Error Alert */}
        {locationError && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Card className="p-4 bg-red-50 border-red-200">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-900">Location Access Required</p>
                  <p className="text-xs text-red-800">{locationError}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Main Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - SOS & Map */}
          <div className="lg:col-span-2 space-y-6">
            {/* SOS Button Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="p-8 bg-gradient-to-br from-red-50 to-pink-50 border-2 border-red-200">
                <div className="text-center space-y-4">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-2">
                    <AlertCircle className="w-8 h-8 text-red-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Emergency SOS</h2>
                  <p className="text-gray-600 max-w-md mx-auto">
                    Press and hold the button below to send an emergency alert with your location to all emergency contacts
                  </p>
                  <SOSButton userId={user?.id} location={location} />
                </div>
              </Card>
            </motion.div>

            {/* Map Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center">
                    <MapPin className="w-5 h-5 mr-2 text-purple-600" />
                    Your Location
                  </h2>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-sm text-gray-600">Live</span>
                  </div>
                </div>
                {location ? (
                  <MapComponent location={location} />
                ) : (
                  <div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
                    <p className="text-gray-500">Loading map...</p>
                  </div>
                )}
                <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    <strong>Coordinates:</strong> {location?.lat.toFixed(4)}, {location?.lng.toFixed(4)}
                  </p>
                </div>
              </Card>
            </motion.div>

            {/* Recent Alerts */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <RecentAlerts userId={user?.id} />
            </motion.div>
          </div>

          {/* Right Column - Emergency Contacts & Quick Actions */}
          <div className="space-y-6">
            {/* Emergency Contacts */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <EmergencyContacts userId={user?.id} />
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <Shield className="w-5 h-5 mr-2 text-purple-600" />
                  Quick Actions
                </h2>
                <div className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => window.open("tel:100", "_self")}
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    Call Police (100)
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => window.open("tel:1091", "_self")}
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    Women Helpline (1091)
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => window.open("tel:112", "_self")}
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    Emergency (112)
                  </Button>
                  <Link href="/resources" className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <Shield className="w-4 h-4 mr-2" />
                      View All Resources
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>

            {/* Safety Tips */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="p-6 bg-gradient-to-br from-purple-50 to-pink-50">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Safety Tip of the Day</h2>
                <p className="text-gray-700 text-sm leading-relaxed">
                  Always share your live location with trusted contacts when traveling alone, especially during late hours. Keep your phone charged and emergency numbers saved.
                </p>
              </Card>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
