import React, { useEffect, useState } from "react";
import { Calculator, FileText, Printer } from "lucide-react";
import { api } from "../api";
import type { DashboardSummary, DebtPayoffPlan, Transaction, Wallet } from "../types";

export function ReportsAndPlannerPage({
  month,
  today,
  summary,
  transactions,
  wallets,
  fmt,
}: {
  month: string;
  today: string;
  summary: DashboardSummary | null;
  transactions: Transaction[];
  wallets: Wallet[];
  fmt: (n: number) => string;
}) {
  const [selectedWalletId, setSelectedWalletId] = useState<number | "all">("all");
  const [extraMonthly, setExtraMonthly] = useState("500");
  const [strategy, setStrategy] = useState<"avalanche" | "snowball">("avalanche");
  const [plan, setPlan] = useState<DebtPayoffPlan | null>(null);

  const runSimulation = async () => {
    const res = await api.simulateDebtPayoff(Number(extraMonthly) || 0, strategy, today);
    setPlan(res);
  };

  useEffect(() => {
    runSimulation();
  }, [strategy]);

  const walletTxs = transactions.filter(
    (t) => selectedWalletId === "all" || t.wallet_id === selectedWalletId || t.to_wallet_id === selectedWalletId
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Report & Print Card */}
      <div className="card">
        <div className="card-header no-print">
          <div className="card-title">
            <FileText size={18} color="#10b981" />
            <span>التقرير المالي وكشف المحفظة — {month}</span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <select
              className="select"
              value={selectedWalletId}
              onChange={(e) =>
                setSelectedWalletId(e.target.value === "all" ? "all" : Number(e.target.value))
              }
            >
              <option value="all">جميع المحافظ</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
            <button className="btn btn-primary btn-sm" onClick={() => window.print()}>
              <Printer size={15} />
              <span>طباعة / حفظ PDF</span>
            </button>
          </div>
        </div>

        {summary && (
          <div className="kpi-grid" style={{ marginBottom: 16 }}>
            <div className="kpi-card">
              <div className="kpi-top">دخل الشهر</div>
              <div className="kpi-value" style={{ color: "var(--primary)" }}>
                {fmt(summary.monthly_income)}
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-top">مصاريف الشهر</div>
              <div className="kpi-value" style={{ color: "var(--danger)" }}>
                {fmt(summary.monthly_expense)}
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-top">صافي الادخار</div>
              <div className="kpi-value">{fmt(summary.monthly_savings)}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-top">صافي الثروة</div>
              <div className="kpi-value">{fmt(summary.net_worth)}</div>
            </div>
          </div>
        )}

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
              </tr>
            </thead>
            <tbody>
              {walletTxs.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    لا توجد معاملات في هذه الفترة
                  </td>
                </tr>
              ) : (
                walletTxs.map((t) => (
                  <tr key={t.id}>
                    <td>{t.tx_date}</td>
                    <td>{t.tx_type === "income" ? "دخل" : t.tx_type === "expense" ? "مصروف" : "تحويل"}</td>
                    <td>{t.category_name}</td>
                    <td>{t.wallet_name}</td>
                    <td>{t.description || "-"}</td>
                    <td style={{ fontWeight: 700 }}>{fmt(t.amount)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Debt Payoff Simulator (No-print or printable) */}
      <div className="card">
        <div className="card-header" style={{ flexWrap: "wrap" }}>
          <div className="card-title">
            <Calculator size={18} color="#6366f1" />
            <span>مخطط سداد الديون (محاكاة بدون تعديل البيانات)</span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input
              type="number"
              className="input"
              style={{ width: 150 }}
              placeholder="مبلغ إضافي شهرياً"
              value={extraMonthly}
              onChange={(e) => setExtraMonthly(e.target.value)}
            />
            <select
              className="select"
              value={strategy}
              onChange={(e) => setStrategy(e.target.value as any)}
            >
              <option value="avalanche">الأعلى فائدة أولاً (Avalanche)</option>
              <option value="snowball">الأصغر رصيداً أولاً (Snowball)</option>
            </select>
            <button className="btn btn-indigo btn-sm" onClick={runSimulation}>
              احسب الخطة
            </button>
          </div>
        </div>

        {!plan || plan.items.length === 0 ? (
          <div className="empty-state">لا توجد قروض نشطة عليك لمحاكاة سدادها.</div>
        ) : (
          <>
            <div style={{ display: "flex", gap: 20, marginBottom: 14, fontSize: "0.9rem", flexWrap: "wrap" }}>
              <span>
                المدة الإجمالية للسداد: <strong>{plan.total_months} شهر</strong>
              </span>
              <span>
                إجمالي الفوائد المتوقعة: <strong style={{ color: "var(--warning)" }}>{fmt(plan.total_interest)}</strong>
              </span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>الجهة / القرض</th>
                    <th>الشهور للانتهاء</th>
                    <th>تاريخ السداد المتوقع</th>
                    <th>الفائدة التقديرية</th>
                  </tr>
                </thead>
                <tbody>
                  {plan.items.map((item) => (
                    <tr key={item.loan_id}>
                      <td style={{ fontWeight: 700 }}>{item.person_or_entity}</td>
                      <td>{item.months_to_payoff} شهر</td>
                      <td>{item.payoff_date}</td>
                      <td>{fmt(item.total_interest_paid)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
