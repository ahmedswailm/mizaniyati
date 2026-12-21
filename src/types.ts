export interface Wallet {
  id: number;
  name: string;
  wallet_type: "cash" | "bank" | "ewallet" | "card";
  balance: number;
  color: string;
  created_at: string;
}

export interface NewWallet {
  name: string;
  wallet_type: "cash" | "bank" | "ewallet" | "card";
  balance: number;
  color: string;
}

export interface Category {
  id: number;
  name: string;
  kind: "expense" | "income";
  icon: string;
  color: string;
  archived?: boolean;
}

export interface NewCategory {
  name: string;
  kind: "expense" | "income";
  icon: string;
  color: string;
}

export interface Transaction {
  id: number;
  wallet_id: number;
  wallet_name: string;
  to_wallet_id: number | null;
  to_wallet_name: string | null;
  category_id: number | null;
  category_name: string;
  category_color: string;
  tx_type: "expense" | "income" | "transfer";
  amount: number;
  description: string;
  tx_date: string;
  created_at: string;
}

export interface NewTransaction {
  wallet_id: number;
  to_wallet_id: number | null;
  category_id: number | null;
  tx_type: "expense" | "income" | "transfer";
  amount: number;
  description: string;
  tx_date: string;
}

export interface Loan {
  id: number;
  person_or_entity: string;
  direction: "owed_by_me" | "owed_to_me";
  principal_amount: number;
  interest_rate: number;
  total_amount: number;
  paid_amount: number;
  installments_count: number;
  start_date: string;
  due_date: string;
  status: "active" | "paid";
  notes: string;
  created_at: string;
}

export interface NewLoan {
  person_or_entity: string;
  direction: "owed_by_me" | "owed_to_me";
  principal_amount: number;
  interest_rate: number;
  installments_count: number;
  start_date: string;
  due_date: string;
  notes: string;
}

export interface LoanPayment {
  id: number;
  loan_id: number;
  wallet_id: number;
  wallet_name: string;
  amount: number;
  payment_date: string;
  notes: string;
  created_at: string;
}

export interface NewLoanPayment {
  loan_id: number;
  wallet_id: number;
  amount: number;
  payment_date: string;
  notes: string;
}

export interface BudgetStatus {
  id: number;
  category_id: number;
  category_name: string;
  category_color: string;
  month: string;
  limit_amount: number;
  spent_amount: number;
  alert_threshold: number;
  percentage: number;
  alert_state: "ok" | "warning" | "exceeded";
}

export interface UpsertBudget {
  category_id: number;
  month: string;
  limit_amount: number;
  alert_threshold: number;
}

export interface CategoryBreakdown {
  category_id: number;
  category_name: string;
  color: string;
  total: number;
}

export interface MonthlyTrend {
  month: string;
  income: number;
  expense: number;
}

export interface DashboardSummary {
  total_balance: number;
  monthly_income: number;
  monthly_expense: number;
  monthly_savings: number;
  total_owed_by_me: number;
  total_owed_to_me: number;
  net_worth: number;
  category_breakdown: CategoryBreakdown[];
  monthly_trend: MonthlyTrend[];
  budget_alerts: BudgetStatus[];
}

export interface AppSettings {
  currency: string;
  user_name: string;
  onboarding_done?: boolean;
}

export interface CsvImportResult {
  inserted_count: number;
  skipped_duplicates: number;
  inserted_ids: number[];
}

export interface DebtPayoffItem {
  loan_id: number;
  person_or_entity: string;
  months_to_payoff: number;
  total_interest_paid: number;
  payoff_date: string;
}

export interface DebtPayoffPlan {
  strategy: "avalanche" | "snowball";
  extra_monthly: number;
  total_months: number;
  total_interest: number;
  items: DebtPayoffItem[];
}

export interface RecurringTransaction {
  id: number;
  wallet_id: number;
  wallet_name: string;
  category_id: number | null;
  category_name: string;
  tx_type: "expense" | "income";
  amount: number;
  description: string;
  frequency: "weekly" | "monthly" | "yearly";
  next_run_date: string;
  active: boolean;
  created_at: string;
}

export interface NewRecurringTransaction {
  wallet_id: number;
  category_id: number | null;
  tx_type: "expense" | "income";
  amount: number;
  description: string;
  frequency: "weekly" | "monthly" | "yearly";
  next_run_date: string;
}

export interface UpcomingObligation {
  title: string;
  kind: "installment" | "recurring_expense" | "recurring_income";
  due_date: string;
  amount: number;
  source_id: number;
}

export interface CashFlowForecast {
  total_balance: number;
  upcoming_30d_obligations: number;
  upcoming_30d_income: number;
  safe_to_spend: number;
  items: UpcomingObligation[];
}
