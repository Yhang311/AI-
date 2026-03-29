// 用户表 (users)
export interface User {
  id: string;
  email: string;
  monthlyIncome: number;
  monthlySavingsGoal: number;
  currentSavings: number;
  createdAt: string;
  onboardingCompleted: boolean;
}

// 交易记录表 (transactions)
export type Category =
  | "餐饮"
  | "交通"
  | "购物"
  | "娱乐"
  | "居住"
  | "医疗"
  | "工资"
  | "其他";

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  category: Category;
  description: string;
  date: string;
  isIncome: boolean;
  createdAt: string;
}

// 储蓄目标表 (savings_goals)
export type GoalStatus = "进行中" | "已完成" | "已放弃";

export interface SavingsGoal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  status: GoalStatus;
  createdAt: string;
}

// AI 建议表 (ai_suggestions)
export type SuggestionType = "节约" | "目标" | "提醒";

export interface AISuggestion {
  id: string;
  userId: string;
  suggestionType: SuggestionType;
  content: string;
  isRead: boolean;
  createdAt: string;
}

// 类别映射（用于显示）
export const CATEGORY_CONFIG: Record<
  Category,
  { emoji: string; color: string }
> = {
  餐饮: { emoji: "🍜", color: "#F59E0B" },
  交通: { emoji: "🚗", color: "#3B82F6" },
  购物: { emoji: "🛒", color: "#EC4899" },
  娱乐: { emoji: "🎬", color: "#8B5CF6" },
  居住: { emoji: "🏠", color: "#10B981" },
  医疗: { emoji: "💊", color: "#EF4444" },
  工资: { emoji: "💰", color: "#059669" },
  其他: { emoji: "📦", color: "#6B7280" },
};
