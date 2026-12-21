# ميزانيتي (Mizaniyati) 💰📊

> **ميزانيتي** — مصاريفك وقروضك وديونك في تطبيق ويندوز عربي، بياناتك على جهازك فقط.

تطبيق سطح مكتب متكامل لإدارة **المصاريف الشخصية، الدخل، القروض، الأقساط، المديونية، والميزانيات الشهرية** — مبني باستخدام **Rust + Tauri v2 + SQLite + React + TypeScript**.

## 📸 صور من التطبيق (Screenshots)

### لوحة التحكم الرئيسية (Dashboard)
![لوحة التحكم - ميزانيتي](docs/screenshots/dashboard.png)

### إدارة القروض والمديونية وجدول الأقساط
![القروض والمديونية - ميزانيتي](docs/screenshots/loans.png)

## ⬇️ التحميل والتثبيت على ويندوز
1. حمّل ملف `Mizaniyati_<version>_x64-setup.exe` من صفحة [**Releases**](https://github.com/ahmedswailm/mizaniyati/releases) فقط.
2. عند أول تشغيل قد تظهر رسالة **Windows SmartScreen** ("Windows protected your PC") لأن التطبيق جديد وغير موقّع بعد بشهادة نشر.
3. اضغط **More info** ثم **Run anyway** لإكمال التثبيت.
4. للتحقق من سلامة الملف، قارن بصمته مع ملف `SHA256SUMS.txt` المرفق في نفس الإصدار:
   ```powershell
   Get-FileHash .\Mizaniyati_<version>_x64-setup.exe -Algorithm SHA256
   ```

> Free code signing provided by SignPath.io, certificate by SignPath Foundation.

## ✨ المميزات الرئيسية
- **لوحة تحكم شاملة (Dashboard):** إجمالي الأرصدة، دخل ومصاريف الشهر، صافي الثروة، ورسوم بيانية تفاعلية.
- **إدارة المحافظ والحسابات (Multi-Wallets):** كاش، حسابات بنكية، محافظ إلكترونية (فودافون كاش / انستاباي)، وبطاقات ائتمان مع دعم التحويل بين المحافظ.
- **إدارة القروض والمديونية (Loans & Debts):** تتبع القروض والأقساط التي عليك والمستحقات التي لك، حساب الفائدة والأقساط، جدول الأقساط التفصيلي، وربط السداد تلقائياً بالمحافظ.
- **الفواتير والمعاملات المتكررة (Recurring):** جدولة أسبوعية/شهرية/سنوية للمصاريف والدخل الثابت مع تنفيذ تلقائي للمستحق.
- **الميزانيات الشهرية والتنبيهات (Budgets & Alerts):** تحديد سقف شهري لكل تصنيف مع تنبيهات ذكية قبل وبعد تجاوز الحد.
- **الأمان والنسخ الاحتياطي:** قفل واجهة برقم سري (PIN)، ونسخ احتياطي واستعادة كاملة بصيغة JSON، وتصدير CSV بترميز UTF-8 BOM.
- **واجهة عربية كاملة (RTL):** تصميم داكن عصري وسريع وخفيف على الجهاز.

> راجع [CHANGELOG.md](./CHANGELOG.md) لمعرفة تفاصيل كل تحديث.

## 🛠️ التقنيات المستخدمة
- **Backend:** Rust, Tauri v2, SQLite (`rusqlite` bundled), Serde, Chrono
- **Frontend:** React 18, TypeScript, Vite, Lucide Icons
- **CI/CD:** GitHub Actions لبناء ملف التثبيت لويندوز (`.exe`) والتحقق من الاختبارات.

## 🚀 التشغيل والبناء محلياً
```bash
npm install
npm run tauri dev
```
ولبناء ملف التثبيت لويندوز (`.exe`):
```bash
npm run tauri build
```

## 👨‍💻 المطور والتواصل (Contact)
- **الموقع الرسمي / الداعم (Namehub.io):** [Namehub.io](https://namehub.io)
- **GitHub:** [ahmedswailm](https://github.com/ahmedswailm)
- **Facebook:** [Ahmed Swailm](https://www.facebook.com/share/1JWXoARxr1/)
- **Instagram:** [@ahmedswailm](https://www.instagram.com/ahmedswailm?dmpr=NXU2MDR2dzhvMjk2)
- **X (Twitter):** [@Ahmed_Swailm](https://x.com/Ahmed_Swailm)

## 🔐 سياسة التوقيع الرقمي والخصوصية (Code Signing & Privacy Policy)
Only binaries built by GitHub Actions from tagged releases of this public repository are submitted for signing, and every release requires manual approval before signing. No locally built binaries are signed.
- **Authors:** Ahmed Swailm (`@ahmedswailm`)
- **Reviewers:** Ahmed Swailm (`@ahmedswailm`)
- **Approvers:** Ahmed Swailm (`@ahmedswailm`)
- **Privacy Policy:** راجع [PRIVACY.md](./PRIVACY.md)
- **Attribution:** Free code signing provided by SignPath.io, certificate by SignPath Foundation.

## 📄 الحقوق والترخيص (License)
هذا المشروع مرخص تحت رخصة **MIT** — جميع الحقوق محفوظة © 2026 **Ahmed Swailm**. راجع ملف [LICENSE](./LICENSE) للتفاصيل.

---
**الكلمات المفتاحية:** إدارة المصاريف الشخصية، برنامج حسابات، تتبع القروض والأقساط، إدارة الديون، الميزانية الشهرية، تطبيق مصاريف ويندوز، Rust، Tauri، SQLite، Personal Finance، Expense Tracker، Debt Manager، Loan Tracker، Budget App، Arabic RTL Desktop App.
