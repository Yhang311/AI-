"use client";

import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

interface DashboardHeaderProps {
  onQuickAdd: () => void;
}

export default function DashboardHeader({ onQuickAdd }: DashboardHeaderProps) {
  const router = useRouter();
  const { user, logout } = useStore();

  const handleLogout = () => {
    logout();
    router.replace("/");
  };

  // Get username from email prefix
  const userName = user?.email?.split("@")[0] || "User";

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
      <div className="container mx-auto max-w-3xl px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <span className="text-xl">💰</span>
            <span className="font-bold text-foreground">AI Saver</span>
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-foreground">
                👋 {userName}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-muted hover:text-foreground transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
