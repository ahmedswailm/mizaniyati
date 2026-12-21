import React, { useState } from "react";
import { Download, RotateCcw, Upload, X } from "lucide-react";
import { api } from "../api";
import type { Category, NewTransaction, Wallet } from "../types";

interface ParsedRow {
  line: number;
  tx_date: string;
  tx_type: "expense" | "income";
  amount: number;
  description: string;
  category_name: string;
  error?: string;
}

function parseCsvLine(line: string): string[] {
  const res: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      res.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  res.push(cur.trim());
  return res;
}

export function CsvImportModal({
  wallets,
  categories,
  onClose,
  onImported,
}: {
  wallets: Wallet[];
  categories: Category[];
  onClose: () => void;
  onImported: () => void;
}) {
  const [walletId, setWalletId] = useState<number>(wallets[0]?.id || 1);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [resultMsg, setResultMsg] = useState("");
  const [lastBatchIds, setLastBatchIds] = useState<number[]>([]);

  const downloadTemplate = () => {
    const tpl =
      "\uFEFFالتاريخ,النوع,المبلغ,التصنيف,الوصف\n" +
      "2026-12-15,مصروف,250,طعام ومشروبات,سوبر ماركت\n" +
      "2026-12-01,دخل,15000,الراتب الشهري,راتب الشهر\n";
    const blob = new Blob([tpl], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mizaniyati-import-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const text = (await file.text()).replace(/^\uFEFF/, "");
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const parsed: ParsedRow[] = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i]);
      const dateStr = cols[0] || "";
      const rawType = cols[1] || "";
      const amt = Number(cols[2]);
      const catName = cols[3] || "";
      const desc = cols[4] || "";
      const txType: "expense" | "income" =
        rawType === "دخل" || rawType.toLowerCase() === "income" ? "income" : "expense";
      let error: string | undefined;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) error = "صيغة التاريخ يجب أن تكون YYYY-MM-DD";
      else if (!Number.isFinite(amt) || amt <= 0) error = "المبلغ غير صالح";
      parsed.push({
        line: i + 1,
        tx_date: dateStr,
        tx_type: txType,
        amount: amt,
        description: desc,
        category_name: catName,
        error,
      });
    }
    setRows(parsed);
    setResultMsg("");
  };

  const validRows = rows.filter((r) => !r.error);
  const errorRows = rows.filter((r) => r.error);

  const handleImport = async () => {
    if (errorRows.length > 0) {
      setResultMsg("يرجى تصحيح الصفوف التي بها أخطاء في الملف أولاً (الاستيراد يتم ككتلة واحدة).");
      return;
    }
    const payload: NewTransaction[] = validRows.map((r) => {
      const matchedCat = categories.find(
        (c) => !c.archived && c.kind === r.tx_type && c.name === r.category_name
      );
      return {
        wallet_id: walletId,
        to_wallet_id: null,
        category_id: matchedCat?.id || null,
        tx_type: r.tx_type,
        amount: r.amount,
        description: r.description,
        tx_date: r.tx_date,
      };
    });
    const res = await api.importTransactionsBatch(payload);
    setLastBatchIds(res.inserted_ids);
    setResultMsg(
      `تم استيراد ${res.inserted_count} معاملة بنجاح (تم تخطي ${res.skipped_duplicates} مكررة).`
    );
    onImported();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>استيراد معاملات من ملف CSV</h3>
          <button className="btn-danger-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="form-grid">
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" className="btn btn-sm" onClick={downloadTemplate}>
              <Download size={15} />
              <span>تنزيل قالب CSV</span>
            </button>
            <label className="btn btn-primary btn-sm" style={{ cursor: "pointer" }}>
              <Upload size={15} />
              <span>اختيار ملف CSV</span>
              <input type="file" accept=".csv" style={{ display: "none" }} onChange={handleFile} />
            </label>
            <select
              className="select"
              value={walletId}
              onChange={(e) => setWalletId(Number(e.target.value))}
            >
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  استيراد إلى: {w.name}
                </option>
              ))}
            </select>
          </div>

          {rows.length > 0 && (
            <>
              <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
                إجمالي الصفوف: <strong>{rows.length}</strong> • صالحة:{" "}
                <strong style={{ color: "var(--primary)" }}>{validRows.length}</strong> • أخطاء:{" "}
                <strong style={{ color: "var(--danger)" }}>{errorRows.length}</strong>
              </div>
              <div className="table-wrap" style={{ maxHeight: 240, overflowY: "auto" }}>
                <table>
                  <thead>
                    <tr>
                      <th>سطر</th>
                      <th>التاريخ</th>
                      <th>النوع</th>
                      <th>المبلغ</th>
                      <th>الوصف</th>
                      <th>الحالة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 50).map((r) => (
                      <tr key={r.line}>
                        <td>{r.line}</td>
                        <td>{r.tx_date}</td>
                        <td>{r.tx_type === "income" ? "دخل" : "مصروف"}</td>
                        <td>{Number.isFinite(r.amount) ? r.amount : "-"}</td>
                        <td>{r.description || "-"}</td>
                        <td style={{ color: r.error ? "var(--danger)" : "var(--primary)" }}>
                          {r.error || "جاهز"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                disabled={validRows.length === 0 || errorRows.length > 0}
                onClick={handleImport}
              >
                تأكيد الاستيراد ({validRows.length} صف)
              </button>
            </>
          )}

          {resultMsg && (
            <div className="alert-banner alert-warning">
              <span>{resultMsg}</span>
              {lastBatchIds.length > 0 && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={async () => {
                    const removed = await api.undoImportBatch(lastBatchIds);
                    setLastBatchIds([]);
                    setResultMsg(`تم التراجع وحذف ${removed} معاملة مستوردة.`);
                    onImported();
                  }}
                >
                  <RotateCcw size={14} />
                  <span>تراجع عن الاستيراد</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
