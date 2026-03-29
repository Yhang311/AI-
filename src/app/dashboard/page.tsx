"use client";

import { useEffect } from "react";
import { useStore, getMonthlyBalance, getCategoryStats, getWeeklyExpenses } from "@/lib/store";
import { CATEGORY_CONFIG } from "@/lib/database/types";
import type { Category } from "@/lib/database/types";

export default function DashboardPage() {
  const { user, transactions, savingsGoals, aiSuggestions, initialize } = useStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  const monthlyBalance = getMonthlyBalance(transactions);
  const categoryStats = getCategoryStats(transactions);
  const weeklyExpenses = getWeeklyExpenses(transactions);
  const unreadSuggestions = aiSuggestions.filter((s) => !s.is_read);

  // Calculate savings goal progress
  const activeGoals = savingsGoals.filter((g) => g.status === "进行中");
  const mainGoal = activeGoals[0];
  const goalProgress = mainGoal
    ? Math.min((mainGoal.current_amount / mainGoal.target_amount) * 100, 100)
    : 0;

  // Get monthly income and expenses
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .split("T")[0];
  const monthlyIncome = transactions
    .filter((t) => t.is_income && t.date >= startOfMonth)
    .reduce((sum, t) => sum + t.amount, 0);
  const monthlyExpensesTotal = transactions
    .filter((t) => !t.is_income && t.date >= startOfMonth)
    .reduce((sum, t) => sum + t.amount, 0);

  // Get recent transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6 pb-20">
      {/* Welcome and Monthly Balance */}
      <div className="bg-gradient-to-r from-primary to-primary-dark rounded-2xl p-6 text-white">
        <p className="text-white/80 text-sm mb-1">👋 Hello, {user?.email?.split("@")[0] || "User"}</p>
        <h2 className="text-3xl font-bold mb-2">
          Monthly Balance: ${monthlyBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </h2>
        <div className="flex gap-4 text-sm text-white/80">
          <span>Income ${monthlyIncome.toLocaleString()}</span>
          <span>Expenses ${monthlyExpensesTotal.toLocaleString()}</span>
        </div>
      </div>

      {/* Savings Goal Progress */}
      {mainGoal && (
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">🎯 Savings Goal</h3>
            <span className="text-sm text-muted">{mainGoal.name}</span>
          </div>
          <div className="mb-2">
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-primary-light rounded-full transition-all duration-500"
                style={{ width: `${goalProgress}%` }}
              />
            </div>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted">
              ${mainGoal.current_amount.toLocaleString()} / ${mainGoal.target_amount.toLocaleString()}
            </span>
            <span className="text-primary font-medium">{goalProgress.toFixed(0)}%</span>
          </div>
        </div>
      )}

      {/* Spending Distribution */}
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground">📊 Spending Distribution</h3>
          <span className="text-sm text-primary">View Details →</span>
        </div>

        {categoryStats.length > 0 ? (
          <div className="space-y-3">
            {categoryStats.slice(0, 4).map((stat) => {
              const config = CATEGORY_CONFIG[stat.category as Category];
              return (
                <div key={stat.category}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-2 text-sm">
                      <span>{config.emoji}</span>
                      <span>{stat.category}</span>
                    </span>
                    <span className="text-sm font-mono">
                      ${stat.amount.toLocaleString()} ({stat.percentage.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${stat.percentage}%`,
                        backgroundColor: config.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-muted">
            <p className="text-4xl mb-2">📝</p>
            <p>No expense records yet</p>
            <p className="text-sm">Tap the button below to start tracking</p>
          </div>
        )}
      </div>

      {/* AI Suggestions */}
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground">💡 AI Suggestions</h3>
          {unreadSuggestions.length > 0 && (
            <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">
              {unreadSuggestions.length} new
            </span>
          )}
        </div>

        {unreadSuggestions.length > 0 ? (
          <div className="space-y-3">
            {unreadSuggestions.slice(0, 2).map((suggestion) => (
              <div
                key={suggestion.id}
                className={`p-4 rounded-xl border-l-4 ${
                  suggestion.suggestion_type === "节约"
                    ? "bg-green-50 border-primary"
                    : suggestion.suggestion_type === "目标"
                    ? "bg-blue-50 border-secondary"
                    : "bg-yellow-50 border-yellow-500"
                }`}
              >
                <p className="text-sm text-foreground">{suggestion.content}</p>
                <p className="text-xs text-muted mt-1">
                  {suggestion.suggestion_type === "节约" && "💚 Savings Tip"}
                  {suggestion.suggestion_type === "目标" && "🎯 Goal Alert"}
                  {suggestion.suggestion_type === "提醒" && "🔔 Expense Alert"}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-muted">
            <p className="text-4xl mb-2">🤖</p>
            <p>Add more expense records</p>
            <p className="text-sm">AI will provide personalized suggestions</p>
          </div>
        )}
      </div>

      {/* Weekly Expenses */}
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <h3 className="font-semibold text-foreground mb-3">📅 This Week</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold font-mono text-foreground">
            ${weeklyExpenses.toLocaleString()}
          </span>
          <span className="text-muted text-sm">Total this week</span>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground">🧾 Recent</h3>
        </div>

        {recentTransactions.length > 0 ? (
          <div className="space-y-3">
            {recentTransactions.map((transaction) => {
              const config = CATEGORY_CONFIG[transaction.category as Category];
              return (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{config.emoji}</span>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {transaction.description || transaction.category}
                      </p>
                      <p className="text-xs text-muted">{transaction.date}</p>
                    </div>
                  </div>
                  <span
                    className={`font-mono font-medium ${
                      transaction.is_income ? "text-primary" : "text-foreground"
                    }`}
                  >
                    {transaction.is_income ? "+" : "-"}$
                    {transaction.amount.toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-muted">
            <p className="text-4xl mb-2">📝</p>
            <p>No records yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
