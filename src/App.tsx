import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Calendar,
  Copy,
  CreditCard,
  Download,
  FileSpreadsheet,
  HandCoins,
  Landmark,
  LayoutDashboard,
  Lock,
  Pencil,
  PieChart,
  Plus,
  Receipt,
  RefreshCw,
  Settings,
  ShieldCheck,
  Smartphone,
  Tag,
  Trash2,
  TrendingUp,
  Upload,
  Wallet as WalletIcon,
  X,
} from "lucide-react";
import { api } from "./api";
import { CategoryManagerModal } from "./components/CategoryManagerModal";
import { CsvImportModal } from "./components/CsvImportModal";
import { OnboardingModal } from "./components/OnboardingModal";
import { ReportsAndPlannerPage } from "./components/ReportsAndPlannerPage";
import type {
  AppSettings,
  BudgetStatus,
  CashFlowForecast,
  Category,
  DashboardSummary,
  Loan,
  LoanPayment,
  RecurringTransaction,
  Transaction,
  Wallet,
} from "./types";

type Page =
  | "dashboard"
  | "transactions"
  | "recurring"
  | "loans"
  | "wallets"
  | "budgets"
  | "reports"
  | "settings";

function localIsoDate(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const APP_VERSION = "1.3.0";

function isNewerVersion(remoteTag: string, current: string): boolean {
  const clean = (v: string) =>
    v.replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
  const r = clean(remoteTag);
  const c = clean(current);
  for (let i = 0; i < Math.max(r.length, c.length); i++) {
    const rv = r[i] || 0;
    const cv = c[i] || 0;
    if (rv > cv) return true;
    if (rv < cv) return false;
  }
  return false;
}

const TODAY = localIsoDate();
const CURRENT_MONTH = TODAY.slice(0, 7);

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");
  const [month, setMonth] = useState<string>(CURRENT_MONTH);
  const [settings, setSettings] = useState<AppSettings>({
    currency: "ج.م",
    user_name: "",
    onboarding_done: true,
  });
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [recurring, setRecurring] = useState<RecurringTransaction[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [budgets, setBudgets] = useState<BudgetStatus[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [forecast, setForecast] = useState<CashFlowForecast | null>(null);

  // PIN Lock
  const [pinEnabled, setPinEnabled] = useState(false);
  const [locked, setLocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [pinAttempts, setPinAttempts] = useState(0);
  const [pinLockUntil, setPinLockUntil] = useState(0);
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");

  // Filters
  const [txFilterType, setTxFilterType] = useState<string>("all");
  const [txSearch, setTxSearch] = useState<string>("");
  const [loanTab, setLoanTab] = useState<"owed_by_me" | "owed_to_me">("owed_by_me");

  // Modals & Updates
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showCsvImportModal, setShowCsvImportModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showTxModal, setShowTxModal] = useState(false);
  const [editTxTarget, setEditTxTarget] = useState<Transaction | null>(null);
  const [showRecurringModal, setShowRecurringModal] = useState(false);
  const [editRecurringTarget, setEditRecurringTarget] = useState<RecurringTransaction | null>(null);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [editWalletTarget, setEditWalletTarget] = useState<Wallet | null>(null);
  const [showLoanModal, setShowLoanModal] = useState(false);
  const [editLoanTarget, setEditLoanTarget] = useState<Loan | null>(null);
  const [payLoanTarget, setPayLoanTarget] = useState<Loan | null>(null);
  const [historyLoanTarget, setHistoryLoanTarget] = useState<Loan | null>(null);
  const [scheduleLoanTarget, setScheduleLoanTarget] = useState<Loan | null>(null);
  const [loanPayments, setLoanPayments] = useState<LoanPayment[]>([]);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [updateInfo, setUpdateInfo] = useState<{ version: string; url: string } | null>(null);
  const [updateStatus, setUpdateStatus] = useState("");

  const checkForUpdates = async (manual = false) => {
    try {
      if (manual) setUpdateStatus("جاري التحقق من التحديثات...");
      const res = await fetch(
        "https://api.github.com/repos/ahmedswailm/mizaniyati/releases/latest",
        { headers: { Accept: "application/vnd.github+json" } }
      );
      if (!res.ok) throw new Error("fetch failed");
      const data = await res.json();
      const tag = String(data.tag_name || "");
      const url = String(
        data.html_url || "https://github.com/ahmedswailm/mizaniyati/releases/latest"
      );
      if (tag && isNewerVersion(tag, APP_VERSION)) {
        setUpdateInfo({ version: tag, url });
        setUpdateStatus(`يتوفر إصدار جديد: ${tag}`);
      } else {
        setUpdateInfo(null);
        if (manual) setUpdateStatus(`أنت تستخدم أحدث إصدار (v${APP_VERSION})`);
      }
    } catch {
      if (manual) setUpdateStatus("تعذر الاتصال للتحقق من التحديثات");
    }
  };

  const refreshAll = async () => {
    try {
      const [st, ws, cats, txs, recs, lns, bgs, sum, fc, hasP] = await Promise.all([
        api.getSettings(),
        api.listWallets(),
        api.listCategories(),
        api.listTransactions(month),
        api.listRecurring(),
        api.listLoans(),
        api.listBudgets(month),
        api.getDashboardSummary(month),
        api.getCashFlowForecast(TODAY),
        api.hasPin(),
      ]);
      setSettings(st);
      setWallets(ws);
      setCategories(cats);
      setTransactions(txs);
      setRecurring(recs);
      setLoans(lns);
      setBudgets(bgs);
      setSummary(sum);
      setForecast(fc);
      setPinEnabled(hasP);
      if (st.onboarding_done === false && txs.length === 0) {
        setShowOnboarding(true);
      }
    } catch (err: any) {
      setStatusMsg(err?.message || String(err));
    }
  };

  useEffect(() => {
    (async () => {
      const hasP = await api.hasPin();
      if (hasP) {
        setLocked(true);
        setPinEnabled(true);
      } else {
        await api.processDueRecurring(TODAY);
        await refreshAll();
      }
    })();
  }, []);

  useEffect(() => {
    if (!locked) {
      refreshAll();
    }
  }, [month, locked]);

  const fmt = (n: number) =>
    `${n.toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })} ${settings.currency}`;

  const handleExportCsv = async () => {
    const csv = await api.exportTransactionsCsv(month);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `masarifi-${month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredTxs = useMemo(() => {
    return transactions.filter((t) => {
      if (txFilterType !== "all" && t.tx_type !== txFilterType) return false;
      if (
        txSearch &&
        !t.description.includes(txSearch) &&
        !t.category_name.includes(txSearch) &&
        !t.wallet_name.includes(txSearch)
      ) {
        return false;
      }
      return true;
    });
  }, [transactions, txFilterType, txSearch]);

  const filteredLoans = useMemo(
    () => loans.filter((l) => l.direction === loanTab),
    [loans, loanTab]
  );

  const navItems: { id: Page; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "لوحة التحكم", icon: <LayoutDashboard size={19} /> },
    { id: "transactions", label: "المصاريف والدخل", icon: <Receipt size={19} /> },
    { id: "recurring", label: "الفواتير المتكررة", icon: <RefreshCw size={19} /> },
    { id: "loans", label: "القروض والمديونية", icon: <HandCoins size={19} /> },
    { id: "wallets", label: "المحافظ والحسابات", icon: <WalletIcon size={19} /> },
    { id: "budgets", label: "الميزانيات", icon: <PieChart size={19} /> },
    { id: "reports", label: "التقارير ومخطط السداد", icon: <TrendingUp size={19} /> },
    { id: "settings", label: "الإعدادات والحماية", icon: <Settings size={19} /> },
  ];

  const pageMeta: Record<Page, { title: string; sub: string }> = {
    dashboard: {
      title: settings.user_name ? `أهلاً ${settings.user_name} 👋` : "أهلاً بك في ميزانيتي 👋",
      sub: "ملخص وضعك المالي، المصاريف، والقروض لشهر " + month,
    },
    transactions: {
      title: "المصاريف والدخل والتحويلات",
      sub: "سجل جميع معاملاتك اليومية وصدّرها أو استوردها عبر CSV",
    },
    recurring: {
      title: "الفواتير والمعاملات المتكررة",
      sub: "أتمتة الإيجار والاشتراكات والدخل الشهري الثابت",
    },
    loans: {
      title: "إدارة القروض والمديونية",
      sub: "تتبع الأقساط والديون التي عليك والتي لك مع ربط تلقائي بالمحافظ",
    },
    wallets: {
      title: "المحافظ والحسابات البنكية",
      sub: "إدارة الكاش، الحسابات البنكية، والمحافظ الإلكترونية",
    },
    budgets: {
      title: "الميزانيات الشهرية والتنبيهات",
      sub: "حدد سقفاً لكل تصنيف واحصل على تنبيه قبل تجاوزه",
    },
    reports: {
      title: "التقارير المالية ومخطط سداد الديون",
      sub: "كشف حساب، طباعة PDF، ومحاكاة سداد الديون (Avalanche / Snowball)",
    },
    settings: {
      title: "الإعدادات، الأمان، والنسخ الاحتياطي",
      sub: "تخصيص العملة، التصنيفات، قفل التطبيق (PIN)، والنسخ الاحتياطي",
    },
  };

  if (locked) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 20,
        }}
      >
        <div className="card" style={{ width: "100%", maxWidth: 380, textAlign: "center" }}>
          <div
            className="brand-icon"
            style={{ margin: "0 auto 14px", width: 52, height: 52 }}
          >
            <Lock size={24} />
          </div>
          <h2 style={{ marginBottom: 6 }}>ميزانيتي مقفول</h2>
          <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginBottom: 16 }}>
            أدخل الرقم السري (PIN) للمتابعة
          </p>
          <form
            className="form-grid"
            onSubmit={async (e) => {
              e.preventDefault();
              const now = Date.now();
              if (pinLockUntil > now) {
                const secs = Math.ceil((pinLockUntil - now) / 1000);
                setPinError(`محاولات كثيرة خاطئة. انتظر ${secs} ثانية.`);
                return;
              }
              const ok = await api.verifyPin(pinInput);
              if (ok) {
                setLocked(false);
                setPinInput("");
                setPinError("");
                setPinAttempts(0);
                await api.processDueRecurring(TODAY);
                await refreshAll();
              } else {
                const next = pinAttempts + 1;
                setPinAttempts(next);
                if (next >= 5) {
                  setPinLockUntil(Date.now() + 15000);
                  setPinAttempts(0);
                  setPinError("محاولات كثيرة خاطئة. تم الإيقاف لمدة 15 ثانية.");
                } else {
                  setPinError("الرقم السري غير صحيح");
                }
              }
            }}
          >
            <input
              type="password"
              inputMode="numeric"
              className="input"
              placeholder="••••"
              style={{ textAlign: "center", fontSize: "1.2rem", letterSpacing: 6 }}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              autoFocus
            />
            {pinError && (
              <div style={{ color: "var(--danger)", fontSize: "0.82rem" }}>
                {pinError}
              </div>
            )}
            <button type="submit" className="btn btn-primary" style={{ justifyContent: "center" }}>
              فتح التطبيق
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <WalletIcon size={22} />
          </div>
          <div>
            <div className="brand-title">ميزانيتي</div>
            <div className="brand-sub">إدارة مالية ذكية • Rust</div>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? "active" : ""}`}
              onClick={() => setPage(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>
            صافي الثروة الحالية
          </div>
          <div
            style={{
              fontSize: "1.15rem",
              fontWeight: 800,
              color:
                (summary?.net_worth ?? 0) >= 0 ? "var(--primary)" : "var(--danger)",
            }}
          >
            {fmt(summary?.net_worth ?? 0)}
          </div>
          <div style={{ marginTop: 4, fontSize: "0.74rem" }}>
            الرصيد + مستحقاتك - ديونك
          </div>
          <button
            className="btn btn-sm"
            style={{ width: "100%", marginTop: 10, justifyContent: "space-between" }}
            onClick={() => checkForUpdates(true)}
          >
            <span>الإصدار v{APP_VERSION}</span>
            <span style={{ color: updateInfo ? "var(--warning)" : "var(--primary)", fontSize: "0.74rem" }}>
              {updateInfo ? "تحديث متاح!" : "تحقق من التحديث"}
            </span>
          </button>
          {updateStatus && !updateInfo && (
            <div style={{ marginTop: 6, fontSize: "0.72rem", color: "var(--text-muted)" }}>
              {updateStatus}
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-area">
        {updateInfo && (
          <div className="alert-banner alert-warning" style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <RefreshCw size={16} />
              <span>يتوفر إصدار جديد من ميزانيتي ({updateInfo.version})</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <a
                className="btn btn-primary btn-sm"
                href={updateInfo.url}
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: "none" }}
              >
                تحميل التحديث
              </a>
              <button
                className="btn-danger-ghost"
                onClick={() => setUpdateInfo(null)}
              >
                <X size={15} />
              </button>
            </div>
          </div>
        )}
        <header className="topbar">
          <div className="page-title">
            <h1>{pageMeta[page].title}</h1>
            <p>{pageMeta[page].sub}</p>
          </div>
          <div className="topbar-actions">
            <input
              type="month"
              className="input"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            />
            <button className="btn" onClick={() => setShowCsvImportModal(true)}>
              <FileSpreadsheet size={16} />
              <span>استيراد CSV</span>
            </button>
            <button className="btn" onClick={handleExportCsv}>
              <Download size={16} />
              <span>تصدير CSV</span>
            </button>
            <button
              className="btn btn-primary"
              onClick={() => setShowTxModal(true)}
            >
              <Plus size={17} />
              <span>معاملة جديدة</span>
            </button>
          </div>
        </header>

        {/* DASHBOARD */}
        {page === "dashboard" && summary && (
          <>
            {summary.budget_alerts.map((al) => (
              <div
                key={al.id}
                className={`alert-banner ${
                  al.alert_state === "exceeded" ? "alert-exceeded" : "alert-warning"
                }`}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <AlertTriangle size={18} />
                  <span>
                    {al.alert_state === "exceeded"
                      ? `تجاوزت ميزانية "${al.category_name}"! (${Math.round(al.percentage)}%)`
                      : `اقتربت من حد ميزانية "${al.category_name}" (${Math.round(al.percentage)}%)`}
                  </span>
                </div>
                <span>
                  {fmt(al.spent_amount)} / {fmt(al.limit_amount)}
                </span>
              </div>
            ))}

            <div className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-top">
                  <span>إجمالي الأرصدة</span>
                  <div
                    className="kpi-icon"
                    style={{ background: "var(--indigo-soft)", color: "#818cf8" }}
                  >
                    <WalletIcon size={18} />
                  </div>
                </div>
                <div className="kpi-value">{fmt(summary.total_balance)}</div>
                <div className="kpi-sub">في {wallets.length} محافظ وحسابات</div>
              </div>

              <div className="kpi-card">
                <div className="kpi-top">
                  <span>دخل الشهر</span>
                  <div
                    className="kpi-icon"
                    style={{ background: "var(--primary-soft)", color: "var(--primary)" }}
                  >
                    <ArrowDownLeft size={18} />
                  </div>
                </div>
                <div className="kpi-value" style={{ color: "var(--primary)" }}>
                  {fmt(summary.monthly_income)}
                </div>
                <div className="kpi-sub">
                  صافي الادخار: {fmt(summary.monthly_savings)}
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-top">
                  <span>مصاريف الشهر</span>
                  <div
                    className="kpi-icon"
                    style={{ background: "var(--danger-soft)", color: "var(--danger)" }}
                  >
                    <ArrowUpRight size={18} />
                  </div>
                </div>
                <div className="kpi-value" style={{ color: "var(--danger)" }}>
                  {fmt(summary.monthly_expense)}
                </div>
                <div className="kpi-sub">
                  {summary.category_breakdown.length} تصنيفات نشطة
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-top">
                  <span>قروض وديون عليك</span>
                  <div
                    className="kpi-icon"
                    style={{ background: "var(--warning-soft)", color: "var(--warning)" }}
                  >
                    <HandCoins size={18} />
                  </div>
                </div>
                <div className="kpi-value" style={{ color: "var(--warning)" }}>
                  {fmt(summary.total_owed_by_me)}
                </div>
                <div className="kpi-sub">
                  مستحق لك: {fmt(summary.total_owed_to_me)}
                </div>
              </div>
            </div>

            {forecast && (
              <div className="card" style={{ marginBottom: 20 }}>
                <div className="card-header">
                  <div className="card-title">
                    <Calendar size={18} color="#10b981" />
                    <span>توقع السيولة والالتزامات (الـ 30 يوم القادمة)</span>
                  </div>
                  <div style={{ display: "flex", gap: 16, fontSize: "0.86rem", flexWrap: "wrap" }}>
                    <span>
                      الالتزامات القادمة:{" "}
                      <strong style={{ color: "var(--danger)" }}>
                        {fmt(forecast.upcoming_30d_obligations)}
                      </strong>
                    </span>
                    <span>
                      المتاح الآمن للإنفاق:{" "}
                      <strong
                        style={{
                          color:
                            forecast.safe_to_spend >= 0 ? "var(--primary)" : "var(--danger)",
                        }}
                      >
                        {fmt(forecast.safe_to_spend)}
                      </strong>
                    </span>
                  </div>
                </div>
                {forecast.items.length === 0 ? (
                  <div style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
                    لا توجد أقساط أو فواتير متكررة مستحقة خلال الـ 30 يوم القادمة.
                  </div>
                ) : (
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {forecast.items.slice(0, 6).map((item, i) => (
                      <div
                        key={i}
                        style={{
                          padding: "8px 12px",
                          borderRadius: 10,
                          background: "var(--bg-elevated)",
                          border: "1px solid var(--border)",
                          fontSize: "0.84rem",
                        }}
                      >
                        <div style={{ fontWeight: 700 }}>{item.title}</div>
                        <div style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>
                          {item.due_date} •{" "}
                          <span
                            style={{
                              color:
                                item.kind === "recurring_income"
                                  ? "var(--primary)"
                                  : "var(--danger)",
                              fontWeight: 700,
                            }}
                          >
                            {fmt(item.amount)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="grid-2">
              {/* Monthly Trend Chart */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title">
                    <TrendingUp size={18} color="#10b981" />
                    <span>الدخل مقابل المصروفات</span>
                  </div>
                  <div style={{ display: "flex", gap: 14, fontSize: "0.78rem" }}>
                    <span style={{ color: "var(--primary)" }}>● دخل</span>
                    <span style={{ color: "var(--danger)" }}>● مصروف</span>
                  </div>
                </div>
                <div className="bar-chart">
                  {summary.monthly_trend.map((m) => {
                    const maxVal = Math.max(
                      1,
                      ...summary.monthly_trend.flatMap((x) => [x.income, x.expense])
                    );
                    return (
                      <div key={m.month} className="bar-group">
                        <div className="bars-pair">
                          <div
                            className="bar"
                            title={`دخل: ${fmt(m.income)}`}
                            style={{
                              height: `${Math.max(4, (m.income / maxVal) * 155)}px`,
                              background: "var(--primary)",
                            }}
                          />
                          <div
                            className="bar"
                            title={`مصروف: ${fmt(m.expense)}`}
                            style={{
                              height: `${Math.max(4, (m.expense / maxVal) * 155)}px`,
                              background: "var(--danger)",
                            }}
                          />
                        </div>
                        <span className="bar-label">{m.month}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Category Breakdown */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title">
                    <PieChart size={18} color="#6366f1" />
                    <span>توزيع المصاريف حسب التصنيف</span>
                  </div>
                </div>
                {summary.category_breakdown.length === 0 ? (
                  <div className="empty-state">لا توجد مصاريف مسجلة لهذا الشهر</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {summary.category_breakdown.slice(0, 6).map((c) => {
                      const pct =
                        summary.monthly_expense > 0
                          ? (c.total / summary.monthly_expense) * 100
                          : 0;
                      return (
                        <div key={c.category_id}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              fontSize: "0.86rem",
                              marginBottom: 4,
                            }}
                          >
                            <span>{c.category_name}</span>
                            <span style={{ fontWeight: 700 }}>
                              {fmt(c.total)} ({Math.round(pct)}%)
                            </span>
                          </div>
                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{
                                width: `${pct}%`,
                                background: c.color,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <Receipt size={18} />
                  <span>أحدث المعاملات</span>
                </div>
                <button
                  className="btn btn-sm"
                  onClick={() => setPage("transactions")}
                >
                  عرض الكل
                </button>
              </div>
              <TransactionTable
                txs={transactions.slice(0, 5)}
                fmt={fmt}
                onEdit={(t) => setEditTxTarget(t)}
                onDuplicate={(t) =>
                  setEditTxTarget({ ...t, id: 0, tx_date: TODAY })
                }
                onDelete={async (id) => {
                  if (!window.confirm("هل أنت متأكد من حذف هذه المعاملة؟ سيتم عكس أثرها على رصيد المحفظة.")) return;
                  await api.deleteTransaction(id);
                  refreshAll();
                }}
              />
            </div>
          </>
        )}

        {/* TRANSACTIONS */}
        {page === "transactions" && (
          <div className="card">
            <div className="card-header" style={{ flexWrap: "wrap" }}>
              <div className="tabs">
                {[
                  { id: "all", label: "الكل" },
                  { id: "expense", label: "مصاريف" },
                  { id: "income", label: "دخل" },
                  { id: "transfer", label: "تحويلات" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    className={`tab-btn ${txFilterType === tab.id ? "active" : ""}`}
                    onClick={() => setTxFilterType(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className="input"
                placeholder="بحث في الوصف أو التصنيف أو المحفظة..."
                value={txSearch}
                onChange={(e) => setTxSearch(e.target.value)}
                style={{ minWidth: 250 }}
              />
            </div>
            <TransactionTable
              txs={filteredTxs}
              fmt={fmt}
              onEdit={(t) => setEditTxTarget(t)}
              onDuplicate={(t) =>
                setEditTxTarget({ ...t, id: 0, tx_date: TODAY })
              }
              onDelete={async (id) => {
                if (!window.confirm("هل أنت متأكد من حذف هذه المعاملة؟ سيتم عكس أثرها على رصيد المحفظة.")) return;
                await api.deleteTransaction(id);
                refreshAll();
              }}
            />
          </div>
        )}

        {/* RECURRING TRANSACTIONS */}
        {page === "recurring" && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <button
                className="btn"
                onClick={async () => {
                  const count = await api.processDueRecurring(TODAY);
                  setStatusMsg(
                    count > 0
                      ? `تم تنفيذ ${count} معاملة متكررة مستحقة`
                      : "لا توجد معاملات متكررة مستحقة اليوم"
                  );
                  refreshAll();
                }}
              >
                <RefreshCw size={16} />
                <span>تنفيذ المستحق الآن</span>
              </button>
              <button
                className="btn btn-primary"
                onClick={() => setShowRecurringModal(true)}
              >
                <Plus size={17} />
                <span>إضافة فاتورة / معاملة متكررة</span>
              </button>
            </div>
            {statusMsg && (
              <div className="alert-banner alert-warning" style={{ marginBottom: 14 }}>
                <span>{statusMsg}</span>
                <button
                  className="btn-danger-ghost"
                  onClick={() => setStatusMsg("")}
                >
                  <X size={15} />
                </button>
              </div>
            )}
            <div className="card">
              {recurring.length === 0 ? (
                <div className="empty-state">
                  لا توجد معاملات متكررة مضافة بعد
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>الوصف</th>
                        <th>النوع</th>
                        <th>التكرار</th>
                        <th>المحفظة</th>
                        <th>التنفيذ القادم</th>
                        <th>المبلغ</th>
                        <th>الحالة</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {recurring.map((r) => (
                        <tr key={r.id}>
                          <td style={{ fontWeight: 700 }}>{r.description}</td>
                          <td>
                            <span
                              className={`badge ${
                                r.tx_type === "income" ? "badge-income" : "badge-expense"
                              }`}
                            >
                              {r.tx_type === "income" ? "دخل" : "مصروف"}
                            </span>
                          </td>
                          <td>
                            {r.frequency === "weekly"
                              ? "أسبوعي"
                              : r.frequency === "yearly"
                              ? "سنوي"
                              : "شهري"}
                          </td>
                          <td>{r.wallet_name}</td>
                          <td>{r.next_run_date}</td>
                          <td style={{ fontWeight: 700 }}>{fmt(r.amount)}</td>
                          <td>
                            <button
                              className="btn btn-sm"
                              onClick={async () => {
                                await api.toggleRecurring(r.id, !r.active);
                                refreshAll();
                              }}
                            >
                              {r.active ? "نشط" : "متوقف"}
                            </button>
                          </td>
                          <td style={{ display: "flex", gap: 4 }}>
                            <button
                              className="btn-danger-ghost"
                              title="تعديل"
                              onClick={() => setEditRecurringTarget(r)}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              className="btn-danger-ghost"
                              onClick={async () => {
                                if (!window.confirm(`هل تريد حذف المعاملة المتكررة "${r.description}"؟`)) return;
                                await api.deleteRecurring(r.id);
                                refreshAll();
                              }}
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* LOANS & DEBTS */}
        {page === "loans" && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 18,
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <div className="tabs">
                <button
                  className={`tab-btn ${loanTab === "owed_by_me" ? "active" : ""}`}
                  onClick={() => setLoanTab("owed_by_me")}
                >
                  قروض وديون عليك ({loans.filter((l) => l.direction === "owed_by_me").length})
                </button>
                <button
                  className={`tab-btn ${loanTab === "owed_to_me" ? "active" : ""}`}
                  onClick={() => setLoanTab("owed_to_me")}
                >
                  ديون ومستحقات لك ({loans.filter((l) => l.direction === "owed_to_me").length})
                </button>
              </div>
              <button
                className="btn btn-indigo"
                onClick={() => setShowLoanModal(true)}
              >
                <Plus size={17} />
                <span>إضافة قرض / دين</span>
              </button>
            </div>

            {filteredLoans.length === 0 ? (
              <div className="card empty-state">
                لا توجد سجلات في هذا القسم حالياً
              </div>
            ) : (
              <div className="grid-equal">
                {filteredLoans.map((loan) => {
                  const remaining = Math.max(0, loan.total_amount - loan.paid_amount);
                  const pct =
                    loan.total_amount > 0
                      ? Math.min(100, (loan.paid_amount / loan.total_amount) * 100)
                      : 0;
                  const installmentAmt =
                    loan.total_amount / Math.max(1, loan.installments_count);
                  return (
                    <div key={loan.id} className="card">
                      <div className="card-header">
                        <div>
                          <div style={{ fontWeight: 800, fontSize: "1.05rem" }}>
                            {loan.person_or_entity}
                          </div>
                          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                            الاستحقاق: {loan.due_date} • {loan.installments_count} قسط (
                            {fmt(installmentAmt)} / قسط)
                          </div>
                        </div>
                        <span
                          className={`badge ${
                            loan.status === "paid"
                              ? "badge-income"
                              : loan.direction === "owed_by_me"
                              ? "badge-expense"
                              : "badge-warning"
                          }`}
                        >
                          {loan.status === "paid"
                            ? "مسدد بالكامل"
                            : loan.direction === "owed_by_me"
                            ? "التزام عليك"
                            : "مستحق لك"}
                        </span>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(3, 1fr)",
                          gap: 10,
                          marginBottom: 14,
                          padding: 12,
                          borderRadius: 10,
                          background: "var(--bg-elevated)",
                        }}
                      >
                        <div>
                          <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
                            الإجمالي
                          </div>
                          <div style={{ fontWeight: 700 }}>{fmt(loan.total_amount)}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
                            المسدد
                          </div>
                          <div style={{ fontWeight: 700, color: "var(--primary)" }}>
                            {fmt(loan.paid_amount)}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
                            المتبقي
                          </div>
                          <div style={{ fontWeight: 700, color: "var(--danger)" }}>
                            {fmt(remaining)}
                          </div>
                        </div>
                      </div>

                      <div style={{ marginBottom: 12 }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: "0.78rem",
                            marginBottom: 4,
                            color: "var(--text-muted)",
                          }}
                        >
                          <span>نسبة السداد</span>
                          <span>{Math.round(pct)}%</span>
                        </div>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{
                              width: `${pct}%`,
                              background:
                                loan.status === "paid" ? "var(--primary)" : "#6366f1",
                            }}
                          />
                        </div>
                      </div>

                      {loan.notes && (
                        <p
                          style={{
                            fontSize: "0.82rem",
                            color: "var(--text-muted)",
                            marginBottom: 14,
                          }}
                        >
                          {loan.notes}
                        </p>
                      )}

                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {loan.status !== "paid" && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => setPayLoanTarget(loan)}
                          >
                            <HandCoins size={15} />
                            <span>
                              {loan.direction === "owed_by_me"
                                ? "سداد قسط / دفعة"
                                : "تسجيل تحصيل"}
                            </span>
                          </button>
                        )}
                        <button
                          className="btn btn-sm"
                          onClick={async () => {
                            const pays = await api.listLoanPayments(loan.id);
                            setLoanPayments(pays);
                            setHistoryLoanTarget(loan);
                          }}
                        >
                          سجل الدفعات
                        </button>
                        <button
                          className="btn btn-sm"
                          onClick={() => setScheduleLoanTarget(loan)}
                        >
                          <Calendar size={14} />
                          <span>جدول الأقساط</span>
                        </button>
                        <button
                          className="btn btn-sm"
                          onClick={() => setEditLoanTarget(loan)}
                        >
                          <Pencil size={14} />
                          <span>تعديل</span>
                        </button>
                        <button
                          className="btn btn-danger-ghost btn-sm"
                          onClick={async () => {
                            if (!window.confirm(`هل أنت متأكد من حذف سجل "${loan.person_or_entity}" وسجل دفعاته؟`)) return;
                            await api.deleteLoan(loan.id);
                            refreshAll();
                          }}
                          title="حذف"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* WALLETS */}
        {page === "wallets" && (
          <>
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
              <button
                className="btn btn-primary"
                onClick={() => setShowWalletModal(true)}
              >
                <Plus size={17} />
                <span>إضافة محفظة / حساب</span>
              </button>
            </div>
            <div className="grid-3">
              {wallets.map((w) => (
                <div
                  key={w.id}
                  className="card"
                  style={{ borderTop: `4px solid ${w.color}` }}
                >
                  <div className="card-header">
                    <div className="card-title">
                      {w.wallet_type === "bank" ? (
                        <Landmark size={18} color={w.color} />
                      ) : w.wallet_type === "ewallet" ? (
                        <Smartphone size={18} color={w.color} />
                      ) : w.wallet_type === "card" ? (
                        <CreditCard size={18} color={w.color} />
                      ) : (
                        <WalletIcon size={18} color={w.color} />
                      )}
                      <span>{w.name}</span>
                    </div>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button
                        className="btn-danger-ghost"
                        title="تعديل"
                        onClick={() => setEditWalletTarget(w)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="btn-danger-ghost"
                        onClick={async () => {
                          if (!window.confirm(`هل أنت متأكد من حذف محفظة "${w.name}"؟`)) return;
                          try {
                            await api.deleteWallet(w.id);
                            refreshAll();
                          } catch (err: any) {
                            window.alert(err?.message || String(err));
                          }
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div style={{ fontSize: "1.6rem", fontWeight: 800, marginBottom: 6 }}>
                    {fmt(w.balance)}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    {w.wallet_type === "cash"
                      ? "محفظة نقدية"
                      : w.wallet_type === "bank"
                      ? "حساب بنكي"
                      : w.wallet_type === "ewallet"
                      ? "محفظة إلكترونية"
                      : "بطاقة ائتمان"}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* BUDGETS */}
        {page === "budgets" && (
          <>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
              <button className="btn" onClick={() => setShowCategoryModal(true)}>
                <Tag size={16} />
                <span>إدارة التصنيفات</span>
              </button>
              <button
                className="btn"
                onClick={async () => {
                  const [y, m] = month.split("-").map(Number);
                  const prevDate = new Date(y, m - 2, 1);
                  const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;
                  await api.copyBudgetsFromMonth(prevMonth, month);
                  refreshAll();
                }}
              >
                نسخ من الشهر السابق
              </button>
              <button
                className="btn btn-primary"
                onClick={() => setShowBudgetModal(true)}
              >
                <Plus size={17} />
                <span>تعيين ميزانية تصنيف</span>
              </button>
            </div>
            {budgets.length === 0 ? (
              <div className="card empty-state">
                لم تقم بتعيين ميزانيات لهذا الشهر بعد.
              </div>
            ) : (
              <div className="grid-equal">
                {budgets.map((b) => (
                  <div key={b.id} className="card">
                    <div className="card-header">
                      <div className="card-title">
                        <span
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            background: b.category_color,
                          }}
                        />
                        <span>{b.category_name}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span
                          className={`badge ${
                            b.alert_state === "exceeded"
                              ? "badge-expense"
                              : b.alert_state === "warning"
                              ? "badge-warning"
                              : "badge-income"
                          }`}
                        >
                          {Math.round(b.percentage)}%
                        </span>
                        <button
                          className="btn-danger-ghost"
                          onClick={async () => {
                            if (!window.confirm(`هل تريد حذف ميزانية "${b.category_name}"؟`)) return;
                            await api.deleteBudget(b.id);
                            refreshAll();
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.88rem",
                        marginBottom: 8,
                      }}
                    >
                      <span>المصروف: {fmt(b.spent_amount)}</span>
                      <span style={{ color: "var(--text-muted)" }}>
                        الحد: {fmt(b.limit_amount)}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(100, b.percentage)}%`,
                          background:
                            b.alert_state === "exceeded"
                              ? "var(--danger)"
                              : b.alert_state === "warning"
                              ? "var(--warning)"
                              : "var(--primary)",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* REPORTS & DEBT PLANNER */}
        {page === "reports" && (
          <ReportsAndPlannerPage
            month={month}
            today={TODAY}
            summary={summary}
            transactions={transactions}
            wallets={wallets}
            fmt={fmt}
          />
        )}

        {/* SETTINGS & ABOUT */}
        {page === "settings" && (
          <div className="grid-equal">
            <div className="card">
              <div className="card-header">
                <div className="card-title">تفضيلات الحساب</div>
              </div>
              <form
                className="form-grid"
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.updateSettings(settings);
                  refreshAll();
                }}
              >
                <div className="field">
                  <label>الاسم</label>
                  <input
                    className="input"
                    value={settings.user_name}
                    onChange={(e) =>
                      setSettings({ ...settings, user_name: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>العملة الأساسية</label>
                  <select
                    className="select"
                    value={settings.currency}
                    onChange={(e) =>
                      setSettings({ ...settings, currency: e.target.value })
                    }
                  >
                    <option value="ج.م">جنيه مصري (ج.م)</option>
                    <option value="ر.س">ريال سعودي (ر.س)</option>
                    <option value="د.إ">درهم إماراتي (د.إ)</option>
                    <option value="د.ك">دينار كويتي (د.ك)</option>
                    <option value="$">دولار أمريكي ($)</option>
                    <option value="€">يورو (€)</option>
                  </select>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button type="submit" className="btn btn-primary">
                    حفظ الإعدادات
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setShowCategoryModal(true)}
                  >
                    <Tag size={15} />
                    <span>إدارة التصنيفات</span>
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setShowOnboarding(true)}
                  >
                    معالج الإعداد الأول
                  </button>
                </div>
              </form>
            </div>

            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <ShieldCheck size={18} color="#10b981" />
                  <span>قفل التطبيق (PIN)</span>
                </div>
                <span className={`badge ${pinEnabled ? "badge-income" : "badge-warning"}`}>
                  {pinEnabled ? "مُفعّل" : "غير مُفعّل"}
                </span>
              </div>
              <form
                className="form-grid"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newPin.trim()) return;
                  const ok = await api.changePin(pinEnabled ? currentPin : null, newPin.trim());
                  if (!ok) {
                    setStatusMsg("الرقم السري الحالي غير صحيح");
                    return;
                  }
                  setCurrentPin("");
                  setNewPin("");
                  setStatusMsg("تم حفظ الرقم السري لقفل الواجهة بنجاح");
                  refreshAll();
                }}
              >
                {pinEnabled && (
                  <div className="field">
                    <label>الرقم السري الحالي</label>
                    <input
                      type="password"
                      inputMode="numeric"
                      className="input"
                      placeholder="••••"
                      value={currentPin}
                      onChange={(e) => setCurrentPin(e.target.value)}
                    />
                  </div>
                )}
                <div className="field">
                  <label>{pinEnabled ? "الرقم السري الجديد" : "تعيين رقم سري جديد"}</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    className="input"
                    placeholder="مثال: 1234"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                  />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="submit" className="btn btn-primary">
                    <Lock size={15} />
                    <span>{pinEnabled ? "تحديث الـ PIN" : "تفعيل القفل"}</span>
                  </button>
                  {pinEnabled && (
                    <button
                      type="button"
                      className="btn"
                      onClick={async () => {
                        const ok = await api.changePin(currentPin, null);
                        if (!ok) {
                          setStatusMsg("أدخل الرقم السري الحالي أولاً لإلغاء القفل");
                          return;
                        }
                        setCurrentPin("");
                        setStatusMsg("تم إلغاء قفل التطبيق");
                        refreshAll();
                      }}
                    >
                      إلغاء القفل
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="card">
              <div className="card-header">
                <div className="card-title">النسخ الاحتياطي والاستعادة</div>
              </div>
              <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginBottom: 14 }}>
                احفظ نسخة احتياطية كاملة من محافظك ومعاملاتك وقروضك وميزانياتك بصيغة JSON أو استعدها في أي وقت.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button
                  className="btn btn-primary"
                  onClick={async () => {
                    const json = await api.exportBackupJson();
                    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `mizaniyati-backup-${TODAY}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    setStatusMsg("تم تصدير النسخة الاحتياطية بنجاح");
                  }}
                >
                  <Download size={16} />
                  <span>تصدير نسخة احتياطية</span>
                </button>
                <label className="btn" style={{ cursor: "pointer" }}>
                  <Upload size={16} />
                  <span>استعادة من ملف</span>
                  <input
                    type="file"
                    accept=".json"
                    style={{ display: "none" }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      if (!window.confirm("سيتم استبدال جميع البيانات الحالية بمحتوى النسخة الاحتياطية. هل تريد المتابعة؟")) return;
                      try {
                        const text = await file.text();
                        await api.importBackupJson(text);
                        setStatusMsg("تمت استعادة النسخة الاحتياطية بنجاح");
                        refreshAll();
                      } catch (err: any) {
                        setStatusMsg(err?.message || "فشل استيراد النسخة الاحتياطية");
                      }
                    }}
                  />
                </label>
              </div>
              {statusMsg && (
                <div style={{ marginTop: 12, fontSize: "0.84rem", color: "var(--primary)" }}>
                  {statusMsg}
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <div className="card-title">حول التطبيق والحقوق والتواصل</div>
                <span className="badge badge-income">v1.3.0</span>
              </div>
              <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: 14 }}>
                تطبيق <strong>ميزانيتي</strong> لإدارة المصاريف الشخصية والقروض والمديونية،
                مبني بتقنيات Rust و Tauri و SQLite.
              </p>
              <div
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: "var(--bg-elevated)",
                  marginBottom: 16,
                  fontSize: "0.85rem",
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 4 }}>
                  حقوق النشر والترخيص (MIT License)
                </div>
                <div style={{ color: "var(--text-muted)" }}>
                  جميع الحقوق محفوظة © 2026 Ahmed Swailm
                </div>
              </div>
              <div style={{ fontSize: "0.84rem", fontWeight: 700, marginBottom: 10 }}>
                تواصل مع المطور:
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <a
                  className="btn btn-primary btn-sm"
                  href="https://namehub.io"
                  target="_blank"
                  rel="noreferrer"
                  style={{ textDecoration: "none" }}
                >
                  Namehub.io
                </a>
                <a
                  className="btn btn-sm"
                  href="https://github.com/ahmedswailm/mizaniyati"
                  target="_blank"
                  rel="noreferrer"
                  style={{ textDecoration: "none" }}
                >
                  GitHub
                </a>
                <a
                  className="btn btn-sm"
                  href="https://www.facebook.com/share/1JWXoARxr1/"
                  target="_blank"
                  rel="noreferrer"
                  style={{ textDecoration: "none" }}
                >
                  Facebook
                </a>
                <a
                  className="btn btn-sm"
                  href="https://www.instagram.com/ahmedswailm?dmpr=NXU2MDR2dzhvMjk2"
                  target="_blank"
                  rel="noreferrer"
                  style={{ textDecoration: "none" }}
                >
                  Instagram
                </a>
                <a
                  className="btn btn-sm"
                  href="https://x.com/Ahmed_Swailm"
                  target="_blank"
                  rel="noreferrer"
                  style={{ textDecoration: "none" }}
                >
                  X (Twitter)
                </a>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODALS */}
      {(showTxModal || editTxTarget) && (
        <AddTransactionModal
          wallets={wallets}
          categories={categories.filter((c) => !c.archived)}
          initial={editTxTarget || undefined}
          onClose={() => {
            setShowTxModal(false);
            setEditTxTarget(null);
          }}
          onSave={async (data) => {
            if (editTxTarget && editTxTarget.id > 0) {
              await api.updateTransaction(editTxTarget.id, data);
              setEditTxTarget(null);
            } else {
              await api.createTransaction(data);
              setShowTxModal(false);
              setEditTxTarget(null);
            }
            refreshAll();
          }}
        />
      )}

      {(showWalletModal || editWalletTarget) && (
        <AddWalletModal
          initial={editWalletTarget || undefined}
          onClose={() => {
            setShowWalletModal(false);
            setEditWalletTarget(null);
          }}
          onSave={async (data) => {
            if (editWalletTarget) {
              await api.updateWallet(editWalletTarget.id, data);
              setEditWalletTarget(null);
            } else {
              await api.createWallet(data);
              setShowWalletModal(false);
            }
            refreshAll();
          }}
        />
      )}

      {(showLoanModal || editLoanTarget) && (
        <AddLoanModal
          initial={editLoanTarget || undefined}
          onClose={() => {
            setShowLoanModal(false);
            setEditLoanTarget(null);
          }}
          onSave={async (data) => {
            if (editLoanTarget) {
              await api.updateLoan(editLoanTarget.id, data);
              setEditLoanTarget(null);
            } else {
              await api.createLoan(data);
              setShowLoanModal(false);
            }
            refreshAll();
          }}
        />
      )}

      {payLoanTarget && (
        <PayLoanModal
          loan={payLoanTarget}
          wallets={wallets}
          fmt={fmt}
          onClose={() => setPayLoanTarget(null)}
          onSave={async (data) => {
            await api.recordLoanPayment(data);
            setPayLoanTarget(null);
            refreshAll();
          }}
        />
      )}

      {historyLoanTarget && (
        <div className="modal-backdrop" onClick={() => setHistoryLoanTarget(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>سجل دفعات: {historyLoanTarget.person_or_entity}</h3>
              <button
                className="btn-danger-ghost"
                onClick={() => setHistoryLoanTarget(null)}
              >
                <X size={18} />
              </button>
            </div>
            {loanPayments.length === 0 ? (
              <div className="empty-state">لا توجد دفعات مسجلة حتى الآن</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>التاريخ</th>
                    <th>المحفظة</th>
                    <th>المبلغ</th>
                    <th>ملاحظات</th>
                  </tr>
                </thead>
                <tbody>
                  {loanPayments.map((p) => (
                    <tr key={p.id}>
                      <td>{p.payment_date}</td>
                      <td>{p.wallet_name}</td>
                      <td style={{ fontWeight: 700, color: "var(--primary)" }}>
                        {fmt(p.amount)}
                      </td>
                      <td>{p.notes || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {showBudgetModal && (
        <AddBudgetModal
          categories={categories.filter((c) => !c.archived && c.kind === "expense")}
          month={month}
          onClose={() => setShowBudgetModal(false)}
          onSave={async (data) => {
            await api.upsertBudget(data);
            setShowBudgetModal(false);
            refreshAll();
          }}
        />
      )}

      {(showRecurringModal || editRecurringTarget) && (
        <AddRecurringModal
          wallets={wallets}
          categories={categories.filter((c) => !c.archived)}
          initial={editRecurringTarget || undefined}
          onClose={() => {
            setShowRecurringModal(false);
            setEditRecurringTarget(null);
          }}
          onSave={async (data) => {
            if (editRecurringTarget) {
              await api.updateRecurring(editRecurringTarget.id, data);
              setEditRecurringTarget(null);
            } else {
              await api.createRecurring(data);
              setShowRecurringModal(false);
            }
            refreshAll();
          }}
        />
      )}

      {showOnboarding && (
        <OnboardingModal
          settings={settings}
          categories={categories}
          today={TODAY}
          onComplete={() => {
            setShowOnboarding(false);
            refreshAll();
          }}
          onSkip={async () => {
            await api.updateSettings({ ...settings, onboarding_done: true });
            setShowOnboarding(false);
            refreshAll();
          }}
        />
      )}

      {showCsvImportModal && (
        <CsvImportModal
          wallets={wallets}
          categories={categories}
          onClose={() => setShowCsvImportModal(false)}
          onImported={() => refreshAll()}
        />
      )}

      {showCategoryModal && (
        <CategoryManagerModal
          categories={categories}
          onClose={() => setShowCategoryModal(false)}
          onChanged={() => refreshAll()}
        />
      )}

      {scheduleLoanTarget && (
        <LoanScheduleModal
          loan={scheduleLoanTarget}
          fmt={fmt}
          onClose={() => setScheduleLoanTarget(null)}
        />
      )}
    </div>
  );
}

function AddRecurringModal({
  wallets,
  categories,
  initial,
  onClose,
  onSave,
}: {
  wallets: Wallet[];
  categories: Category[];
  initial?: RecurringTransaction;
  onClose: () => void;
  onSave: (data: any) => void;
}) {
  const [txType, setTxType] = useState<"expense" | "income">(initial?.tx_type || "expense");
  const [walletId, setWalletId] = useState<number>(initial?.wallet_id || wallets[0]?.id || 1);
  const filteredCats = categories.filter((c) => c.kind === txType);
  const [categoryId, setCategoryId] = useState<number>(
    initial?.category_id || filteredCats[0]?.id || 1
  );
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [description, setDescription] = useState(initial?.description || "");
  const [frequency, setFrequency] = useState<"weekly" | "monthly" | "yearly">(
    initial?.frequency || "monthly"
  );
  const [nextRunDate, setNextRunDate] = useState(initial?.next_run_date || TODAY);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{initial ? "تعديل المعاملة المتكررة" : "إضافة معاملة متكررة"}</h3>
          <button className="btn-danger-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            onSave({
              wallet_id: walletId,
              category_id: categoryId,
              tx_type: txType,
              amount: Number(amount),
              description,
              frequency,
              next_run_date: nextRunDate,
            });
          }}
        >
          <div className="form-row">
            <div className="field">
              <label>النوع</label>
              <select
                className="select"
                value={txType}
                onChange={(e) => setTxType(e.target.value as any)}
              >
                <option value="expense">مصروف</option>
                <option value="income">دخل</option>
              </select>
            </div>
            <div className="field">
              <label>التكرار</label>
              <select
                className="select"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as any)}
              >
                <option value="weekly">أسبوعي</option>
                <option value="monthly">شهري</option>
                <option value="yearly">سنوي</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="field">
              <label>المبلغ</label>
              <input
                type="number"
                required
                step="0.01"
                className="input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="field">
              <label>تاريخ التنفيذ القادم</label>
              <input
                type="date"
                required
                className="input"
                value={nextRunDate}
                onChange={(e) => setNextRunDate(e.target.value)}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="field">
              <label>المحفظة</label>
              <select
                className="select"
                value={walletId}
                onChange={(e) => setWalletId(Number(e.target.value))}
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>التصنيف</label>
              <select
                className="select"
                value={categoryId}
                onChange={(e) => setCategoryId(Number(e.target.value))}
              >
                {filteredCats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label>الوصف</label>
            <input
              required
              className="input"
              placeholder="مثال: إيجار، راتب، إنترنت..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            حفظ المعاملة المتكررة
          </button>
        </form>
      </div>
    </div>
  );
}

function LoanScheduleModal({
  loan,
  fmt,
  onClose,
}: {
  loan: Loan;
  fmt: (n: number) => string;
  onClose: () => void;
}) {
  const count = Math.max(1, loan.installments_count);
  const perInstallment = loan.total_amount / count;
  const rows = Array.from({ length: count }, (_, idx) => {
    const d = new Date(loan.start_date + "T00:00:00");
    d.setMonth(d.getMonth() + idx + 1);
    const dateStr = d.toISOString().slice(0, 10);
    const coveredByPaid = loan.paid_amount + 0.01 >= perInstallment * (idx + 1);
    const status = coveredByPaid
      ? "مدفوع"
      : dateStr < TODAY
      ? "متأخر"
      : "قادم";
    return { num: idx + 1, dateStr, amount: perInstallment, status };
  });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>جدول الأقساط: {loan.person_or_entity}</h3>
          <button className="btn-danger-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>تاريخ الاستحقاق</th>
                <th>قيمة القسط</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.num}>
                  <td>{r.num}</td>
                  <td>{r.dateStr}</td>
                  <td style={{ fontWeight: 700 }}>{fmt(r.amount)}</td>
                  <td>
                    <span
                      className={`badge ${
                        r.status === "مدفوع"
                          ? "badge-income"
                          : r.status === "متأخر"
                          ? "badge-expense"
                          : "badge-warning"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function TransactionTable({
  txs,
  fmt,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  txs: Transaction[];
  fmt: (n: number) => string;
  onEdit: (tx: Transaction) => void;
  onDuplicate: (tx: Transaction) => void;
  onDelete: (id: number) => void;
}) {
  if (txs.length === 0) {
    return <div className="empty-state">لا توجد معاملات مطابقة</div>;
  }
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>التاريخ</th>
            <th>النوع</th>
            <th>التصنيف</th>
            <th>المحفظة</th>
            <th>الوصف</th>
            <th>المبلغ</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {txs.map((t) => (
            <tr key={t.id}>
              <td>{t.tx_date}</td>
              <td>
                <span
                  className={`badge ${
                    t.tx_type === "income"
                      ? "badge-income"
                      : t.tx_type === "expense"
                      ? "badge-expense"
                      : "badge-transfer"
                  }`}
                >
                  {t.tx_type === "income"
                    ? "دخل"
                    : t.tx_type === "expense"
                    ? "مصروف"
                    : "تحويل"}
                </span>
              </td>
              <td>{t.category_name}</td>
              <td>
                {t.wallet_name}
                {t.to_wallet_name ? ` ← ${t.to_wallet_name}` : ""}
              </td>
              <td style={{ color: "var(--text-muted)" }}>{t.description || "-"}</td>
              <td
                style={{
                  fontWeight: 700,
                  color:
                    t.tx_type === "income"
                      ? "var(--primary)"
                      : t.tx_type === "expense"
                      ? "var(--danger)"
                      : "#818cf8",
                }}
              >
                {t.tx_type === "income" ? "+" : t.tx_type === "expense" ? "-" : ""}
                {fmt(t.amount)}
              </td>
              <td style={{ display: "flex", gap: 4 }}>
                <button className="btn-danger-ghost" title="نسخ" onClick={() => onDuplicate(t)}>
                  <Copy size={14} />
                </button>
                <button className="btn-danger-ghost" title="تعديل" onClick={() => onEdit(t)}>
                  <Pencil size={15} />
                </button>
                <button className="btn-danger-ghost" title="حذف" onClick={() => onDelete(t.id)}>
                  <Trash2 size={15} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AddTransactionModal({
  wallets,
  categories,
  initial,
  onClose,
  onSave,
}: {
  wallets: Wallet[];
  categories: Category[];
  initial?: Transaction;
  onClose: () => void;
  onSave: (data: any) => void;
}) {
  const [txType, setTxType] = useState<"expense" | "income" | "transfer">(
    initial?.tx_type || "expense"
  );
  const [walletId, setWalletId] = useState<number>(initial?.wallet_id || wallets[0]?.id || 1);
  const [toWalletId, setToWalletId] = useState<number>(
    initial?.to_wallet_id || wallets[1]?.id || wallets[0]?.id || 1
  );
  const filteredCats = categories.filter((c) => c.kind === txType);
  const [categoryId, setCategoryId] = useState<number>(
    initial?.category_id || filteredCats[0]?.id || 1
  );
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [description, setDescription] = useState(initial?.description || "");
  const [txDate, setTxDate] = useState(initial?.tx_date || TODAY);

  useEffect(() => {
    if (initial && initial.tx_type === txType && initial.category_id) return;
    const first = categories.find((c) => c.kind === txType);
    if (first) setCategoryId(first.id);
  }, [txType, categories]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{initial ? "تعديل المعاملة" : "إضافة معاملة جديدة"}</h3>
          <button className="btn-danger-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            if (!Number(amount)) return;
            onSave({
              wallet_id: walletId,
              to_wallet_id: txType === "transfer" ? toWalletId : null,
              category_id: txType === "transfer" ? null : categoryId,
              tx_type: txType,
              amount: Number(amount),
              description,
              tx_date: txDate,
            });
          }}
        >
          <div className="tabs" style={{ width: "100%", justifyContent: "space-between" }}>
            <button
              type="button"
              className={`tab-btn ${txType === "expense" ? "active" : ""}`}
              style={{ flex: 1 }}
              onClick={() => setTxType("expense")}
            >
              مصروف
            </button>
            <button
              type="button"
              className={`tab-btn ${txType === "income" ? "active" : ""}`}
              style={{ flex: 1 }}
              onClick={() => setTxType("income")}
            >
              دخل
            </button>
            <button
              type="button"
              className={`tab-btn ${txType === "transfer" ? "active" : ""}`}
              style={{ flex: 1 }}
              onClick={() => setTxType("transfer")}
            >
              <ArrowLeftRight size={14} style={{ marginLeft: 4 }} />
              تحويل
            </button>
          </div>

          <div className="form-row">
            <div className="field">
              <label>المبلغ</label>
              <input
                type="number"
                step="0.01"
                required
                className="input"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="field">
              <label>التاريخ</label>
              <input
                type="date"
                required
                className="input"
                value={txDate}
                onChange={(e) => setTxDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label>{txType === "transfer" ? "من محفظة" : "المحفظة"}</label>
              <select
                className="select"
                value={walletId}
                onChange={(e) => setWalletId(Number(e.target.value))}
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
            {txType === "transfer" ? (
              <div className="field">
                <label>إلى محفظة</label>
                <select
                  className="select"
                  value={toWalletId}
                  onChange={(e) => setToWalletId(Number(e.target.value))}
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="field">
                <label>التصنيف</label>
                <select
                  className="select"
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                >
                  {filteredCats.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="field">
            <label>ملاحظات / وصف</label>
            <input
              className="input"
              placeholder="مثال: فاتورة كهرباء، سوبر ماركت..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary">
            حفظ المعاملة
          </button>
        </form>
      </div>
    </div>
  );
}

function AddWalletModal({
  initial,
  onClose,
  onSave,
}: {
  initial?: Wallet;
  onClose: () => void;
  onSave: (data: any) => void;
}) {
  const [name, setName] = useState(initial?.name || "");
  const [walletType, setWalletType] = useState<"cash" | "bank" | "ewallet" | "card">(
    initial?.wallet_type || "cash"
  );
  const [balance, setBalance] = useState(initial ? String(initial.balance) : "0");
  const [color, setColor] = useState(initial?.color || "#10b981");

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{initial ? "تعديل المحفظة / الحساب" : "إضافة محفظة / حساب جديد"}</h3>
          <button className="btn-danger-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            onSave({
              name,
              wallet_type: walletType,
              balance: Number(balance) || 0,
              color,
            });
          }}
        >
          <div className="field">
            <label>اسم المحفظة / الحساب</label>
            <input
              required
              className="input"
              placeholder="مثال: حساب البنك الأهلي، انستاباي..."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="form-row">
            <div className="field">
              <label>النوع</label>
              <select
                className="select"
                value={walletType}
                onChange={(e) => setWalletType(e.target.value as any)}
              >
                <option value="cash">كاش</option>
                <option value="bank">حساب بنكي</option>
                <option value="ewallet">محفظة إلكترونية</option>
                <option value="card">بطاقة ائتمان</option>
              </select>
            </div>
            <div className="field">
              <label>الرصيد الافتتاحي</label>
              <input
                type="number"
                step="0.01"
                className="input"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label>اللون المميز</label>
            <input
              type="color"
              className="input"
              style={{ height: 42, padding: 4 }}
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            إضافة المحفظة
          </button>
        </form>
      </div>
    </div>
  );
}

function AddLoanModal({
  initial,
  onClose,
  onSave,
}: {
  initial?: Loan;
  onClose: () => void;
  onSave: (data: any) => void;
}) {
  const [person, setPerson] = useState(initial?.person_or_entity || "");
  const [direction, setDirection] = useState<"owed_by_me" | "owed_to_me">(
    initial?.direction || "owed_by_me"
  );
  const [principal, setPrincipal] = useState(initial ? String(initial.principal_amount) : "");
  const [interest, setInterest] = useState(initial ? String(initial.interest_rate) : "0");
  const [installments, setInstallments] = useState(
    initial ? String(initial.installments_count) : "1"
  );
  const [startDate, setStartDate] = useState(initial?.start_date || TODAY);
  const [dueDate, setDueDate] = useState(initial?.due_date || TODAY);
  const [notes, setNotes] = useState(initial?.notes || "");

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{initial ? "تعديل القرض / الدين" : "تسجيل قرض أو دين جديد"}</h3>
          <button className="btn-danger-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            onSave({
              person_or_entity: person,
              direction,
              principal_amount: Number(principal),
              interest_rate: Number(interest) || 0,
              installments_count: Number(installments) || 1,
              start_date: startDate,
              due_date: dueDate,
              notes,
            });
          }}
        >
          <div className="field">
            <label>الجهة أو الشخص</label>
            <input
              required
              className="input"
              placeholder="مثال: البنك، أحمد محمد، شركة تقسيط..."
              value={person}
              onChange={(e) => setPerson(e.target.value)}
            />
          </div>
          <div className="field">
            <label>النوع</label>
            <select
              className="select"
              value={direction}
              onChange={(e) => setDirection(e.target.value as any)}
            >
              <option value="owed_by_me">قرض / دين عليك</option>
              <option value="owed_to_me">دين / مستحق لك عند الغير</option>
            </select>
          </div>
          <div className="form-row">
            <div className="field">
              <label>المبلغ الأصلي</label>
              <input
                type="number"
                required
                step="0.01"
                className="input"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
              />
            </div>
            <div className="field">
              <label>نسبة الفائدة (%)</label>
              <input
                type="number"
                step="0.1"
                className="input"
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="field">
              <label>عدد الأقساط</label>
              <input
                type="number"
                min={1}
                className="input"
                value={installments}
                onChange={(e) => setInstallments(e.target.value)}
              />
            </div>
            <div className="field">
              <label>تاريخ الاستحقاق النهائي</label>
              <input
                type="date"
                className="input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label>ملاحظات</label>
            <input
              className="input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            حفظ السجل
          </button>
        </form>
      </div>
    </div>
  );
}

function PayLoanModal({
  loan,
  wallets,
  fmt,
  onClose,
  onSave,
}: {
  loan: Loan;
  wallets: Wallet[];
  fmt: (n: number) => string;
  onClose: () => void;
  onSave: (data: any) => void;
}) {
  const remaining = Math.max(0, loan.total_amount - loan.paid_amount);
  const suggested = Math.min(
    remaining,
    loan.total_amount / Math.max(1, loan.installments_count)
  );
  const [amount, setAmount] = useState(suggested.toFixed(2));
  const [walletId, setWalletId] = useState(wallets[0]?.id || 1);
  const [paymentDate, setPaymentDate] = useState(TODAY);
  const [notes, setNotes] = useState("");

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            {loan.direction === "owed_by_me" ? "سداد دفعة: " : "تحصيل دفعة: "}
            {loan.person_or_entity}
          </h3>
          <button className="btn-danger-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: 14 }}>
          المتبقي الحالي: <strong>{fmt(remaining)}</strong> — سيتم تحديث رصيد المحفظة
          وتسجيل معاملة تلقائياً.
        </p>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            onSave({
              loan_id: loan.id,
              wallet_id: walletId,
              amount: Number(amount),
              payment_date: paymentDate,
              notes,
            });
          }}
        >
          <div className="form-row">
            <div className="field">
              <label>مبلغ الدفعة</label>
              <input
                type="number"
                step="0.01"
                required
                className="input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="field">
              <label>التاريخ</label>
              <input
                type="date"
                required
                className="input"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label>المحفظة المستخدمة</label>
            <select
              className="select"
              value={walletId}
              onChange={(e) => setWalletId(Number(e.target.value))}
            >
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({fmt(w.balance)})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>ملاحظات</label>
            <input
              className="input"
              placeholder="مثال: القسط الشهري"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            تأكيد العملية
          </button>
        </form>
      </div>
    </div>
  );
}

function AddBudgetModal({
  categories,
  month,
  onClose,
  onSave,
}: {
  categories: Category[];
  month: string;
  onClose: () => void;
  onSave: (data: any) => void;
}) {
  const [catId, setCatId] = useState(categories[0]?.id || 1);
  const [limit, setLimit] = useState("2000");
  const [threshold, setThreshold] = useState("80");

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>تعيين ميزانية شهر {month}</h3>
          <button className="btn-danger-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            onSave({
              category_id: catId,
              month,
              limit_amount: Number(limit),
              alert_threshold: Number(threshold),
            });
          }}
        >
          <div className="field">
            <label>التصنيف</label>
            <select
              className="select"
              value={catId}
              onChange={(e) => setCatId(Number(e.target.value))}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <div className="field">
              <label>الحد الأقصى الشهري</label>
              <input
                type="number"
                required
                className="input"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
              />
            </div>
            <div className="field">
              <label>نسبة التنبيه (%)</label>
              <input
                type="number"
                min={10}
                max={100}
                className="input"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">
            حفظ الميزانية
          </button>
        </form>
      </div>
    </div>
  );
}
