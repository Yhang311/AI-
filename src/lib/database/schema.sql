-- =====================================================
-- AI Saver 数据库表结构
-- 在 Supabase SQL Editor 中执行此脚本
-- =====================================================

-- 启用 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 用户表 (users)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT,
  monthly_income NUMERIC(12, 2) DEFAULT 0,
  monthly_savings_goal NUMERIC(12, 2) DEFAULT 0,
  current_savings NUMERIC(12, 2) DEFAULT 0,
  onboarding_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 用户表注释
COMMENT ON TABLE public.users IS '用户账户信息';
COMMENT ON COLUMN public.users.monthly_income IS '月收入';
COMMENT ON COLUMN public.users.monthly_savings_goal IS '每月储蓄目标';
COMMENT ON COLUMN public.users.current_savings IS '当前存款余额';
COMMENT ON COLUMN public.users.onboarding_completed IS '是否完成引导流程';

-- =====================================================
-- 交易记录表 (transactions)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  amount NUMERIC(12, 2) NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('餐饮', '交通', '购物', '娱乐', '居住', '医疗', '工资', '其他')),
  description TEXT,
  date DATE NOT NULL,
  is_income BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 交易记录表索引
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON public.transactions(date);
CREATE INDEX IF NOT EXISTS idx_transactions_category ON public.transactions(category);

-- 交易记录表注释
COMMENT ON TABLE public.transactions IS '收支交易记录';
COMMENT ON COLUMN public.transactions.category IS '消费类别：餐饮/交通/购物/娱乐/居住/医疗/工资/其他';
COMMENT ON COLUMN public.transactions.is_income IS '是否为收入';

-- =====================================================
-- 储蓄目标表 (savings_goals)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.savings_goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  target_amount NUMERIC(12, 2) NOT NULL,
  current_amount NUMERIC(12, 2) DEFAULT 0,
  deadline DATE,
  status TEXT DEFAULT '进行中' CHECK (status IN ('进行中', '已完成', '已放弃')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 储蓄目标表索引
CREATE INDEX IF NOT EXISTS idx_savings_goals_user_id ON public.savings_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_savings_goals_status ON public.savings_goals(status);

-- 储蓄目标表注释
COMMENT ON TABLE public.savings_goals IS '储蓄目标';
COMMENT ON COLUMN public.savings_goals.status IS '目标状态：进行中/已完成/已放弃';

-- =====================================================
-- AI 建议表 (ai_suggestions)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.ai_suggestions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  suggestion_type TEXT NOT NULL CHECK (suggestion_type IN ('节约', '目标', '提醒')),
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- AI 建议表索引
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_user_id ON public.ai_suggestions(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_is_read ON public.ai_suggestions(is_read);

-- AI 建议表注释
COMMENT ON TABLE public.ai_suggestions IS 'AI 建议记录';
COMMENT ON COLUMN public.ai_suggestions.suggestion_type IS '建议类型：节约/目标/提醒';

-- =====================================================
-- Row Level Security (RLS) 策略
-- =====================================================

-- 启用 RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_suggestions ENABLE ROW LEVEL SECURITY;

-- 用户只能访问自己的数据
CREATE POLICY "用户只能访问自己的账户信息"
  ON public.users FOR ALL
  USING (auth.uid() = id);

CREATE POLICY "用户只能访问自己的交易记录"
  ON public.transactions FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "用户只能访问自己的储蓄目标"
  ON public.savings_goals FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "用户只能访问自己的AI建议"
  ON public.ai_suggestions FOR ALL
  USING (auth.uid() = user_id);

-- =====================================================
-- 认证相关函数
-- =====================================================

-- 注册新用户
CREATE OR REPLACE FUNCTION public.sign_up(
  p_email TEXT,
  p_password TEXT
)
RETURNS public.users
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user public.users;
BEGIN
  INSERT INTO public.users (email, password_hash)
  VALUES (p_email, crypt(p_password, gen_salt('bf')))
  RETURNING * INTO v_user;
  RETURN v_user;
END;
$$;

-- 用户登录验证
CREATE OR REPLACE FUNCTION public.sign_in(
  p_email TEXT,
  p_password TEXT
)
RETURNS public.users
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user public.users;
BEGIN
  SELECT * INTO v_user
  FROM public.users
  WHERE email = p_email
    AND password_hash = crypt(p_password, password_hash);

  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Invalid email or password';
  END IF;

  RETURN v_user;
END;
$$;

-- =====================================================
-- 统计和辅助函数
-- =====================================================

-- 获取用户当月支出
CREATE OR REPLACE FUNCTION public.get_monthly_expenses(
  p_user_id UUID,
  p_year INT,
  p_month INT
)
RETURNS NUMERIC
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_total NUMERIC;
BEGIN
  SELECT COALESCE(SUM(amount), 0) INTO v_total
  FROM public.transactions
  WHERE user_id = p_user_id
    AND is_income = FALSE
    AND EXTRACT(YEAR FROM date) = p_year
    AND EXTRACT(MONTH FROM date) = p_month;

  RETURN v_total;
END;
$$;

-- 获取用户当月收入
CREATE OR REPLACE FUNCTION public.get_monthly_income(
  p_user_id UUID,
  p_year INT,
  p_month INT
)
RETURNS NUMERIC
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_total NUMERIC;
BEGIN
  SELECT COALESCE(SUM(amount), 0) INTO v_total
  FROM public.transactions
  WHERE user_id = p_user_id
    AND is_income = TRUE
    AND EXTRACT(YEAR FROM date) = p_year
    AND EXTRACT(MONTH FROM date) = p_month;

  RETURN v_total;
END;
$$;
