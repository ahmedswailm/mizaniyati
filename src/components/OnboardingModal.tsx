import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, Wallet as WalletIcon, X } from "lucide-react";
import { api } from "../api";
import type { AppSettings, Category } from "../types";

export function OnboardingModal({
  settings,
  categories,
  today,
  onComplete,
  onSkip,
}: {
  settings: AppSettings;
  categories: Category[];
  today: string;
  onComplete: () => void;
  onSkip: () => void;
}) {
  const [step, setStep] = useState(1);
  const [userName, setUserName] = useState(settings.user_name || "");
  const [currency, setCurrency] = useState(settings.currency || "ج.م");
  const [walletName, setWalletName] = useState("المحفظة النقدية (كاش)");
  const [walletType, setWalletType] = useState<"cash" | "bank" | "ewallet" | "card">("cash");
  const [walletBalance, setWalletBalance] = useState("0");
  const [incomeAmount, setIncomeAmount] = useState("");
  const [incomeDesc, setIncomeDesc] = useState("الراتب الشهري");

  const finish = async (createIncome: boolean) => {
    await api.updateSettings({
      user_name: userName.trim() || "مستخدم",
      currency,
      onboarding_done: true,
    });
    const w = await api.createWallet({
      name: walletName.trim() || "المحفظة النقدية",
      wallet_type: walletType,
      balance: Number(walletBalance) || 0,
      color: "#10b981",
    });
    if (createIncome && Number(incomeAmount) > 0) {
      const incomeCat = categories.find((c) => c.kind === "income" && !c.archived);
      await api.createRecurring({
        wallet_id: w.id,
        category_id: incomeCat?.id || null,
        tx_type: "income",
        amount: Number(incomeAmount),
        description: incomeDesc.trim() || "دخل شهري",
        frequency: "monthly",
        next_run_date: today,
      });
    }
    onComplete();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal" style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <WalletIcon size={20} color="#10b981" />
            <h3>أهلاً بك في ميزانيتي — الإعداد السريع ({step}/3)</h3>
          </div>
          <button
            className="btn-danger-ghost"
            title="تخطي الإعداد"
            onClick={onSkip}
          >
            <X size={18} />
          </button>
        </div>

        {step === 1 && (
          <div className="form-grid">
            <p style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
              لنضبط بياناتك الأساسية في أقل من دقيقة (بياناتك محفوظة على جهازك فقط).
            </p>
            <div className="field">
              <label>الاسم (اختياري)</label>
              <input
                className="input"
                placeholder="مثال: أحمد"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
              />
            </div>
            <div className="field">
              <label>العملة الأساسية</label>
              <select
                className="select"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                <option value="ج.م">جنيه مصري (ج.م)</option>
                <option value="ر.س">ريال سعودي (ر.س)</option>
                <option value="د.إ">درهم إماراتي (د.إ)</option>
                <option value="د.ك">دينار كويتي (د.ك)</option>
                <option value="$">دولار أمريكي ($)</option>
                <option value="€">يورو (€)</option>
              </select>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
              <button type="button" className="btn" onClick={onSkip}>
                تخطي الآن
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStep(2)}
              >
                <span>التالي</span>
                <ArrowLeft size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="form-grid">
            <p style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
              أضف محفظتك الأولى ورصيدها الحالي لتبدأ التتبع فوراً.
            </p>
            <div className="field">
              <label>اسم المحفظة / الحساب</label>
              <input
                className="input"
                value={walletName}
                onChange={(e) => setWalletName(e.target.value)}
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
                <label>الرصيد الحالي ({currency})</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  value={walletBalance}
                  onChange={(e) => setWalletBalance(e.target.value)}
                />
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
              <button type="button" className="btn" onClick={() => setStep(1)}>
                السابق
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStep(3)}
              >
                <span>التالي</span>
                <ArrowLeft size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="form-grid">
            <p style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
              اختياري: أضف دخلك الشهري الثابت ليُحتسب في توقع السيولة (Safe to Spend).
            </p>
            <div className="form-row">
              <div className="field">
                <label>الوصف</label>
                <input
                  className="input"
                  value={incomeDesc}
                  onChange={(e) => setIncomeDesc(e.target.value)}
                />
              </div>
              <div className="field">
                <label>المبلغ الشهري ({currency})</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  placeholder="اتركه فارغاً للتخطي"
                  value={incomeAmount}
                  onChange={(e) => setIncomeAmount(e.target.value)}
                />
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
              <button type="button" className="btn" onClick={() => setStep(2)}>
                السابق
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => finish(true)}
              >
                <CheckCircle2 size={16} />
                <span>إنهاء وبدء الاستخدام</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
