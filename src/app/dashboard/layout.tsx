"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import DashboardHeader from "./dashboard-header";
import QuickAddModal from "./quick-add-modal";
import { useState } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, user } = useStore();
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader onQuickAdd={() => setShowQuickAdd(true)} />
      <main className="container mx-auto max-w-3xl px-4 py-6">
        {children}
      </main>

      {/* 快速记账按钮 - 移动端固定在底部 */}
      <button
        onClick={() => setShowQuickAdd(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-primary to-primary-dark text-white rounded-full shadow-lg flex items-center justify-center text-2xl hover:scale-105 transition-transform md:hidden"
      >
        ⚡
      </button>

      {/* 桌面端快速记账按钮 */}
      <button
        onClick={() => setShowQuickAdd(true)}
        className="hidden md:flex fixed bottom-6 right-6 items-center gap-2 px-5 py-3 bg-gradient-to-r from-primary to-primary-dark text-white font-medium rounded-full shadow-lg hover:opacity-90 transition-opacity"
      >
        <span className="text-lg">⚡</span>
        <span>快速记账</span>
      </button>

      {/* 快速记账弹窗 */}
      {showQuickAdd && (
        <QuickAddModal onClose={() => setShowQuickAdd(false)} />
      )}
    </div>
  );
}
