# المساهمة في تطوير ميزانيتي (Contributing)

نرحب بجميع المساهمات!

## خطوات المساهمة
1. افتح Issue أولاً لمناقشة الفكرة أو الإبلاغ عن خطأ.
2. أنشئ Fork للمستودع وفرعاً جديداً (`git checkout -b feat/your-feature`).
3. تأكد من نجاح الاختبارات قبل إرسال الـ Pull Request:
   ```bash
   cargo test --manifest-path src-tauri/core/Cargo.toml
   npx tsc --noEmit
   npm run build
   ```
4. يتم مراجعة كل Pull Request بواسطة مشرف المستودع (`@ahmedswailm`) قبل الدمج.
