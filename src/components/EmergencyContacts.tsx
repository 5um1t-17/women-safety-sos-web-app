"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Phone, Plus, Trash2, Mail } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

interface Contact {
  id: number;
  contactName: string;
  contactPhone: string;
  email: string;
  relationship: string;
}

interface EmergencyContactsProps {
  userId: number | undefined;
}

// Regex patterns
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^(\+91[\-\s]?)?[6-9]\d{9}$/;

export default function EmergencyContacts({ userId }: EmergencyContactsProps) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [contactToDelete, setContactToDelete] = useState<number | null>(null);
  const [newContact, setNewContact] = useState({
    contactName: "",
    contactPhone: "",
    email: "",
    relationship: "",
  });
  const [errors, setErrors] = useState({
    contactPhone: "",
    email: "",
    general: "",
  });

  useEffect(() => {
    if (userId) {
      fetchContacts();
    }
  }, [userId]);

  const fetchContacts = async () => {
    try {
      const response = await fetch(`/api/emergency-contacts?userId=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setContacts(data.contacts);
      }
    } catch (error) {
      console.error("Error fetching contacts:", error);
      toast.error("Failed to load emergency contacts");
    } finally {
      setLoading(false);
    }
  };

  const validateField = (field: string, value: string) => {
    let error = "";
    
    if (field === "email" && !emailRegex.test(value)) {
      error = "Please enter a valid email address";
    } else if (field === "contactPhone" && !phoneRegex.test(value)) {
      error = "Please enter a valid Indian phone number (10 digits starting with 6-9)";
    }
    
    setErrors(prev => ({ ...prev, [field]: error }));
    return error === "";
  };

  const checkForDuplicates = () => {
    const normalizedEmail = newContact.email.trim().toLowerCase();
    const normalizedPhone = newContact.contactPhone.trim().replace(/[\s\-]/g, '');
    
    const duplicateEmail = contacts.find(c => 
      c.email.toLowerCase() === normalizedEmail
    );
    const duplicatePhone = contacts.find(c => 
      c.contactPhone.replace(/[\s\-]/g, '') === normalizedPhone
    );
    
    const newErrors = { ...errors };
    
    if (duplicateEmail && duplicatePhone) {
      newErrors.email = "This email already exists in your emergency contacts";
      newErrors.contactPhone = "This phone number already exists in your emergency contacts";
      newErrors.general = "Both email and phone number already exist";
    } else if (duplicateEmail) {
      newErrors.email = "This email already exists in your emergency contacts";
      newErrors.general = "";
    } else if (duplicatePhone) {
      newErrors.contactPhone = "This phone number already exists in your emergency contacts";
      newErrors.general = "";
    } else {
      newErrors.email = "";
      newErrors.contactPhone = "";
      newErrors.general = "";
    }
    
    setErrors(newErrors);
    return !duplicateEmail && !duplicatePhone;
  };

  const handleInputChange = (field: string, value: string) => {
    setNewContact({ ...newContact, [field]: value });
    if (errors[field as keyof typeof errors]) {
      validateField(field, value);
    }
    // Clear general error when user starts typing
    if (errors.general) {
      setErrors(prev => ({ ...prev, general: "" }));
    }
  };

  const addContact = async () => {
    if (!userId) return;

    // Validate format first
    const isEmailValid = validateField("email", newContact.email);
    const isPhoneValid = validateField("contactPhone", newContact.contactPhone);

    if (!isEmailValid || !isPhoneValid) {
      toast.error("Please fix validation errors before submitting");
      return;
    }

    // Check for duplicates
    if (!checkForDuplicates()) {
      toast.error("This contact already exists in your emergency contacts");
      return;
    }

    try {
      // Ensure userId is a number
      const numericUserId = typeof userId === 'string' ? parseInt(userId, 10) : userId;
      
      const response = await fetch("/api/emergency-contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: numericUserId,
          ...newContact,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setNewContact({ contactName: "", contactPhone: "", email: "", relationship: "" });
        setErrors({ contactPhone: "", email: "", general: "" });
        setShowAddDialog(false);
        fetchContacts();
        toast.success("Emergency contact added successfully");
      } else {
        // Handle specific error codes from backend
        if (data.code === 'DUPLICATE_EMAIL') {
          setErrors(prev => ({ ...prev, email: data.error, general: "" }));
          toast.error(data.error);
        } else if (data.code === 'DUPLICATE_PHONE') {
          setErrors(prev => ({ ...prev, contactPhone: data.error, general: "" }));
          toast.error(data.error);
        } else if (data.code === 'DUPLICATE_EMAIL_AND_PHONE') {
          setErrors(prev => ({ 
            ...prev, 
            email: "This email already exists", 
            contactPhone: "This phone number already exists",
            general: data.error 
          }));
          toast.error(data.error);
        } else {
          toast.error(data.error || "Failed to add contact");
        }
      }
    } catch (error) {
      console.error("Error adding contact:", error);
      toast.error("Failed to add contact");
    }
  };

  const deleteContact = async (id: number) => {
    try {
      const response = await fetch(`/api/emergency-contacts?id=${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        fetchContacts();
        toast.success("Contact deleted successfully");
      } else {
        toast.error("Failed to delete contact");
      }
    } catch (error) {
      console.error("Error deleting contact:", error);
      toast.error("Failed to delete contact");
    } finally {
      setShowDeleteDialog(false);
      setContactToDelete(null);
    }
  };

  const callContact = (phone: string) => {
    window.open(`tel:${phone}`, "_self");
  };

  if (loading) {
    return (
      <Card className="p-6">
        <p className="text-gray-500">Loading contacts...</p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900 flex items-center">
          <Phone className="w-5 h-5 mr-2 text-purple-600" />
          Emergency Contacts
        </h2>
        <Dialog open={showAddDialog} onOpenChange={(open) => {
          setShowAddDialog(open);
          if (!open) {
            // Reset form and errors when dialog closes
            setNewContact({ contactName: "", contactPhone: "", email: "", relationship: "" });
            setErrors({ contactPhone: "", email: "", general: "" });
          }
        }}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
              <Plus className="w-4 h-4 mr-1" />
              Add
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Emergency Contact</DialogTitle>
              <DialogDescription>
                Add a trusted contact who will receive SOS alerts via SMS and email.
              </DialogDescription>
            </DialogHeader>
            {errors.general && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                {errors.general}
              </div>
            )}
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={newContact.contactName}
                  onChange={(e) => handleInputChange("contactName", e.target.value)}
                  placeholder="Contact name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={newContact.contactPhone}
                  onChange={(e) => handleInputChange("contactPhone", e.target.value)}
                  onBlur={(e) => validateField("contactPhone", e.target.value)}
                  placeholder="+91 98765 43210"
                  className={errors.contactPhone ? 'border-red-500' : ''}
                />
                {errors.contactPhone && <p className="text-red-500 text-xs mt-1">{errors.contactPhone}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={newContact.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  onBlur={(e) => validateField("email", e.target.value)}
                  placeholder="contact@example.com"
                  className={errors.email ? 'border-red-500' : ''}
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="relationship">Relationship</Label>
                <Input
                  id="relationship"
                  value={newContact.relationship}
                  onChange={(e) => handleInputChange("relationship", e.target.value)}
                  placeholder="Mother, Friend, etc."
                />
              </div>
              <Button
                onClick={addContact}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                Add Contact
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {contacts.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">
            No emergency contacts added yet
          </p>
        ) : (
          contacts.map((contact) => (
            <div
              key={contact.id}
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-purple-300 transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{contact.contactName}</h3>
                  <p className="text-sm text-gray-600 flex items-center mt-1">
                    <Phone className="w-3 h-3 mr-1" />
                    {contact.contactPhone}
                  </p>
                  <p className="text-sm text-gray-600 flex items-center mt-1">
                    <Mail className="w-3 h-3 mr-1" />
                    {contact.email}
                  </p>
                  <p className="text-xs text-purple-600 mt-1">{contact.relationship}</p>
                </div>
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-green-600 text-green-600 hover:bg-green-50"
                    onClick={() => callContact(contact.contactPhone)}
                  >
                    <Phone className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-red-600 text-red-600 hover:bg-red-50"
                    onClick={() => {
                      setContactToDelete(contact.id);
                      setShowDeleteDialog(true);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Emergency Contact?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this emergency contact? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteDialog(false);
                setContactToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => contactToDelete && deleteContact(contactToDelete)}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
