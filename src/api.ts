import { invoke } from "@tauri-apps/api/core";
import type {
  AppSettings,
  BudgetStatus,
  CashFlowForecast,
  Category,
  CsvImportResult,
  DashboardSummary,
  DebtPayoffPlan,
  Loan,
  LoanPayment,
  NewCategory,
  NewLoan,
  NewLoanPayment,
  NewRecurringTransaction,
  NewTransaction,
  NewWallet,
  RecurringTransaction,
  Transaction,
  UpsertBudget,
  Wallet,
} from "./types";

const isTauri = () =>
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

function demoHashPin(pin: string): string {
  let h = 2166136261;
  for (let i = 0; i < pin.length; i++) {
    h ^= pin.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

// --- Browser Preview Fallback (mirrors Rust SQLite logic using localStorage) ---
const STORAGE_KEY = "masarifi_demo_v1";

interface DemoStore {
  settings: AppSettings;
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  loans: Loan[];
  loan_payments: LoanPayment[];
  budgets: { id: number; category_id: number; month: string; limit_amount: number; alert_threshold: number }[];
  nextId: number;
}

function getInitialDemoStore(): DemoStore {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // ignore
    }
  }
  const categories: Category[] = [
    { id: 1, name: "طعام ومشروبات", kind: "expense", icon: "utensils", color: "#f97316" },
    { id: 2, name: "مواصلات وبنزين", kind: "expense", icon: "car", color: "#3b82f6" },
    { id: 3, name: "سكن وإيجار", kind: "expense", icon: "home", color: "#8b5cf6" },
    { id: 4, name: "فواتير وكهرباء", kind: "expense", icon: "zap", color: "#eab308" },
    { id: 5, name: "صحة وعلاج", kind: "expense", icon: "heart", color: "#ef4444" },
    { id: 6, name: "تسوق وملابس", kind: "expense", icon: "shopping-bag", color: "#ec4899" },
    { id: 7, name: "تعليم وتطوير", kind: "expense", icon: "book", color: "#06b6d4" },
    { id: 8, name: "ترفيه وخروجات", kind: "expense", icon: "gamepad", color: "#14b8a6" },
    { id: 9, name: "أقساط وسداد ديون", kind: "expense", icon: "landmark", color: "#64748b" },
    { id: 10, name: "مصاريف أخرى", kind: "expense", icon: "tag", color: "#94a3b8" },
    { id: 11, name: "الراتب الشهري", kind: "income", icon: "briefcase", color: "#10b981" },
    { id: 12, name: "عمل حر / إضافي", kind: "income", icon: "laptop", color: "#22c55e" },
    { id: 13, name: "أرباح واستثمار", kind: "income", icon: "trending-up", color: "#059669" },
    { id: 14, name: "تحصيل دين", kind: "income", icon: "coins", color: "#84cc16" },
    { id: 15, name: "دخل آخر", kind: "income", icon: "plus-circle", color: "#14b8a6" },
  ];
  const wallets: Wallet[] = [
    { id: 1, name: "المحفظة النقدية (كاش)", wallet_type: "cash", balance: 4250, color: "#10b981", created_at: "2026-12-01" },
    { id: 2, name: "الحساب البنكي (CIB)", wallet_type: "bank", balance: 28500, color: "#3b82f6", created_at: "2026-12-01" },
    { id: 3, name: "فودافون كاش", wallet_type: "ewallet", balance: 3150, color: "#ef4444", created_at: "2026-12-01" },
  ];
  const transactions: Transaction[] = [
    { id: 1, wallet_id: 2, wallet_name: "الحساب البنكي (CIB)", to_wallet_id: null, to_wallet_name: null, category_id: 11, category_name: "الراتب الشهري", category_color: "#10b981", tx_type: "income", amount: 22000, description: "راتب شهر ديسمبر", tx_date: "2026-12-01", created_at: "2026-12-01" },
    { id: 2, wallet_id: 1, wallet_name: "المحفظة النقدية (كاش)", to_wallet_id: null, to_wallet_name: null, category_id: 12, category_name: "عمل حر / إضافي", category_color: "#22c55e", tx_type: "income", amount: 4500, description: "مشروع تصميم واجهة", tx_date: "2026-12-08", created_at: "2026-12-08" },
    { id: 3, wallet_id: 2, wallet_name: "الحساب البنكي (CIB)", to_wallet_id: null, to_wallet_name: null, category_id: 3, category_name: "سكن وإيجار", category_color: "#8b5cf6", tx_type: "expense", amount: 5500, description: "إيجار الشقة", tx_date: "2026-12-02", created_at: "2026-12-02" },
    { id: 4, wallet_id: 1, wallet_name: "المحفظة النقدية (كاش)", to_wallet_id: null, to_wallet_name: null, category_id: 1, category_name: "طعام ومشروبات", category_color: "#f97316", tx_type: "expense", amount: 2850, description: "سوبر ماركت ومستلزمات البيت", tx_date: "2026-12-06", created_at: "2026-12-06" },
    { id: 5, wallet_id: 3, wallet_name: "فودافون كاش", to_wallet_id: null, to_wallet_name: null, category_id: 4, category_name: "فواتير وكهرباء", category_color: "#eab308", tx_type: "expense", amount: 950, description: "فاتورة الإنترنت والكهرباء", tx_date: "2026-12-10", created_at: "2026-12-10" },
    { id: 6, wallet_id: 1, wallet_name: "المحفظة النقدية (كاش)", to_wallet_id: null, to_wallet_name: null, category_id: 2, category_name: "مواصلات وبنزين", category_color: "#3b82f6", tx_type: "expense", amount: 1100, description: "تفويل بنزين وأوبر", tx_date: "2026-12-14", created_at: "2026-12-14" },
    { id: 7, wallet_id: 2, wallet_name: "الحساب البنكي (CIB)", to_wallet_id: null, to_wallet_name: null, category_id: 6, category_name: "تسوق وملابس", category_color: "#ec4899", tx_type: "expense", amount: 1800, description: "ملابس شتوية", tx_date: "2026-12-16", created_at: "2026-12-16" },
    { id: 8, wallet_id: 2, wallet_name: "الحساب البنكي (CIB)", to_wallet_id: null, to_wallet_name: null, category_id: 9, category_name: "أقساط وسداد ديون", category_color: "#64748b", tx_type: "expense", amount: 2500, description: "قسط قرض السيارة", tx_date: "2026-12-18", created_at: "2026-12-18" },
  ];
  const loans: Loan[] = [
    {
      id: 1,
      person_or_entity: "بنك مصر - قرض شخصي",
      direction: "owed_by_me",
      principal_amount: 30000,
      interest_rate: 12,
      total_amount: 33600,
      paid_amount: 14000,
      installments_count: 12,
      start_date: "2026-06-01",
      due_date: "2027-06-01",
      status: "active",
      notes: "قسط شهري 2,800 ج.م يوم 1 من كل شهر",
      created_at: "2026-06-01",
    },
    {
      id: 2,
      person_or_entity: "تقسيط لابتوب - بي تك",
      direction: "owed_by_me",
      principal_amount: 18000,
      interest_rate: 0,
      total_amount: 18000,
      paid_amount: 9000,
      installments_count: 6,
      start_date: "2026-09-01",
      due_date: "2027-03-01",
      status: "active",
      notes: "بدون فوائد - 3,000 شهرياً",
      created_at: "2026-09-01",
    },
    {
      id: 3,
      person_or_entity: "محمود علي (سلفة)",
      direction: "owed_to_me",
      principal_amount: 6000,
      interest_rate: 0,
      total_amount: 6000,
      paid_amount: 2000,
      installments_count: 3,
      start_date: "2026-10-15",
      due_date: "2027-01-15",
      status: "active",
      notes: "دفعة متبقية 4,000 ج.م",
      created_at: "2026-10-15",
    },
  ];
  const loan_payments: LoanPayment[] = [
    { id: 1, loan_id: 1, wallet_id: 2, wallet_name: "الحساب البنكي (CIB)", amount: 2800, payment_date: "2026-12-01", notes: "القسط الخامس", created_at: "2026-12-01" },
    { id: 2, loan_id: 3, wallet_id: 1, wallet_name: "المحفظة النقدية (كاش)", amount: 2000, payment_date: "2026-11-20", notes: "الدفعة الأولى", created_at: "2026-11-20" },
  ];
  const budgets = [
    { id: 1, category_id: 1, month: "2026-12", limit_amount: 3200, alert_threshold: 80 },
    { id: 2, category_id: 2, month: "2026-12", limit_amount: 1000, alert_threshold: 80 },
    { id: 3, category_id: 6, month: "2026-12", limit_amount: 2500, alert_threshold: 80 },
  ];
  const store: DemoStore = {
    settings: { currency: "ج.م", user_name: "مستخدم" },
    wallets,
    categories,
    transactions,
    loans,
    loan_payments,
    budgets,
    nextId: 100,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  return store;
}

function saveDemoStore(store: DemoStore) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function computeDemoBudgets(store: DemoStore, month: string): BudgetStatus[] {
  return store.budgets
    .filter((b) => b.month === month)
    .map((b) => {
      const cat = store.categories.find((c) => c.id === b.category_id);
      const spent = store.transactions
        .filter(
          (t) =>
            t.tx_type === "expense" &&
            t.category_id === b.category_id &&
            t.tx_date.startsWith(month)
        )
        .reduce((acc, t) => acc + t.amount, 0);
      const pct = b.limit_amount > 0 ? (spent / b.limit_amount) * 100 : 0;
      const alert_state: "ok" | "warning" | "exceeded" =
        pct >= 100 ? "exceeded" : pct >= b.alert_threshold ? "warning" : "ok";
      return {
        id: b.id,
        category_id: b.category_id,
        category_name: cat?.name || "غير مصنف",
        category_color: cat?.color || "#64748b",
        month: b.month,
        limit_amount: b.limit_amount,
        spent_amount: spent,
        alert_threshold: b.alert_threshold,
        percentage: pct,
        alert_state,
      };
    });
}

// --- Unified API ---
export const api = {
  async getSettings(): Promise<AppSettings> {
    if (isTauri()) return invoke("get_settings");
    return getInitialDemoStore().settings;
  },
  async updateSettings(settings: AppSettings): Promise<AppSettings> {
    if (isTauri()) return invoke("update_settings", { settings });
    const s = getInitialDemoStore();
    s.settings = settings;
    saveDemoStore(s);
    return settings;
  },
  async listWallets(): Promise<Wallet[]> {
    if (isTauri()) return invoke("list_wallets");
    return getInitialDemoStore().wallets;
  },
  async createWallet(input: NewWallet): Promise<Wallet> {
    if (isTauri()) return invoke("create_wallet", { input });
    const s = getInitialDemoStore();
    const w: Wallet = {
      id: ++s.nextId,
      ...input,
      created_at: new Date().toISOString().slice(0, 10),
    };
    s.wallets.push(w);
    saveDemoStore(s);
    return w;
  },
  async deleteWallet(id: number): Promise<void> {
    if (isTauri()) return invoke("delete_wallet", { id });
    const s = getInitialDemoStore();
    const hasTx = s.transactions.some((t) => t.wallet_id === id || t.to_wallet_id === id);
    const hasPay = s.loan_payments.some((p) => p.wallet_id === id);
    if (hasTx || hasPay) {
      throw new Error("لا يمكن حذف المحفظة لأنها مرتبطة بمعاملات أو دفعات سابقة");
    }
    s.wallets = s.wallets.filter((w) => w.id !== id);
    saveDemoStore(s);
  },
  async listCategories(): Promise<Category[]> {
    if (isTauri()) return invoke("list_categories");
    return getInitialDemoStore().categories;
  },
  async listTransactions(month?: string): Promise<Transaction[]> {
    if (isTauri()) return invoke("list_transactions", { month: month || null });
    const s = getInitialDemoStore();
    return s.transactions
      .filter((t) => !month || t.tx_date.startsWith(month))
      .sort((a, b) => (a.tx_date < b.tx_date ? 1 : -1));
  },
  async createTransaction(input: NewTransaction): Promise<Transaction> {
    if (isTauri()) return invoke("create_transaction", { input });
    const s = getInitialDemoStore();
    const w1 = s.wallets.find((w) => w.id === input.wallet_id);
    const w2 = input.to_wallet_id
      ? s.wallets.find((w) => w.id === input.to_wallet_id)
      : undefined;
    const cat = input.category_id
      ? s.categories.find((c) => c.id === input.category_id)
      : undefined;
    if (w1) {
      if (input.tx_type === "expense") w1.balance -= input.amount;
      else if (input.tx_type === "income") w1.balance += input.amount;
      else if (input.tx_type === "transfer" && w2) {
        w1.balance -= input.amount;
        w2.balance += input.amount;
      }
    }
    const tx: Transaction = {
      id: ++s.nextId,
      wallet_id: input.wallet_id,
      wallet_name: w1?.name || "",
      to_wallet_id: input.to_wallet_id,
      to_wallet_name: w2?.name || null,
      category_id: input.category_id,
      category_name:
        cat?.name || (input.tx_type === "transfer" ? "تحويل بين المحافظ" : "غير مصنف"),
      category_color: cat?.color || "#64748b",
      tx_type: input.tx_type,
      amount: input.amount,
      description: input.description,
      tx_date: input.tx_date,
      created_at: new Date().toISOString().slice(0, 10),
    };
    s.transactions.unshift(tx);
    saveDemoStore(s);
    return tx;
  },
  async deleteTransaction(id: number): Promise<void> {
    if (isTauri()) return invoke("delete_transaction", { id });
    const s = getInitialDemoStore();
    const tx = s.transactions.find((t) => t.id === id);
    if (tx) {
      const w1 = s.wallets.find((w) => w.id === tx.wallet_id);
      const w2 = tx.to_wallet_id
        ? s.wallets.find((w) => w.id === tx.to_wallet_id)
        : undefined;
      if (w1) {
        if (tx.tx_type === "expense") w1.balance += tx.amount;
        else if (tx.tx_type === "income") w1.balance -= tx.amount;
        else if (tx.tx_type === "transfer" && w2) {
          w1.balance += tx.amount;
          w2.balance -= tx.amount;
        }
      }
      s.transactions = s.transactions.filter((t) => t.id !== id);
      saveDemoStore(s);
    }
  },
  async listLoans(): Promise<Loan[]> {
    if (isTauri()) return invoke("list_loans");
    return getInitialDemoStore().loans;
  },
  async createLoan(input: NewLoan): Promise<Loan> {
    if (isTauri()) return invoke("create_loan", { input });
    const s = getInitialDemoStore();
    const total = input.principal_amount * (1 + input.interest_rate / 100);
    const loan: Loan = {
      id: ++s.nextId,
      ...input,
      total_amount: total,
      paid_amount: 0,
      status: "active",
      created_at: new Date().toISOString().slice(0, 10),
    };
    s.loans.unshift(loan);
    saveDemoStore(s);
    return loan;
  },
  async deleteLoan(id: number): Promise<void> {
    if (isTauri()) return invoke("delete_loan", { id });
    const s = getInitialDemoStore();
    s.loans = s.loans.filter((l) => l.id !== id);
    saveDemoStore(s);
  },
  async listLoanPayments(loanId: number): Promise<LoanPayment[]> {
    if (isTauri()) return invoke("list_loan_payments", { loanId });
    return getInitialDemoStore().loan_payments.filter((p) => p.loan_id === loanId);
  },
  async recordLoanPayment(input: NewLoanPayment): Promise<Loan> {
    if (isTauri()) return invoke("record_loan_payment", { input });
    const s = getInitialDemoStore();
    const loan = s.loans.find((l) => l.id === input.loan_id);
    const wallet = s.wallets.find((w) => w.id === input.wallet_id);
    if (!loan || !wallet) throw new Error("لم يتم العثور على القرض أو المحفظة");
    loan.paid_amount += input.amount;
    if (loan.paid_amount + 0.001 >= loan.total_amount) {
      loan.status = "paid";
    }
    if (loan.direction === "owed_by_me") {
      wallet.balance -= input.amount;
    } else {
      wallet.balance += input.amount;
    }
    s.loan_payments.unshift({
      id: ++s.nextId,
      loan_id: loan.id,
      wallet_id: wallet.id,
      wallet_name: wallet.name,
      amount: input.amount,
      payment_date: input.payment_date,
      notes: input.notes,
      created_at: new Date().toISOString().slice(0, 10),
    });
    const cat = s.categories.find((c) =>
      c.name === (loan.direction === "owed_by_me" ? "أقساط وسداد ديون" : "تحصيل دين")
    );
    s.transactions.unshift({
      id: ++s.nextId,
      wallet_id: wallet.id,
      wallet_name: wallet.name,
      to_wallet_id: null,
      to_wallet_name: null,
      category_id: cat?.id || null,
      category_name: cat?.name || "أقساط",
      category_color: cat?.color || "#64748b",
      tx_type: loan.direction === "owed_by_me" ? "expense" : "income",
      amount: input.amount,
      description:
        loan.direction === "owed_by_me"
          ? `سداد قسط/دين: ${loan.person_or_entity}`
          : `تحصيل دين من: ${loan.person_or_entity}`,
      tx_date: input.payment_date,
      created_at: new Date().toISOString().slice(0, 10),
    });
    saveDemoStore(s);
    return loan;
  },
  async listBudgets(month: string): Promise<BudgetStatus[]> {
    if (isTauri()) return invoke("list_budgets", { month });
    return computeDemoBudgets(getInitialDemoStore(), month);
  },
  async upsertBudget(input: UpsertBudget): Promise<BudgetStatus[]> {
    if (isTauri()) return invoke("upsert_budget", { input });
    const s = getInitialDemoStore();
    const existing = s.budgets.find(
      (b) => b.category_id === input.category_id && b.month === input.month
    );
    if (existing) {
      existing.limit_amount = input.limit_amount;
      existing.alert_threshold = input.alert_threshold;
    } else {
      s.budgets.push({ id: ++s.nextId, ...input });
    }
    saveDemoStore(s);
    return computeDemoBudgets(s, input.month);
  },
  async deleteBudget(id: number): Promise<void> {
    if (isTauri()) return invoke("delete_budget", { id });
    const s = getInitialDemoStore();
    s.budgets = s.budgets.filter((b) => b.id !== id);
    saveDemoStore(s);
  },
  async getDashboardSummary(month: string): Promise<DashboardSummary> {
    if (isTauri()) return invoke("get_dashboard_summary", { month });
    const s = getInitialDemoStore();
    const total_balance = s.wallets.reduce((a, w) => a + w.balance, 0);
    const monthTxs = s.transactions.filter((t) => t.tx_date.startsWith(month));
    const monthly_income = monthTxs
      .filter((t) => t.tx_type === "income")
      .reduce((a, t) => a + t.amount, 0);
    const monthly_expense = monthTxs
      .filter((t) => t.tx_type === "expense")
      .reduce((a, t) => a + t.amount, 0);
    const total_owed_by_me = s.loans
      .filter((l) => l.direction === "owed_by_me" && l.status === "active")
      .reduce((a, l) => a + Math.max(0, l.total_amount - l.paid_amount), 0);
    const total_owed_to_me = s.loans
      .filter((l) => l.direction === "owed_to_me" && l.status === "active")
      .reduce((a, l) => a + Math.max(0, l.total_amount - l.paid_amount), 0);

    const catMap = new Map<number, { name: string; color: string; total: number }>();
    for (const t of monthTxs) {
      if (t.tx_type === "expense" && t.category_id) {
        const cur = catMap.get(t.category_id) || {
          name: t.category_name,
          color: t.category_color,
          total: 0,
        };
        cur.total += t.amount;
        catMap.set(t.category_id, cur);
      }
    }
    const category_breakdown = Array.from(catMap.entries())
      .map(([category_id, v]) => ({
        category_id,
        category_name: v.name,
        color: v.color,
        total: v.total,
      }))
      .sort((a, b) => b.total - a.total);

    const trendMap = new Map<string, { income: number; expense: number }>();
    for (const t of s.transactions) {
      if (t.tx_type !== "income" && t.tx_type !== "expense") continue;
      const m = t.tx_date.slice(0, 7);
      const cur = trendMap.get(m) || { income: 0, expense: 0 };
      if (t.tx_type === "income") cur.income += t.amount;
      else cur.expense += t.amount;
      trendMap.set(m, cur);
    }
    if (!trendMap.has(month)) {
      trendMap.set(month, { income: monthly_income, expense: monthly_expense });
    }
    const monthly_trend = Array.from(trendMap.entries())
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .slice(-6)
      .map(([m, v]) => ({ month: m, income: v.income, expense: v.expense }));

    const budget_alerts = computeDemoBudgets(s, month).filter(
      (b) => b.alert_state !== "ok"
    );

    return {
      total_balance,
      monthly_income,
      monthly_expense,
      monthly_savings: monthly_income - monthly_expense,
      total_owed_by_me,
      total_owed_to_me,
      net_worth: total_balance + total_owed_to_me - total_owed_by_me,
      category_breakdown,
      monthly_trend,
      budget_alerts,
    };
  },
  async exportTransactionsCsv(month?: string): Promise<string> {
    if (isTauri()) return invoke("export_transactions_csv", { month: month || null });
    const csvEscape = (val: string) => {
      const trimmed = val.trimStart();
      const safe = /^[=+\-@]/.test(trimmed) || /^[\t\r]/.test(val) ? `'${val}` : val;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const txs = await this.listTransactions(month);
    let csv = "\uFEFFالتاريخ,النوع,المحفظة,إلى محفظة,التصنيف,المبلغ,الوصف\n";
    for (const t of txs) {
      const typeAr =
        t.tx_type === "income" ? "دخل" : t.tx_type === "expense" ? "مصروف" : "تحويل";
      csv += `${csvEscape(t.tx_date)},${csvEscape(typeAr)},${csvEscape(t.wallet_name)},${csvEscape(t.to_wallet_name || "")},${csvEscape(t.category_name)},${t.amount.toFixed(2)},${csvEscape(t.description)}\n`;
    }
    return csv;
  },
  async hasPin(): Promise<boolean> {
    if (isTauri()) return invoke("has_pin");
    return Boolean(localStorage.getItem("masarifi_demo_pin_hash"));
  },
  async setPin(pin: string | null): Promise<void> {
    if (isTauri()) return invoke("set_pin", { pin });
    if (pin && pin.trim()) {
      localStorage.setItem("masarifi_demo_pin_hash", demoHashPin(pin.trim()));
    } else {
      localStorage.removeItem("masarifi_demo_pin_hash");
    }
  },
  async changePin(currentPin: string | null, newPin: string | null): Promise<boolean> {
    if (isTauri()) return invoke("change_pin", { currentPin, newPin });
    const stored = localStorage.getItem("masarifi_demo_pin_hash");
    if (stored && stored !== demoHashPin((currentPin || "").trim())) {
      return false;
    }
    await this.setPin(newPin);
    return true;
  },
  async verifyPin(pin: string): Promise<boolean> {
    if (isTauri()) return invoke("verify_pin", { pin });
    const stored = localStorage.getItem("masarifi_demo_pin_hash");
    return !stored || stored === demoHashPin(pin.trim());
  },
  async listRecurring(): Promise<RecurringTransaction[]> {
    if (isTauri()) return invoke("list_recurring");
    const raw = localStorage.getItem("masarifi_demo_recurring");
    if (raw) return JSON.parse(raw);
    const seed: RecurringTransaction[] = [
      {
        id: 1,
        wallet_id: 2,
        wallet_name: "الحساب البنكي (CIB)",
        category_id: 3,
        category_name: "سكن وإيجار",
        tx_type: "expense",
        amount: 5500,
        description: "إيجار الشقة الشهري",
        frequency: "monthly",
        next_run_date: "2027-01-01",
        active: true,
        created_at: "2026-12-01",
      },
      {
        id: 2,
        wallet_id: 3,
        wallet_name: "فودافون كاش",
        category_id: 4,
        category_name: "فواتير وكهرباء",
        tx_type: "expense",
        amount: 350,
        description: "باقة الإنترنت المنزلي",
        frequency: "monthly",
        next_run_date: "2027-01-05",
        active: true,
        created_at: "2026-12-05",
      },
    ];
    localStorage.setItem("masarifi_demo_recurring", JSON.stringify(seed));
    return seed;
  },
  async createRecurring(input: NewRecurringTransaction): Promise<RecurringTransaction> {
    if (isTauri()) return invoke("create_recurring", { input });
    const list = await this.listRecurring();
    const s = getInitialDemoStore();
    const w = s.wallets.find((x) => x.id === input.wallet_id);
    const c = s.categories.find((x) => x.id === input.category_id);
    const item: RecurringTransaction = {
      id: Date.now(),
      wallet_id: input.wallet_id,
      wallet_name: w?.name || "",
      category_id: input.category_id,
      category_name: c?.name || "غير مصنف",
      tx_type: input.tx_type,
      amount: input.amount,
      description: input.description,
      frequency: input.frequency,
      next_run_date: input.next_run_date,
      active: true,
      created_at: new Date().toISOString().slice(0, 10),
    };
    list.push(item);
    localStorage.setItem("masarifi_demo_recurring", JSON.stringify(list));
    return item;
  },
  async toggleRecurring(id: number, active: boolean): Promise<void> {
    if (isTauri()) return invoke("toggle_recurring", { id, active });
    const list = await this.listRecurring();
    const item = list.find((r) => r.id === id);
    if (item) item.active = active;
    localStorage.setItem("masarifi_demo_recurring", JSON.stringify(list));
  },
  async deleteRecurring(id: number): Promise<void> {
    if (isTauri()) return invoke("delete_recurring", { id });
    const list = (await this.listRecurring()).filter((r) => r.id !== id);
    localStorage.setItem("masarifi_demo_recurring", JSON.stringify(list));
  },
  async processDueRecurring(today: string): Promise<number> {
    if (isTauri()) return invoke("process_due_recurring", { today });
    const list = await this.listRecurring();
    let count = 0;
    for (const r of list) {
      if (r.active && r.next_run_date <= today) {
        await this.createTransaction({
          wallet_id: r.wallet_id,
          to_wallet_id: null,
          category_id: r.category_id,
          tx_type: r.tx_type,
          amount: r.amount,
          description: `${r.description} (متكرر)`,
          tx_date: r.next_run_date,
        });
        const d = new Date(r.next_run_date + "T00:00:00");
        if (r.frequency === "weekly") d.setDate(d.getDate() + 7);
        else if (r.frequency === "yearly") d.setFullYear(d.getFullYear() + 1);
        else d.setMonth(d.getMonth() + 1);
        r.next_run_date = d.toISOString().slice(0, 10);
        count++;
      }
    }
    localStorage.setItem("masarifi_demo_recurring", JSON.stringify(list));
    return count;
  },
  async exportBackupJson(): Promise<string> {
    if (isTauri()) return invoke("export_backup_json");
    const s = getInitialDemoStore();
    const recurring_transactions = await this.listRecurring();
    return JSON.stringify(
      {
        version: "1.1.1",
        exported_at: new Date().toISOString(),
        settings: s.settings,
        wallets: s.wallets,
        categories: s.categories,
        transactions: s.transactions,
        loans: s.loans,
        loan_payments: s.loan_payments,
        budgets: s.budgets,
        recurring_transactions,
      },
      null,
      2
    );
  },
  async importBackupJson(jsonStr: string): Promise<void> {
    if (isTauri()) return invoke("import_backup_json", { jsonStr });
    const parsed = JSON.parse(jsonStr);
    if (parsed.version !== "1.1.0" && parsed.version !== "1.1.1") {
      throw new Error("إصدار النسخة الاحتياطية غير مدعوم");
    }
    const cur = getInitialDemoStore();
    const nextStore: DemoStore = {
      settings: parsed.settings || cur.settings,
      wallets: parsed.wallets || [],
      categories: parsed.categories || cur.categories,
      transactions: parsed.transactions || [],
      loans: parsed.loans || [],
      loan_payments: parsed.loan_payments || [],
      budgets: parsed.budgets || [],
      nextId: Math.max(cur.nextId, 200),
    };
    saveDemoStore(nextStore);
    if (parsed.recurring_transactions) {
      localStorage.setItem(
        "masarifi_demo_recurring",
        JSON.stringify(parsed.recurring_transactions)
      );
    }
  },
  async updateWallet(id: number, input: NewWallet): Promise<Wallet> {
    if (isTauri()) return invoke("update_wallet", { id, input });
    const s = getInitialDemoStore();
    const w = s.wallets.find((x) => x.id === id);
    if (!w) throw new Error("المحفظة غير موجودة");
    w.name = input.name;
    w.wallet_type = input.wallet_type;
    w.balance = input.balance;
    w.color = input.color;
    saveDemoStore(s);
    return w;
  },
  async updateTransaction(id: number, input: NewTransaction): Promise<Transaction> {
    if (isTauri()) return invoke("update_transaction", { id, input });
    await this.deleteTransaction(id);
    return this.createTransaction(input);
  },
  async copyBudgetsFromMonth(fromMonth: string, toMonth: string): Promise<BudgetStatus[]> {
    if (isTauri()) return invoke("copy_budgets_from_month", { fromMonth, toMonth });
    const s = getInitialDemoStore();
    const prev = s.budgets.filter((b) => b.month === fromMonth);
    for (const b of prev) {
      if (!s.budgets.some((x) => x.month === toMonth && x.category_id === b.category_id)) {
        s.budgets.push({ ...b, id: ++s.nextId, month: toMonth });
      }
    }
    saveDemoStore(s);
    return computeDemoBudgets(s, toMonth);
  },
  async getCashFlowForecast(today: string): Promise<CashFlowForecast> {
    if (isTauri()) return invoke("get_cash_flow_forecast", { today });
    const s = getInitialDemoStore();
    const total_balance = s.wallets.reduce((a, w) => a + w.balance, 0);
    const startMs = new Date(today + "T00:00:00").getTime();
    const endMs = startMs + 30 * 86400000;
    const items: CashFlowForecast["items"] = [];
    let upcoming_30d_obligations = 0;
    let upcoming_30d_income = 0;

    for (const loan of s.loans) {
      if (loan.status !== "active" || loan.direction !== "owed_by_me") continue;
      const count = Math.max(1, loan.installments_count);
      const perInst = loan.total_amount / count;
      const remaining = Math.max(0, loan.total_amount - loan.paid_amount);
      if (remaining <= 0.01) continue;
      for (let idx = 0; idx < count; idx++) {
        const d = new Date(loan.start_date + "T00:00:00");
        d.setMonth(d.getMonth() + idx + 1);
        const ms = d.getTime();
        const covered = loan.paid_amount + 0.01 >= perInst * (idx + 1);
        if (!covered && ms >= startMs && ms <= endMs) {
          const amt = Math.min(perInst, remaining);
          upcoming_30d_obligations += amt;
          items.push({
            title: `قسط: ${loan.person_or_entity}`,
            kind: "installment",
            due_date: d.toISOString().slice(0, 10),
            amount: amt,
            source_id: loan.id,
          });
        }
      }
    }

    const recs = await this.listRecurring();
    for (const r of recs) {
      if (!r.active) continue;
      const ms = new Date(r.next_run_date + "T00:00:00").getTime();
      if (ms >= startMs && ms <= endMs) {
        if (r.tx_type === "expense") {
          upcoming_30d_obligations += r.amount;
          items.push({
            title: r.description,
            kind: "recurring_expense",
            due_date: r.next_run_date,
            amount: r.amount,
            source_id: r.id,
          });
        } else {
          upcoming_30d_income += r.amount;
          items.push({
            title: r.description,
            kind: "recurring_income",
            due_date: r.next_run_date,
            amount: r.amount,
            source_id: r.id,
          });
        }
      }
    }

    items.sort((a, b) => (a.due_date < b.due_date ? -1 : 1));
    return {
      total_balance,
      upcoming_30d_obligations,
      upcoming_30d_income,
      safe_to_spend: total_balance + upcoming_30d_income - upcoming_30d_obligations,
      items,
    };
  },
  async createCategory(input: NewCategory): Promise<Category> {
    if (isTauri()) return invoke("create_category", { input });
    const s = getInitialDemoStore();
    const c: Category = { id: ++s.nextId, ...input, archived: false };
    s.categories.push(c);
    saveDemoStore(s);
    return c;
  },
  async updateCategory(id: number, input: NewCategory): Promise<Category> {
    if (isTauri()) return invoke("update_category", { id, input });
    const s = getInitialDemoStore();
    const c = s.categories.find((x) => x.id === id);
    if (!c) throw new Error("التصنيف غير موجود");
    c.name = input.name;
    c.kind = input.kind;
    c.icon = input.icon;
    c.color = input.color;
    saveDemoStore(s);
    return c;
  },
  async archiveCategory(id: number, archived: boolean): Promise<void> {
    if (isTauri()) return invoke("archive_category", { id, archived });
    const s = getInitialDemoStore();
    const c = s.categories.find((x) => x.id === id);
    if (c) c.archived = archived;
    saveDemoStore(s);
  },
  async updateLoan(id: number, input: NewLoan): Promise<Loan> {
    if (isTauri()) return invoke("update_loan", { id, input });
    const s = getInitialDemoStore();
    const l = s.loans.find((x) => x.id === id);
    if (!l) throw new Error("السجل غير موجود");
    l.person_or_entity = input.person_or_entity;
    l.direction = input.direction;
    l.principal_amount = input.principal_amount;
    l.interest_rate = input.interest_rate;
    l.total_amount = input.principal_amount * (1 + input.interest_rate / 100);
    l.installments_count = Math.max(1, input.installments_count);
    l.start_date = input.start_date;
    l.due_date = input.due_date;
    l.notes = input.notes;
    l.status = l.paid_amount + 0.001 >= l.total_amount ? "paid" : "active";
    saveDemoStore(s);
    return l;
  },
  async updateRecurring(id: number, input: NewRecurringTransaction): Promise<RecurringTransaction> {
    if (isTauri()) return invoke("update_recurring", { id, input });
    const list = await this.listRecurring();
    const s = getInitialDemoStore();
    const r = list.find((x) => x.id === id);
    if (!r) throw new Error("غير موجود");
    const w = s.wallets.find((x) => x.id === input.wallet_id);
    const c = s.categories.find((x) => x.id === input.category_id);
    r.wallet_id = input.wallet_id;
    r.wallet_name = w?.name || "";
    r.category_id = input.category_id;
    r.category_name = c?.name || "غير مصنف";
    r.tx_type = input.tx_type;
    r.amount = input.amount;
    r.description = input.description;
    r.frequency = input.frequency;
    r.next_run_date = input.next_run_date;
    localStorage.setItem("masarifi_demo_recurring", JSON.stringify(list));
    return r;
  },
  async importTransactionsBatch(items: NewTransaction[]): Promise<CsvImportResult> {
    if (isTauri()) return invoke("import_transactions_batch", { items });
    const s = getInitialDemoStore();
    const inserted_ids: number[] = [];
    let skipped_duplicates = 0;
    for (const item of items) {
      const dup = s.transactions.some(
        (t) =>
          t.wallet_id === item.wallet_id &&
          t.tx_date === item.tx_date &&
          Math.abs(t.amount - item.amount) < 0.001 &&
          t.description === item.description
      );
      if (dup) {
        skipped_duplicates++;
        continue;
      }
      const created = await this.createTransaction(item);
      inserted_ids.push(created.id);
    }
    return { inserted_count: inserted_ids.length, skipped_duplicates, inserted_ids };
  },
  async undoImportBatch(ids: number[]): Promise<number> {
    if (isTauri()) return invoke("undo_import_batch", { ids });
    let count = 0;
    for (const id of ids) {
      await this.deleteTransaction(id);
      count++;
    }
    return count;
  },
  async simulateDebtPayoff(
    extraMonthly: number,
    strategy: "avalanche" | "snowball",
    today: string
  ): Promise<DebtPayoffPlan> {
    if (isTauri()) {
      return invoke("simulate_debt_payoff", { extraMonthly, strategy, today });
    }
    const s = getInitialDemoStore();
    const active = s.loans
      .filter((l) => l.status === "active" && l.direction === "owed_by_me")
      .map((l) => ({
        id: l.id,
        name: l.person_or_entity,
        balance: Math.max(0, l.total_amount - l.paid_amount),
        monthlyRate: l.interest_rate / 100 / 12,
        minPayment: Math.max(1, l.total_amount / Math.max(1, l.installments_count)),
        interestPaid: 0,
        paidOffMonth: 0,
      }))
      .filter((l) => l.balance > 0.01);

    if (strategy === "avalanche") {
      active.sort((a, b) => b.monthlyRate - a.monthlyRate);
    } else {
      active.sort((a, b) => a.balance - b.balance);
    }

    let month = 0;
    while (active.some((l) => l.balance > 0.01) && month < 360) {
      month++;
      let extra = Math.max(0, extraMonthly);
      for (const l of active) {
        if (l.balance <= 0.01) continue;
        const interest = l.balance * l.monthlyRate;
        l.balance += interest;
        l.interestPaid += interest;
        const pay = Math.min(l.minPayment, l.balance);
        l.balance -= pay;
        if (l.balance <= 0.01) {
          l.balance = 0;
          l.paidOffMonth = month;
        }
      }
      for (const l of active) {
        if (l.balance <= 0.01 || extra <= 0.01) continue;
        const pay = Math.min(extra, l.balance);
        l.balance -= pay;
        extra -= pay;
        if (l.balance <= 0.01) {
          l.balance = 0;
          l.paidOffMonth = month;
        }
      }
    }

    let total_interest = 0;
    const items = active.map((l) => {
      total_interest += l.interestPaid;
      const d = new Date(today + "T00:00:00");
      d.setMonth(d.getMonth() + Math.max(1, l.paidOffMonth));
      return {
        loan_id: l.id,
        person_or_entity: l.name,
        months_to_payoff: l.paidOffMonth,
        total_interest_paid: l.interestPaid,
        payoff_date: d.toISOString().slice(0, 10),
      };
    });
    return { strategy, extra_monthly: extraMonthly, total_months: month, total_interest, items };
  },
};
