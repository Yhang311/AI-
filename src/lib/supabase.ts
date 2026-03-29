import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "your-supabase-url";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "your-anon-key";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 数据库类型扩展
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          monthly_income: number;
          monthly_savings_goal: number;
          current_savings: number;
          created_at: string;
          onboarding_completed: boolean;
        };
        Insert: Omit<Database["public"]["Tables"]["users"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["users"]["Insert"]>;
      };
      transactions: {
        Row: {
          id: string;
          user_id: string;
          amount: number;
          category: string;
          description: string;
          date: string;
          is_income: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["transactions"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["transactions"]["Insert"]>;
      };
      savings_goals: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          target_amount: number;
          current_amount: number;
          deadline: string;
          status: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["savings_goals"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["savings_goals"]["Insert"]>;
      };
      ai_suggestions: {
        Row: {
          id: string;
          user_id: string;
          suggestion_type: string;
          content: string;
          is_read: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["ai_suggestions"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["ai_suggestions"]["Insert"]>;
      };
    };
  };
}
