import { create } from "zustand";
import { createClient } from "@/utils/supabase/client";
import type { User, Transaction, SavingsGoal, AISuggestion, Category } from "./database/types";
import type { Database } from "./database/types";

type TransactionRow = Database["public"]["Tables"]["transactions"]["Row"];
type SavingsGoalRow = Database["public"]["Tables"]["savings_goals"]["Row"];
type AISuggestionRow = Database["public"]["Tables"]["ai_suggestions"]["Row"];
type UserRow = Database["public"]["Tables"]["users"]["Row"];

interface AppState {
  // 用户状态
  user: UserRow | null;
  isAuthenticated: boolean;
  loading: boolean;

  // 交易记录
  transactions: TransactionRow[];

  // 储蓄目标
  savingsGoals: SavingsGoalRow[];

  // AI 建议
  aiSuggestions: AISuggestionRow[];

  // 初始化 - 从 Supabase 加载数据
  initialize: () => Promise<void>;

  // 操作方法 - 用户
  setUser: (user: UserRow | null) => void;
  updateUser: (updates: Partial<UserRow>) => Promise<void>;

  // 操作方法 - 交易记录
  addTransaction: (transaction: Omit<TransactionRow, "id" | "created_at">) => Promise<void>;
  updateTransaction: (id: string, updates: Partial<TransactionRow>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  fetchTransactions: () => Promise<void>;

  // 操作方法 - 储蓄目标
  addSavingsGoal: (goal: Omit<SavingsGoalRow, "id" | "created_at">) => Promise<void>;
  updateSavingsGoal: (id: string, updates: Partial<SavingsGoalRow>) => Promise<void>;
  deleteSavingsGoal: (id: string) => Promise<void>;
  fetchSavingsGoals: () => Promise<void>;

  // 操作方法 - AI 建议
  fetchAISuggestions: () => Promise<void>;
  markSuggestionAsRead: (id: string) => Promise<void>;
  generateAISuggestions: () => Promise<void>;

  // 登出
  logout: () => Promise<void>;
}

// 获取某类别在本月的支出总额
function getCategorySpending(
  transactions: TransactionRow[],
  category: Category,
  isIncome: boolean = false
): number {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .split("T")[0];

  return transactions
    .filter(
      (t) =>
        t.category === category &&
        t.is_income === isIncome &&
        t.date >= startOfMonth
    )
    .reduce((sum, t) => sum + t.amount, 0);
}

// 获取本月总收入
function getMonthlyIncome(transactions: TransactionRow[]): number {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .split("T")[0];

  return transactions
    .filter((t) => t.is_income && t.date >= startOfMonth)
    .reduce((sum, t) => sum + t.amount, 0);
}

// 获取本月总支出
function getMonthlyExpenses(transactions: TransactionRow[]): number {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .split("T")[0];

  return transactions
    .filter((t) => !t.is_income && t.date >= startOfMonth)
    .reduce((sum, t) => sum + t.amount, 0);
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  loading: true,
  transactions: [],
  savingsGoals: [],
  aiSuggestions: [],

  // 初始化 - 检查认证状态并加载数据
  initialize: async () => {
    const supabase = createClient();

    // 获取当前会话
    const { data: { session } } = await supabase.auth.getSession();

    if (session?.user) {
      set({
        user: {
          id: session.user.id,
          email: session.user.email || "",
          password_hash: null,
          monthly_income: 0,
          monthly_savings_goal: 0,
          current_savings: 0,
          onboarding_completed: false,
          created_at: session.user.created_at,
          updated_at: session.user.updated_at || session.user.created_at,
        },
        isAuthenticated: true,
      });

      // 加载用户数据
      await get().fetchTransactions();
      await get().fetchSavingsGoals();
      await get().fetchAISuggestions();

      // 更新本地用户信息
      const { data: userData } = await supabase
        .from("users")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (userData) {
        set({ user: userData });
      }
    }

    set({ loading: false });
  },

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  updateUser: async (updates) => {
    const supabase = createClient();
    const { user } = get();
    if (!user) return;

    const { data, error } = await supabase
      .from("users")
      .update(updates)
      .eq("id", user.id)
      .select()
      .single();

    if (!error && data) {
      set({ user: data });
    }
  },

  // 交易记录操作
  addTransaction: async (transaction) => {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("transactions")
      .insert(transaction)
      .select()
      .single();

    if (!error && data) {
      set((state) => ({
        transactions: [...state.transactions, data],
      }));
    }
  },

  updateTransaction: async (id, updates) => {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("transactions")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (!error && data) {
      set((state) => ({
        transactions: state.transactions.map((t) =>
          t.id === id ? data : t
        ),
      }));
    }
  },

  deleteTransaction: async (id) => {
    const supabase = createClient();

    const { error } = await supabase
      .from("transactions")
      .delete()
      .eq("id", id);

    if (!error) {
      set((state) => ({
        transactions: state.transactions.filter((t) => t.id !== id),
      }));
    }
  },

  fetchTransactions: async () => {
    const supabase = createClient();
    const { user } = get();
    if (!user) return;

    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false });

