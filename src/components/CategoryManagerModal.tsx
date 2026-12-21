import React, { useState } from "react";
import { Archive, Pencil, Plus, X } from "lucide-react";
import { api } from "../api";
import type { Category } from "../types";

export function CategoryManagerModal({
  categories,
  onClose,
  onChanged,
}: {
  categories: Category[];
  onClose: () => void;
  onChanged: () => void;
}) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState<"expense" | "income">("expense");
  const [color, setColor] = useState("#10b981");
  const [editId, setEditId] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editId) {
      await api.updateCategory(editId, { name: name.trim(), kind, icon: "tag", color });
      setEditId(null);
    } else {
      await api.createCategory({ name: name.trim(), kind, icon: "tag", color });
    }
    setName("");
    onChanged();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>إدارة التصنيفات</h3>
          <button className="btn-danger-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form className="form-grid" onSubmit={handleSubmit} style={{ marginBottom: 18 }}>
          <div className="form-row">
            <div className="field">
              <label>اسم التصنيف</label>
              <input
                required
                className="input"
                placeholder="مثال: اشتراكات، سفر..."
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="field">
              <label>النوع</label>
              <select
                className="select"
                value={kind}
                onChange={(e) => setKind(e.target.value as any)}
              >
                <option value="expense">مصروف</option>
                <option value="income">دخل</option>
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <input
              type="color"
              className="input"
              style={{ width: 56, height: 38, padding: 3 }}
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              <Plus size={15} />
              <span>{editId ? "حفظ التعديل" : "إضافة تصنيف"}</span>
            </button>
            {editId && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setEditId(null);
                  setName("");
                }}
              >
                إلغاء
              </button>
            )}
          </div>
        </form>

        <div className="table-wrap" style={{ maxHeight: 280, overflowY: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>التصنيف</th>
                <th>النوع</th>
                <th>الحالة</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id} style={{ opacity: c.archived ? 0.55 : 1 }}>
                  <td>
                    <span
                      style={{
                        display: "inline-block",
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: c.color,
                        marginLeft: 8,
                      }}
                    />
                    {c.name}
                  </td>
                  <td>{c.kind === "income" ? "دخل" : "مصروف"}</td>
                  <td>{c.archived ? "مؤرشف" : "نشط"}</td>
                  <td style={{ display: "flex", gap: 4 }}>
                    <button
                      className="btn-danger-ghost"
                      title="تعديل"
                      onClick={() => {
                        setEditId(c.id);
                        setName(c.name);
                        setKind(c.kind);
                        setColor(c.color);
                      }}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      className="btn-danger-ghost"
                      title={c.archived ? "استعادة" : "أرشفة"}
                      onClick={async () => {
                        await api.archiveCategory(c.id, !c.archived);
                        onChanged();
                      }}
                    >
                      <Archive size={14} />
                    </button>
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
