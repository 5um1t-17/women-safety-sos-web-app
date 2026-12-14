"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, LockKeyhole, Mail, Phone, Shield, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ThemeToggle from "@/components/ThemeToggle";
import { clearAuthSession, getAuthSessionUser, saveAuthSessionUser } from "@/lib/auth-session";

interface ProfileForm {
  fullName: string;
  email: string;
  phone: string;
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export default function ProfileSettingsPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<number | null>(null);
  const [createdAt, setCreatedAt] = useState<string | null>(null);
  const [form, setForm] = useState<ProfileForm>({
    fullName: "", email: "", phone: "", currentPassword: "", newPassword: "", confirmNewPassword: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const user = getAuthSessionUser();
    if (!user) {
      router.replace("/login");
      return;
    }

    const profileId = Number(user.id);
    if (!Number.isSafeInteger(profileId) || profileId <= 0) {
      clearAuthSession();
      router.replace("/login");
      return;
    }

    setUserId(profileId);
    fetch(`/api/user/profile?id=${encodeURIComponent(profileId)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load your profile");
        const profile = data.user;
        setForm((current) => ({
          ...current,
          fullName: profile.fullName || "",
          email: profile.email || "",
          phone: profile.phone || "",
        }));
        setCreatedAt(profile.createdAt || null);
        saveAuthSessionUser(profile);
      })
      .catch((error: Error) => {
        setLoadError(error.message);
        toast.error(error.message);
        if (error.message.includes("not found")) {
          clearAuthSession();
          router.replace("/login");
        }
      })
      .finally(() => setIsLoading(false));
  }, [router]);

  const updateField = (field: keyof ProfileForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!userId) return;
    if (form.newPassword && form.newPassword !== form.confirmNewPassword) {
      toast.error("The new passwords do not match");
      return;
    }
    setIsSaving(true);
    try {
      const response = await fetch(`/api/user/profile?id=${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save your profile");
      saveAuthSessionUser(data.user);
      setForm((current) => ({ ...current, currentPassword: "", newPassword: "", confirmNewPassword: "" }));
      toast.success("Profile settings saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save your profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex items-center justify-between">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Back to dashboard
          </Link>
          <ThemeToggle />
        </header>

        <div className="mb-7 flex items-start gap-4">
          <div className="rounded-2xl border border-primary/20 bg-primary/10 p-3 text-primary">
            <Shield className="size-7" />
          </div>
          <div>
            <p className="text-sm font-medium text-primary">Account</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">Profile settings</h1>
            <p className="mt-2 text-muted-foreground">Keep your contact details current so your safety contacts can reach you.</p>
          </div>
        </div>

        <Card className="border-border bg-card p-5 shadow-sm sm:p-8">
          {isLoading ? (
            <div className="space-y-4" aria-label="Loading profile">
              <div className="h-5 w-40 animate-pulse rounded bg-muted" />
              <div className="h-11 animate-pulse rounded bg-muted" />
              <div className="h-11 animate-pulse rounded bg-muted" />
              <div className="h-11 animate-pulse rounded bg-muted" />
            </div>
          ) : loadError ? (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-foreground">
              <p>{loadError}</p>
              <Button type="button" variant="outline" className="mt-4" onClick={() => window.location.reload()}>
                Try again
              </Button>
            </div>
          ) : (
            <form onSubmit={saveProfile} className="space-y-6">
              <section className="space-y-5">
                <div>
                  <h2 className="text-lg font-semibold">Personal information</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Your phone number is included in emergency alerts.</p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="fullName">Full name</Label>
                    <div className="relative">
                      <UserRound className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                      <Input id="fullName" value={form.fullName} onChange={(event) => updateField("fullName", event.target.value)} className="pl-10" maxLength={160} required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email address</Label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                      <Input id="email" type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} className="pl-10" maxLength={320} required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone number</Label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                      <Input id="phone" type="tel" value={form.phone} onChange={(event) => updateField("phone", event.target.value)} className="pl-10" maxLength={40} required />
                    </div>
                  </div>
                </div>
              </section>

              <div className="border-t border-border" />

              <section className="space-y-5">
                <div>
                  <h2 className="text-lg font-semibold">Confirm changes</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Enter your current password to save profile changes. To change your password, fill in both new password fields.</p>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Current password</Label>
                    <div className="relative">
                      <LockKeyhole className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                      <Input id="currentPassword" type="password" autoComplete="current-password" value={form.currentPassword} onChange={(event) => updateField("currentPassword", event.target.value)} className="pl-10" required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New password <span className="font-normal text-muted-foreground">(optional)</span></Label>
                    <div className="relative">
                      <LockKeyhole className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                      <Input id="newPassword" type="password" autoComplete="new-password" minLength={8} value={form.newPassword} onChange={(event) => updateField("newPassword", event.target.value)} className="pl-10" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmNewPassword">Confirm new password</Label>
                    <div className="relative">
                      <LockKeyhole className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                      <Input id="confirmNewPassword" type="password" autoComplete="new-password" minLength={8} value={form.confirmNewPassword} onChange={(event) => updateField("confirmNewPassword", event.target.value)} className="pl-10" />
                    </div>
                  </div>
                </div>
              </section>

              <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted-foreground">
                  {createdAt ? `Member since ${new Date(createdAt).toLocaleDateString()}` : "Your profile is stored securely in your account database."}
                </p>
                <Button type="submit" disabled={isSaving || !form.currentPassword} className="gap-2">
                  <Check className="size-4" /> {isSaving ? "Saving…" : "Save changes"}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </main>
  );
}
