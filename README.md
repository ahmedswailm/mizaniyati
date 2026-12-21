# ميزانيتي (Mizaniyati) 💰📊

تطبيق سطح مكتب متكامل لإدارة **المصاريف الشخصية، الدخل، القروض، الأقساط، المديونية، والميزانيات الشهرية** — مبني باستخدام **Rust + Tauri v2 + SQLite + React + TypeScript**.

## 📸 صور من التطبيق (Screenshots)

### لوحة التحكم الرئيسية (Dashboard)
![لوحة التحكم - ميزانيتي](docs/screenshots/dashboard.png)

### إدارة القروض والمديونية وجدول الأقساط
![القروض والمديونية - ميزانيتي](docs/screenshots/loans.png)

## ✨ المميزات الرئيسية
- **لوحة تحكم شاملة (Dashboard):** إجمالي الأرصدة، دخل ومصاريف الشهر، صافي الثروة، ورسوم بيانية تفاعلية.
- **إدارة المحافظ والحسابات (Multi-Wallets):** كاش، حسابات بنكية، محافظ إلكترونية (فودافون كاش / انستاباي)، وبطاقات ائتمان مع دعم التحويل بين المحافظ.
- **إدارة القروض والمديونية (Loans & Debts):** تتبع القروض والأقساط التي عليك والمستحقات التي لك، حساب الفائدة والأقساط، وربط السداد تلقائياً بالمحافظ.
- **الميزانيات الشهرية والتنبيهات (Budgets & Alerts):** تحديد سقف شهري لكل تصنيف مع تنبيهات ذكية قبل وبعد تجاوز الحد.
- **تصدير التقارير (CSV / Excel):** تصدير المعاملات بترميز UTF-8 BOM لدعم اللغة العربية في Excel بدون مشاكل.
- **واجهة عربية كاملة (RTL):** تصميم داكن عصري وسريع وخفيف على الجهاز.

## 🛠️ التقنيات المستخدمة
- **Backend:** Rust, Tauri v2, SQLite (`rusqlite` bundled), Serde, Chrono
- **Frontend:** React 18, TypeScript, Vite, Lucide Icons
- **CI/CD:** GitHub Actions لبناء ملفات التثبيت لويندوز (`.exe` / `.msi`) تلقائياً.

## 🚀 التشغيل والبناء محلياً
```bash
npm install
npm run tauri dev
```
ولبناء ملف التثبيت لويندوز (`.exe` / `.msi`):
```bash
npm run tauri build
```

## 👨‍💻 المطور والتواصل (Contact)
- **الموقع الرسمي / الداعم (Namehub.io):** [Namehub.io](https://namehub.io)
- **GitHub:** [ahmedswailm](https://github.com/ahmedswailm)
- **Facebook:** [Ahmed Swailm](https://www.facebook.com/share/1JWXoARxr1/)
- **Instagram:** [@ahmedswailm](https://www.instagram.com/ahmedswailm?dmpr=NXU2MDR2dzhvMjk2)
- **X (Twitter):** [@Ahmed_Swailm](https://x.com/Ahmed_Swailm)

## 📄 الحقوق والترخيص (License)
هذا المشروع مرخص تحت رخصة **MIT** — جميع الحقوق محفوظة © 2026 **Ahmed Swailm**. راجع ملف [LICENSE](./LICENSE) للتفاصيل.

---
**الكلمات المفتاحية:** إدارة المصاريف الشخصية، برنامج حسابات، تتبع القروض والأقساط، إدارة الديون، الميزانية الشهرية، تطبيق مصاريف ويندوز، Rust، Tauri، SQLite، Personal Finance، Expense Tracker، Debt Manager، Loan Tracker، Budget App، Arabic RTL Desktop App.
