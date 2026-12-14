"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle } from "lucide-react";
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

interface EmailNotificationSummary {
  configured: boolean;
  totalContacts: number;
  accepted: number;
  failed: number;
  skipped: number;
  photoCount?: number;
}

const SOS_PHOTO_COUNT = 10;
const SOS_PHOTO_INTERVAL_MS = 80;

async function captureSosPhotos(): Promise<File[]> {
  if (!navigator.mediaDevices?.getUserMedia) return [];

  let stream: MediaStream | null = null;
  const photos: File[] = [];
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
    });

    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.srcObject = stream;
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error("Camera could not be started"));
    });
    await video.play();

    const scale = Math.min(1, 1024 / video.videoWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const captureStartedAt = performance.now();
    const photoPromises: Promise<File | null>[] = [];

    for (let index = 0; index < SOS_PHOTO_COUNT; index += 1) {
      const shotCanvas = document.createElement("canvas");
      shotCanvas.width = canvas.width;
      shotCanvas.height = canvas.height;
      const context = shotCanvas.getContext("2d");
      if (!context) continue;
      context.drawImage(video, 0, 0, shotCanvas.width, shotCanvas.height);
      const sequence = String(index + 1).padStart(2, "0");
      photoPromises.push(new Promise<File | null>((resolve) => {
        shotCanvas.toBlob((photo) => {
          resolve(photo ? new File([photo], `safeher-sos-${Date.now()}-${sequence}.jpg`, {
            type: "image/jpeg",
          }) : null);
        }, "image/jpeg", 0.62);
      }));
      if (index < SOS_PHOTO_COUNT - 1) {
        const nextCaptureAt = captureStartedAt + (index + 1) * SOS_PHOTO_INTERVAL_MS;
        const waitMs = Math.max(0, nextCaptureAt - performance.now());
        await new Promise((resolve) => setTimeout(resolve, waitMs));
      }
    }
    photos.push(...(await Promise.all(photoPromises)).filter((photo): photo is File => photo !== null));
    return photos;
  } catch (error) {
    console.warn("SOS camera photo could not be captured:", error);
    return photos;
  } finally {
    stream?.getTracks().forEach((track) => track.stop());
  }
}

export default function SOSButton({ userId, location }: SOSButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [emailSummary, setEmailSummary] = useState<EmailNotificationSummary | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressRef = useRef<NodeJS.Timeout | null>(null);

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

  const triggerSOS = async () => {
    if (!userId || !location) {
      toast.error("Unable to send SOS. User ID or location not available.");
      return;
    }

    try {
      // Capture a short 10-photo burst after the user explicitly holds SOS.
      const photos = await captureSosPhotos();
      const formData = new FormData();
      formData.append("alert", new Blob([JSON.stringify({
        userId,
        latitude: location.lat,
        longitude: location.lng,
        alertMessage: "Emergency SOS Alert - Immediate assistance needed!",
      })], { type: "application/json" }));
      photos.forEach((photo) => formData.append("images", photo, photo.name));

      const response = await fetch("/api/sos/alert", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (response.ok) {
        setEmailSummary(data.emailNotifications ?? null);
        setShowConfirmation(true);
        
        // Reset states
        setIsPressed(false);
        setProgress(0);
        if (progressRef.current) {
          clearInterval(progressRef.current);
        }
        
        if (data.emailNotifications?.accepted > 0) {
          toast.success(`SOS saved. The email provider accepted the alert for ${data.emailNotifications.accepted} contact(s).`);
        } else if (data.emailNotifications?.configured === false) {
          toast.message("SOS saved, but email alerts are not configured yet.");
        } else if (data.emailNotifications?.failed > 0) {
          toast.error("SOS saved, but email delivery failed. Check your email settings.");
        } else {
          toast.success("SOS alert and location saved.");
        }
        if (photos.length === 0) toast.message("No camera photo was captured; the SOS alert was still sent.");
      } else {
        throw new Error("Failed to send SOS alert");
      }
    } catch (error) {
      console.error("Error sending SOS:", error);
      toast.error("Failed to send SOS alert. Please try again or call emergency services directly.");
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
              isPressed
                ? "bg-red-700 hover:bg-red-800"
                : "bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
            }`}
          >
            {isPressed ? (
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
          {isPressed && (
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
          {isPressed 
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
              SOS Alert Recorded
            </DialogTitle>
            <DialogDescription className="space-y-4 pt-4">
              <p className="text-gray-700">
                Your SOS alert and location have been saved.
                {emailSummary?.accepted
                  ? ` The email provider accepted the alert for ${emailSummary.accepted} of ${emailSummary.totalContacts} emergency contact(s). Check the recipient's spam folder or the provider's logs for delivery status.`
                  : emailSummary?.configured === false
                    ? " Email notifications are not configured, so no email was sent."
                    : emailSummary?.failed
                      ? ` Email provider rejected the alert for ${emailSummary.failed} contact(s). Check the backend logs and provider settings.`
                  : " No emergency contact emails were available to notify."}
                {emailSummary?.photoCount
                  ? ` ${emailSummary.photoCount} camera photo(s) were captured for this alert.`
                  : " No photo was attached to this alert."}
              </p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-2">
                <p className="text-sm font-semibold text-green-900">Alert details:</p>
                <p className="text-sm text-gray-700">
                  📍 Location: {location?.lat.toFixed(4)}, {location?.lng.toFixed(4)}
                </p>
                <p className="text-sm text-gray-700">
                  🕐 Time: {new Date().toLocaleString()}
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
