"use client";

import Link from "next/link";
import { Shield } from "lucide-react";
import { useAuthSession } from "@/hooks/useAuthSession";

interface SafeHerBrandLinkProps {
  className?: string;
  iconClassName?: string;
  labelClassName?: string;
}

export default function SafeHerBrandLink({
  className = "flex items-center space-x-2",
  iconClassName = "w-8 h-8 text-purple-600",
  labelClassName = "text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent",
}: SafeHerBrandLinkProps) {
  const { user } = useAuthSession();

  return (
    <Link
      href={user ? "/dashboard" : "/"}
      className={className}
      aria-label={user ? "SafeHer dashboard" : "SafeHer home"}
    >
      <Shield className={iconClassName} />
      <span className={labelClassName}>SafeHer</span>
    </Link>
  );
}
