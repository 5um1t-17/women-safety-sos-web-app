"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle, Camera } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SOSButtonProps {
  userId: number | undefined;
  location: { lat: number; lng: number } | null;
}

export default function SOSButton({ userId, location }: SOSButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [alertSent, setAlertSent] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [capturingPhotos, setCapturingPhotos] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressRef = useRef<NodeJS.Timeout | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const handleMouseDown = () => {
    setIsPressed(true);
    setProgress(0);

    // Progress animation
    let currentProgress = 0;
    progressRef.current = setInterval(() => {
      currentProgress += 2;
      setProgress(currentProgress);
    }, 40);

    // Trigger SOS after 2 seconds
    timerRef.current = setTimeout(() => {
      triggerSOS();
    }, 2000);
  };

  const handleMouseUp = () => {
    setIsPressed(false);
    setProgress(0);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    if (progressRef.current) {
      clearInterval(progressRef.current);
    }
  };

  const capturePhotos = async (): Promise<string[]> => {
    const photos: string[] = [];
    
    try {
      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' } 
      });
      streamRef.current = stream;

      // Create video element
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();
      videoRef.current = video;

      // Wait for video to be ready
      await new Promise((resolve) => {
        video.onloadedmetadata = resolve;
      });

      // Capture 5 photos with small delays
      for (let i = 0; i < 5; i++) {
        await new Promise(resolve => setTimeout(resolve, 300)); // 300ms delay between photos
        
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          ctx.drawImage(video, 0, 0);
          const photoData = canvas.toDataURL('image/jpeg', 0.8);
          photos.push(photoData);
        }
      }

      // Stop camera stream
      stream.getTracks().forEach(track => track.stop());
      
    } catch (error) {
      console.error('Error capturing photos:', error);
      toast.error('Camera access denied. Photos will not be included.');
    }

    return photos;
  };

  const triggerSOS = async () => {
    if (!userId || !location) {
      toast.error("Unable to send SOS. User ID or location not available.");
      return;
    }

    try {
      setCapturingPhotos(true);
      toast.info("Capturing photos...");
      
      // Capture photos
      const photos = await capturePhotos();
      
      setCapturingPhotos(false);
      toast.info("Sending alert with location and photos...");

      // Send SOS alert to backend
      const response = await fetch("/api/sos/alert", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          latitude: location.lat,
          longitude: location.lng,
          alertMessage: "Emergency SOS Alert - Immediate assistance needed!",
          photos: photos,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setAlertSent(true);
        setShowConfirmation(true);
        
        // Reset states
        setIsPressed(false);
        setProgress(0);
        if (progressRef.current) {
          clearInterval(progressRef.current);
        }
        
        toast.success(`SOS Alert sent with ${photos.length} photos!`);
      } else {
        throw new Error("Failed to send SOS alert");
      }
    } catch (error) {
      console.error("Error sending SOS:", error);
      toast.error("Failed to send SOS alert. Please try again or call emergency services directly.");
      setCapturingPhotos(false);
    }
  };

  return (
    <>
      <div className="relative inline-block">
        <motion.div
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchEnd={handleMouseUp}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative"
        >
          <Button
            className={`w-48 h-48 rounded-full text-2xl font-bold shadow-2xl transition-all duration-200 ${
              isPressed || capturingPhotos
                ? "bg-red-700 hover:bg-red-800"
                : "bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
            }`}
            disabled={capturingPhotos}
          >
            {capturingPhotos ? (
              <div className="flex flex-col items-center">
                <Camera className="w-12 h-12 mb-2 animate-pulse" />
                <span className="text-sm">Capturing...</span>
              </div>
            ) : isPressed ? (
              <div className="flex flex-col items-center">
                <AlertCircle className="w-12 h-12 mb-2 animate-pulse" />
                <span className="text-sm">Hold...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <AlertCircle className="w-12 h-12 mb-2" />
                <span>SOS</span>
              </div>
            )}
          </Button>

          {/* Progress Ring */}
          {isPressed && !capturingPhotos && (
            <svg
              className="absolute top-0 left-0 w-48 h-48 -rotate-90"
              viewBox="0 0 192 192"
            >
              <circle
                cx="96"
                cy="96"
                r="88"
                stroke="white"
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${(progress / 100) * 552.92} 552.92`}
                strokeLinecap="round"
                className="transition-all duration-100"
              />
            </svg>
          )}
        </motion.div>

        <p className="text-center mt-4 text-sm text-gray-600">
          {capturingPhotos 
            ? "Capturing photos..." 
            : isPressed 
            ? "Keep holding to activate..." 
            : "Press & hold for 2 seconds"}
        </p>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center text-green-600">
              <CheckCircle className="w-6 h-6 mr-2" />
              SOS Alert Sent Successfully!
            </DialogTitle>
            <DialogDescription className="space-y-4 pt-4">
              <p className="text-gray-700">
                Your emergency alert has been sent to all your registered emergency contacts with your current location and photos via SMS and email.
              </p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-2">
                <p className="text-sm font-semibold text-green-900">Alert Details:</p>
                <p className="text-sm text-gray-700">
                  📍 Location: {location?.lat.toFixed(4)}, {location?.lng.toFixed(4)}
                </p>
                <p className="text-sm text-gray-700">
                  🕐 Time: {new Date().toLocaleString()}
                </p>
                <p className="text-sm text-gray-700">
                  📸 Photos captured and sent
                </p>
                <p className="text-sm text-gray-700">
                  ✉️ Contacts notified: All emergency contacts
                </p>
              </div>
              <p className="text-sm text-gray-600">
                If you're in immediate danger, please call <strong>112</strong> or <strong>100</strong> for emergency services.
              </p>
            </DialogDescription>
          </DialogHeader>
          <Button
            onClick={() => setShowConfirmation(false)}
            className="w-full bg-green-600 hover:bg-green-700"
          >
            Okay
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}