    if (!error && data) {
      set({ transactions: data });
    }
  },

  // 储蓄目标操作
  addSavingsGoal: async (goal) => {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("savings_goals")
      .insert(goal)
      .select()
      .single();

    if (!error && data) {
      set((state) => ({
        savingsGoals: [...state.savingsGoals, data],
      }));
    }
  },

  updateSavingsGoal: async (id, updates) => {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("savings_goals")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (!error && data) {
      set((state) => ({
        savingsGoals: state.savingsGoals.map((g) =>
          g.id === id ? data : g
        ),
      }));
    }
  },

  deleteSavingsGoal: async (id) => {
    const supabase = createClient();

    const { error } = await supabase
      .from("savings_goals")
      .delete()
      .eq("id", id);

    if (!error) {
      set((state) => ({
        savingsGoals: state.savingsGoals.filter((g) => g.id !== id),
      }));
    }
  },

  fetchSavingsGoals: async () => {
    const supabase = createClient();
    const { user } = get();
    if (!user) return;

    const { data, error } = await supabase
      .from("savings_goals")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      set({ savingsGoals: data });
    }
  },

  // AI 建议操作
  fetchAISuggestions: async () => {
    const supabase = createClient();
    const { user } = get();
    if (!user) return;

    const { data, error } = await supabase
      .from("ai_suggestions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10);

    if (!error && data) {
      set({ aiSuggestions: data });
    }
  },

  markSuggestionAsRead: async (id) => {
    const supabase = createClient();

    const { error } = await supabase
      .from("ai_suggestions")
      .update({ is_read: true })
      .eq("id", id);

    if (!error) {
      set((state) => ({
        aiSuggestions: state.aiSuggestions.map((s) =>
          s.id === id ? { ...s, is_read: true } : s
        ),
      }));
    }
  },

  generateAISuggestions: async () => {
    const state = get();
    if (!state.user) return;

    const newSuggestions: Omit<AISuggestionRow, "id" | "created_at">[] = [];
    const monthlyExpenses = getMonthlyExpenses(state.transactions);
    const monthlyIncomeTotal = getMonthlyIncome(state.transactions);

    const categories: Category[] = [
      "餐饮", "交通", "购物", "娱乐", "居住", "医疗",
    ];
    let topCategory: { name: Category; amount: number; percentage: number } | null = null;
    let maxAmount = 0;

    for (const cat of categories) {
      const amount = getCategorySpending(state.transactions, cat);
      if (amount > maxAmount) {
        maxAmount = amount;
        topCategory = {
          name: cat,
          amount,
          percentage: monthlyExpenses > 0 ? (amount / monthlyExpenses) * 100 : 0,
        };
      }
    }

    // 建议1：分析高频消费
    if (topCategory && topCategory.percentage > 30) {
      newSuggestions.push({
        user_id: state.user.id,
        suggestion_type: "节约",
        content: `你的${topCategory.name}支出占比${topCategory.percentage.toFixed(0)}%，建议尝试减少相关开支，每周控制2-3次可节省约¥150-200`,
        is_read: false,
      });
    }

    // 建议2：储蓄目标进度
    const activeGoals = state.savingsGoals.filter((g) => g.status === "进行中");
    if (activeGoals.length > 0 && state.user.monthly_savings_goal > 0) {
      const currentMonthSavings = monthlyIncomeTotal - monthlyExpenses;
      const gap = state.user.monthly_savings_goal - currentMonthSavings;

      if (gap > 0) {
        newSuggestions.push({
          user_id: state.user.id,
          suggestion_type: "目标",
          content: `本月还需储蓄¥${gap.toFixed(0)}即可达成目标，建议减少${topCategory?.name || "非必要"}类支出`,
          is_read: false,
        });
      }
    }

    // 建议3：餐饮建议
    const foodExpense = getCategorySpending(state.transactions, "餐饮");
    if (foodExpense > 500) {
      newSuggestions.push({
        user_id: state.user.id,
        suggestion_type: "提醒",
        content: `你这周外卖花了¥${foodExpense}，下周尝试自己做饭可以节省约¥150`,
        is_read: false,
      });
    }

    // 保存到数据库
    if (newSuggestions.length > 0) {
      const supabase = createClient();
      const { data } = await supabase
        .from("ai_suggestions")
        .insert(newSuggestions)
        .select();

      if (data) {
        set((state) => ({
          aiSuggestions: [...data, ...state.aiSuggestions].slice(0, 10),
        }));
      }
    }
  },

  logout: async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    set({
      user: null,
      isAuthenticated: false,
      transactions: [],
      savingsGoals: [],
      aiSuggestions: [],
    });
  },
}));

// 计算本月结余
export function getMonthlyBalance(transactions: TransactionRow[]): number {
  return getMonthlyIncome(transactions) - getMonthlyExpenses(transactions);
}

// 获取本月各品类支出统计
export function getCategoryStats(
  transactions: TransactionRow[]
): { category: Category; amount: number; percentage: number }[] {
  const categories: Category[] = [
    "餐饮", "交通", "购物", "娱乐", "居住", "医疗", "其他",
  ];
  const total = getMonthlyExpenses(transactions);

  return categories
    .map((cat) => {
      const amount = getCategorySpending(transactions, cat);
      return {
        category: cat,
        amount,
        percentage: total > 0 ? (amount / total) * 100 : 0,
      };
    })
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}

// 获取本周支出
export function getWeeklyExpenses(transactions: TransactionRow[]): number {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const startOfWeekStr = startOfWeek.toISOString().split("T")[0];

  return transactions
    .filter((t) => !t.is_income && t.date >= startOfWeekStr)
    .reduce((sum, t) => sum + t.amount, 0);
}
