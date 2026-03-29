export type Category =
  | "餐饮"
  | "交通"
  | "购物"
  | "娱乐"
  | "居住"
  | "医疗"
  | "工资"
  | "其他";

export type GoalStatus = "进行中" | "已完成" | "已放弃";

export type SuggestionType = "节约" | "目标" | "提醒";

// 数据库表类型
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          password_hash: string | null;
          monthly_income: number;
          monthly_savings_goal: number;
          current_savings: number;
          onboarding_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          password_hash?: string;
          monthly_income?: number;
          monthly_savings_goal?: number;
          current_savings?: number;
          onboarding_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          password_hash?: string;
          monthly_income?: number;
          monthly_savings_goal?: number;
          current_savings?: number;
          onboarding_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      transactions: {
        Row: {
          id: string;
          user_id: string;
          amount: number;
          category: Category;
          description: string | null;
          date: string;
          is_income: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          amount: number;
          category: Category;
          description?: string;
          date: string;
          is_income?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          amount?: number;
          category?: Category;
          description?: string;
          date?: string;
          is_income?: boolean;
          created_at?: string;
        };
      };
      savings_goals: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          target_amount: number;
          current_amount: number;
          deadline: string | null;
          status: GoalStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          target_amount: number;
          current_amount?: number;
          deadline?: string;
          status?: GoalStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          target_amount?: number;
          current_amount?: number;
          deadline?: string;
          status?: GoalStatus;
          created_at?: string;
        };
      };
      ai_suggestions: {
        Row: {
          id: string;
          user_id: string;
          suggestion_type: SuggestionType;
          content: string;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          suggestion_type: SuggestionType;
          content: string;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          suggestion_type?: SuggestionType;
          content?: string;
          is_read?: boolean;
          created_at?: string;
        };
      };
    };
  };
}

// 便捷类型别名
export type User = Database["public"]["Tables"]["users"]["Row"];
export type Transaction = Database["public"]["Tables"]["transactions"]["Row"];
export type SavingsGoal = Database["public"]["Tables"]["savings_goals"]["Row"];
export type AISuggestion = Database["public"]["Tables"]["ai_suggestions"]["Row"];

// 类别配置
export const CATEGORY_CONFIG: Record<Category, { emoji: string; color: string }> = {
  餐饮: { emoji: "🍜", color: "#F59E0B" },
  交通: { emoji: "🚗", color: "#3B82F6" },
  购物: { emoji: "🛒", color: "#EC4899" },
  娱乐: { emoji: "🎬", color: "#8B5CF6" },
  居住: { emoji: "🏠", color: "#10B981" },
  医疗: { emoji: "💊", color: "#EF4444" },
  工资: { emoji: "💰", color: "#059669" },
  其他: { emoji: "📦", color: "#6B7280" },
};
