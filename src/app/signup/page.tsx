"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Shield, Mail, Lock, User, Phone, ArrowRight, UserPlus, CheckCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

// Regular expressions for validation
const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
const phoneRegex = /^(\+91|91)?[6-9]\d{9}$/;
const nameRegex = /^[a-zA-Z\s]{2,50}$/;

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showVerificationMessage, setShowVerificationMessage] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    emergencyContacts: [
      { contactName: "", contactPhone: "", email: "", relationship: "" },
      { contactName: "", contactPhone: "", email: "", relationship: "" },
      { contactName: "", contactPhone: "", email: "", relationship: "" },
    ],
  });

  const [errors, setErrors] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const validateField = (name: string, value: string) => {
    let error = "";

    switch (name) {
      case "fullName":
        if (!nameRegex.test(value)) {
          error = "Name must be 2-50 characters and contain only letters";
        }
        break;
      case "email":
        if (!emailRegex.test(value)) {
          error = "Please enter a valid email address";
        }
        break;
      case "phone":
        if (!phoneRegex.test(value)) {
          error = "Please enter a valid Indian phone number (10 digits)";
        }
        break;
      case "password":
        if (!passwordRegex.test(value)) {
          error = "Password must be at least 8 characters with uppercase, lowercase, number and special character";
        }
        break;
      case "confirmPassword":
        if (value !== formData.password) {
          error = "Passwords do not match";
        }
        break;
    }

    setErrors(prev => ({ ...prev, [name]: error }));
    return error === "";
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field as keyof typeof errors]) {
      validateField(field, value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (step === 1) {
      // Validate all fields in step 1
      const isFullNameValid = validateField("fullName", formData.fullName);
      const isEmailValid = validateField("email", formData.email);
      const isPhoneValid = validateField("phone", formData.phone);
      const isPasswordValid = validateField("password", formData.password);
      const isConfirmPasswordValid = validateField("confirmPassword", formData.confirmPassword);

      if (!isFullNameValid || !isEmailValid || !isPhoneValid || !isPasswordValid || !isConfirmPasswordValid) {
        toast.error("Please fix all validation errors before continuing");
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        toast.error("Passwords don't match!");
        return;
      }
      
      setStep(2);
    } else {
      // Validate emergency contacts
      const validContacts = formData.emergencyContacts.filter(
        contact => contact.contactName.trim() !== "" && contact.contactPhone.trim() !== ""
      );

      if (validContacts.length < 2) {
        toast.error("Please add at least 2 emergency contacts");
        return;
      }

      // Validate email format and phone for contacts
      for (const contact of validContacts) {
        if (contact.email && !emailRegex.test(contact.email)) {
          toast.error(`Invalid email for ${contact.contactName}`);
          return;
        }
        if (!phoneRegex.test(contact.contactPhone)) {
          toast.error(`Invalid phone number for ${contact.contactName}`);
          return;
        }
      }

      // Check for duplicate emails and phones among emergency contacts
      const emails = validContacts.map(c => c.email.trim().toLowerCase()).filter(e => e);
      const phones = validContacts.map(c => c.contactPhone.trim().replace(/[\s\-]/g, ''));
      
      const duplicateEmails = emails.filter((email, index) => emails.indexOf(email) !== index);
      const duplicatePhones = phones.filter((phone, index) => phones.indexOf(phone) !== index);
      
      if (duplicateEmails.length > 0) {
        toast.error("Each emergency contact must have a unique email address");
        return;
      }
      
      if (duplicatePhones.length > 0) {
        toast.error("Each emergency contact must have a unique phone number");
        return;
      }

      // Submit form
      setIsLoading(true);
      
      try {
        const response = await fetch("/api/auth/signup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            password: formData.password,
            emergencyContacts: validContacts,
          }),
        });

        const data = await response.json();

        if (response.ok) {
          setShowVerificationMessage(true);
          toast.success("Account created! Please check your email to verify.");
        } else {
          toast.error(data.error || "Registration failed. Please try again.");
        }
      } catch (error) {
        console.error("Signup error:", error);
        toast.error("Network error. Please check your connection.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const updateEmergencyContact = (index: number, field: "contactName" | "contactPhone" | "email" | "relationship", value: string) => {
    const newContacts = [...formData.emergencyContacts];
    newContacts[index][field] = value;
    setFormData({ ...formData, emergencyContacts: newContacts });
  };

  if (showVerificationMessage) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <Link href="/" className="flex items-center justify-center space-x-2 mb-8">
            <Shield className="w-10 h-10 text-purple-600" />
            <span className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              SafeHer
            </span>
          </Link>

          <Card className="p-8 shadow-2xl border-2 border-purple-100 text-center">
            <CheckCircle className="w-20 h-20 text-green-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-3">Check Your Email!</h1>
            <p className="text-gray-600 mb-4">
              We've sent a verification link to <strong>{formData.email}</strong>
            </p>
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-purple-900">
                📧 Please check your inbox (and spam folder) for a verification email from SafeHer.
                Click the link in the email to verify your account and complete registration.
              </p>
              <p className="text-xs text-purple-700 mt-2">
                The verification link will expire in 24 hours.
              </p>
            </div>
            <Link href="/login">
              <Button className="w-full h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                Go to Login
              </Button>
            </Link>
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-2xl"
      >
        <Link href="/" className="flex items-center justify-center space-x-2 mb-8">
          <Shield className="w-10 h-10 text-purple-600" />
          <span className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            SafeHer
          </span>
        </Link>

        <Card className="p-8 shadow-2xl border-2 border-purple-100">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Your Account</h1>
            <p className="text-gray-600">
              {step === 1 ? "Let's get started with your basic information" : "Add emergency contacts for SMS and email alerts"}
            </p>
          </div>

          {/* Progress Indicator */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                1
              </div>
              <div className={`w-20 h-1 ${step >= 2 ? 'bg-purple-600' : 'bg-gray-200'}`} />
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                2
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {step === 1 ? (
              <>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="text-gray-700">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        id="fullName"
                        type="text"
                        placeholder="Your full name"
                        value={formData.fullName}
                        onChange={(e) => handleInputChange("fullName", e.target.value)}
                        onBlur={(e) => validateField("fullName", e.target.value)}
                        className={`pl-10 h-12 border-2 focus:border-purple-500 ${errors.fullName ? 'border-red-500' : ''}`}
                        required
                      />
                    </div>
                    {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-gray-700">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                        onBlur={(e) => validateField("phone", e.target.value)}
                        className={`pl-10 h-12 border-2 focus:border-purple-500 ${errors.phone ? 'border-red-500' : ''}`}
                        required
                      />
                    </div>
                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-gray-700">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      onBlur={(e) => validateField("email", e.target.value)}
                      className={`pl-10 h-12 border-2 focus:border-purple-500 ${errors.email ? 'border-red-500' : ''}`}
                      required
                    />
                  </div>
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-gray-700">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={(e) => handleInputChange("password", e.target.value)}
                        onBlur={(e) => validateField("password", e.target.value)}
                        className={`pl-10 h-12 border-2 focus:border-purple-500 ${errors.password ? 'border-red-500' : ''}`}
                        required
                        autoComplete="off"
                      />
                    </div>
                    {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-gray-700">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                        onBlur={(e) => validateField("confirmPassword", e.target.value)}
                        className={`pl-10 h-12 border-2 focus:border-purple-500 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                        required
                        autoComplete="off"
                      />
                    </div>
                    {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
                  </div>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                  <p className="text-xs text-purple-900">
                    <strong>Password requirements:</strong> At least 8 characters, one uppercase, one lowercase, one number, and one special character (@$!%*?&#)
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold"
                >
                  Continue to Emergency Contacts
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </>
            ) : (
              <>
                <div className="space-y-6">
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <p className="text-sm text-purple-900">
                      <strong>Important:</strong> Add at least 2 emergency contacts who will receive SMS and email alerts with photos when you trigger SOS.
                    </p>
                  </div>

                  {formData.emergencyContacts.map((contact, index) => (
                    <div key={index} className="p-4 border-2 border-gray-200 rounded-lg space-y-4">
                      <h3 className="font-semibold text-gray-900">Emergency Contact {index + 1}</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor={`contact-name-${index}`}>Name *</Label>
                          <Input
                            id={`contact-name-${index}`}
                            type="text"
                            placeholder="Contact name"
                            value={contact.contactName}
                            onChange={(e) => updateEmergencyContact(index, "contactName", e.target.value)}
                            className="h-10 border-2 focus:border-purple-500"
                            required={index < 2}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`contact-phone-${index}`}>Phone Number *</Label>
                          <Input
                            id={`contact-phone-${index}`}
                            type="tel"
                            placeholder="+91 98765 43210"
                            value={contact.contactPhone}
                            onChange={(e) => updateEmergencyContact(index, "contactPhone", e.target.value)}
                            className="h-10 border-2 focus:border-purple-500"
                            required={index < 2}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`contact-email-${index}`}>Email Address *</Label>
                        <Input
                          id={`contact-email-${index}`}
                          type="email"
                          placeholder="contact@example.com"
                          value={contact.email}
                          onChange={(e) => updateEmergencyContact(index, "email", e.target.value)}
                          className="h-10 border-2 focus:border-purple-500"
                          required={index < 2}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`contact-relationship-${index}`}>Relationship *</Label>
                        <Input
                          id={`contact-relationship-${index}`}
                          type="text"
                          placeholder="Mother, Friend, etc."
                          value={contact.relationship}
                          onChange={(e) => updateEmergencyContact(index, "relationship", e.target.value)}
                          className="h-10 border-2 focus:border-purple-500"
                          required={index < 2}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="flex-1 h-12 border-2 border-purple-600 text-purple-600"
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold"
                  >
                    {isLoading ? (
                      "Creating Account..."
                    ) : (
                      <>
                        <UserPlus className="mr-2 w-5 h-5" />
                        Create Account
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{" "}
              <Link href="/login" className="text-purple-600 hover:text-purple-700 font-semibold">
                Sign in
              </Link>
            </p>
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