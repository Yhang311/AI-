"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthForm from "./auth-form";
import OnboardingForm from "./onboarding-form";
import { useStore } from "@/lib/store";

export default function AuthPage() {
  const router = useRouter();
  const { isAuthenticated, user, loading, initialize } = useStore();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      await initialize();
      setInitialized(true);
    };
    init();
  }, [initialize]);

  useEffect(() => {
    if (!initialized || loading) return;

    if (isAuthenticated && user) {
      if (!user.onboarding_completed) {
        setShowOnboarding(true);
      } else {
        router.replace("/dashboard");
      }
    }
  }, [initialized, loading, isAuthenticated, user, router]);

  const handleAuthSuccess = () => {
    initialize().then(() => {
      setShowOnboarding(true);
    });
  };

  const handleOnboardingComplete = () => {
    router.replace("/dashboard");
  };

  // Loading state
  if (!initialized || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary-dark/5">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary-dark text-white text-2xl font-bold mb-4 animate-pulse">
            💰
          </div>
          <p className="text-muted">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthForm onSuccess={handleAuthSuccess} />;
  }

  if (showOnboarding) {
    return <OnboardingForm onComplete={handleOnboardingComplete} />;
  }

  return null;
}
