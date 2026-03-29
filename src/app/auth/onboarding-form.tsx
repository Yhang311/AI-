"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

interface OnboardingFormProps {
  onComplete?: () => void;
}

const STEPS = [
  {
    key: "monthly_income",
    question: "What is your monthly income?",
    subtitle: "This helps us create a realistic savings plan for you",
    placeholder: "e.g., 5000",
    suffix: "$",
  },
  {
    key: "monthly_savings_goal",
    question: "How much do you want to save each month?",
    subtitle: "Setting an achievable goal is important",
    placeholder: "e.g., 1000",
    suffix: "$",
  },
  {
    key: "current_savings",
    question: "How much do you currently have in savings?",
    subtitle: "This helps us understand your financial situation",
    placeholder: "e.g., 10000",
    suffix: "$",
  },
];

export default function OnboardingForm({ onComplete }: OnboardingFormProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { updateUser } = useStore();

  const step = STEPS[currentStep];
  const value = answers[step.key] || "";

  const handleNext = async () => {
    const numValue = parseFloat(value);

    if (!value || isNaN(numValue) || numValue < 0) {
      setError("Please enter a valid amount");
      return;
    }

    setError("");

    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setLoading(true);
      try {
        await updateUser({
          monthly_income: parseFloat(answers.monthly_income || "0"),
          monthly_savings_goal: parseFloat(answers.monthly_savings_goal || "0"),
          current_savings: parseFloat(answers.current_savings || "0"),
          onboarding_completed: true,
        });
        onComplete?.();
        router.push("/dashboard");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setError("");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary-dark/5 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        {/* Progress Bar */}
        <div className="flex gap-2 mb-8">
          {STEPS.map((_, index) => (
            <div
              key={index}
              className={`flex-1 h-1.5 rounded-full transition-colors ${
                index <= currentStep ? "bg-primary" : "bg-gray-200"
              }`}
            />
          ))}
        </div>

        {/* Step Indicator */}
        <p className="text-sm text-muted mb-2">
          Step {currentStep + 1} of {STEPS.length}
        </p>

        {/* Question */}
        <h2 className="text-2xl font-bold text-foreground mb-2">
          {step.question}
        </h2>
        <p className="text-muted mb-6">{step.subtitle}</p>

        {/* Input */}
        <div className="relative mb-6">
          <input
            type="number"
            value={value}
            onChange={(e) => {
              setAnswers({ ...answers, [step.key]: e.target.value });
              setError("");
            }}
            placeholder={step.placeholder}
            className="w-full px-4 py-4 pr-16 text-xl font-mono rounded-xl border-2 border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted text-lg">
            {step.suffix}
          </span>
        </div>

        {error && <p className="text-danger text-sm mb-4">{error}</p>}

        {/* Buttons */}
        <div className="flex gap-3">
          {currentStep > 0 && (
            <button
              type="button"
              onClick={handleBack}
              className="flex-1 py-3 px-4 border border-gray-200 text-foreground font-medium rounded-lg hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            disabled={loading}
            className="flex-1 py-3 px-4 bg-gradient-to-r from-primary to-primary-dark text-white font-medium rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? "Saving..." : currentStep < STEPS.length - 1 ? "Next" : "Complete"}
          </button>
        </div>

        {/* Skip Hint */}
        <p className="text-center text-xs text-muted mt-6">
          You can change these settings anytime in your profile
        </p>
      </div>
    </div>
  );
}
