use chrono::Local;
use rusqlite::{params, Connection, Result as SqlResult};
use serde::{Deserialize, Serialize};
use std::path::Path;
use std::sync::Mutex;

pub struct AppState {
    pub db: Mutex<Connection>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Wallet {
    pub id: i64,
    pub name: String,
    pub wallet_type: String, // "cash" | "bank" | "ewallet" | "card"
    pub balance: f64,
    pub color: String,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NewWallet {
    pub name: String,
    pub wallet_type: String,
    pub balance: f64,
    pub color: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Category {
    pub id: i64,
    pub name: String,
    pub kind: String, // "expense" | "income"
    pub icon: String,
    pub color: String,
    #[serde(default)]
    pub archived: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NewCategory {
    pub name: String,
    pub kind: String,
    pub icon: String,
    pub color: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Transaction {
    pub id: i64,
    pub wallet_id: i64,
    pub wallet_name: String,
    pub to_wallet_id: Option<i64>,
    pub to_wallet_name: Option<String>,
    pub category_id: Option<i64>,
    pub category_name: String,
    pub category_color: String,
    pub tx_type: String, // "expense" | "income" | "transfer"
    pub amount: f64,
    pub description: String,
    pub tx_date: String,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NewTransaction {
    pub wallet_id: i64,
    pub to_wallet_id: Option<i64>,
    pub category_id: Option<i64>,
    pub tx_type: String,
    pub amount: f64,
    pub description: String,
    pub tx_date: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Loan {
    pub id: i64,
    pub person_or_entity: String,
    pub direction: String, // "owed_by_me" | "owed_to_me"
    pub principal_amount: f64,
    pub interest_rate: f64,
    pub total_amount: f64,
    pub paid_amount: f64,
    pub installments_count: i64,
    pub start_date: String,
    pub due_date: String,
    pub status: String, // "active" | "paid"
    pub notes: String,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NewLoan {
    pub person_or_entity: String,
    pub direction: String,
    pub principal_amount: f64,
    pub interest_rate: f64,
    pub installments_count: i64,
    pub start_date: String,
    pub due_date: String,
    pub notes: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LoanPayment {
    pub id: i64,
    pub loan_id: i64,
    pub wallet_id: i64,
    pub wallet_name: String,
    pub amount: f64,
    pub payment_date: String,
    pub notes: String,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NewLoanPayment {
    pub loan_id: i64,
    pub wallet_id: i64,
    pub amount: f64,
    pub payment_date: String,
    pub notes: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BudgetStatus {
    pub id: i64,
    pub category_id: i64,
    pub category_name: String,
    pub category_color: String,
    pub month: String,
    pub limit_amount: f64,
    pub spent_amount: f64,
    pub alert_threshold: f64,
    pub percentage: f64,
    pub alert_state: String, // "ok" | "warning" | "exceeded"
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpsertBudget {
    pub category_id: i64,
    pub month: String,
    pub limit_amount: f64,
    pub alert_threshold: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CategoryBreakdown {
    pub category_id: i64,
    pub category_name: String,
    pub color: String,
    pub total: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MonthlyTrend {
    pub month: String,
    pub income: f64,
    pub expense: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DashboardSummary {
    pub total_balance: f64,
    pub monthly_income: f64,
    pub monthly_expense: f64,
    pub monthly_savings: f64,
    pub total_owed_by_me: f64,
    pub total_owed_to_me: f64,
    pub net_worth: f64,
    pub category_breakdown: Vec<CategoryBreakdown>,
    pub monthly_trend: Vec<MonthlyTrend>,
    pub budget_alerts: Vec<BudgetStatus>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppSettings {
    pub currency: String,
    pub user_name: String,
    #[serde(default)]
    pub onboarding_done: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CsvImportResult {
    pub inserted_count: usize,
    pub skipped_duplicates: usize,
    pub inserted_ids: Vec<i64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DebtPayoffItem {
    pub loan_id: i64,
    pub person_or_entity: String,
    pub months_to_payoff: i64,
    pub total_interest_paid: f64,
    pub payoff_date: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DebtPayoffPlan {
    pub strategy: String, // "avalanche" | "snowball"
    pub extra_monthly: f64,
    pub total_months: i64,
    pub total_interest: f64,
    pub items: Vec<DebtPayoffItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecurringTransaction {
    pub id: i64,
    pub wallet_id: i64,
    pub wallet_name: String,
    pub category_id: Option<i64>,
    pub category_name: String,
    pub tx_type: String, // "expense" | "income"
    pub amount: f64,
    pub description: String,
    pub frequency: String, // "weekly" | "monthly" | "yearly"
    pub next_run_date: String,
    pub active: bool,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NewRecurringTransaction {
    pub wallet_id: i64,
    pub category_id: Option<i64>,
    pub tx_type: String,
    pub amount: f64,
    pub description: String,
    pub frequency: String,
    pub next_run_date: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BudgetRow {
    pub id: i64,
    pub category_id: i64,
    pub month: String,
    pub limit_amount: f64,
    pub alert_threshold: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BackupPayload {
    pub version: String,
    pub exported_at: String,
    pub settings: AppSettings,
    pub wallets: Vec<Wallet>,
    pub categories: Vec<Category>,
    pub transactions: Vec<Transaction>,
    pub loans: Vec<Loan>,
    #[serde(default)]
    pub loan_payments: Vec<LoanPayment>,
    #[serde(default)]
    pub budgets: Vec<BudgetRow>,
    #[serde(default)]
    pub recurring_transactions: Vec<RecurringTransaction>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpcomingObligation {
    pub title: String,
    pub kind: String, // "installment" | "recurring_expense" | "recurring_income"
    pub due_date: String,
    pub amount: f64,
    pub source_id: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CashFlowForecast {
    pub total_balance: f64,
    pub upcoming_30d_obligations: f64,
    pub upcoming_30d_income: f64,
    pub safe_to_spend: f64,
    pub items: Vec<UpcomingObligation>,
}

pub fn init_db(path: &Path) -> SqlResult<Connection> {
    let conn = Connection::open(path)?;
    setup_schema(&conn)?;
    seed_defaults(&conn)?;
    Ok(conn)
}

pub fn init_in_memory() -> SqlResult<Connection> {
    let conn = Connection::open_in_memory()?;
    setup_schema(&conn)?;
    seed_defaults(&conn)?;
    Ok(conn)
}

fn setup_schema(conn: &Connection) -> SqlResult<()> {
    conn.execute_batch(
        "
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS wallets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            wallet_type TEXT NOT NULL,
            balance REAL NOT NULL DEFAULT 0,
            color TEXT NOT NULL DEFAULT '#10b981',
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            kind TEXT NOT NULL,
            icon TEXT NOT NULL DEFAULT 'tag',
            color TEXT NOT NULL DEFAULT '#6366f1'
        );

        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            wallet_id INTEGER NOT NULL,
            to_wallet_id INTEGER,
            category_id INTEGER,
            tx_type TEXT NOT NULL,
            amount REAL NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            tx_date TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE,
            FOREIGN KEY (to_wallet_id) REFERENCES wallets(id) ON DELETE SET NULL,
            FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS loans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            person_or_entity TEXT NOT NULL,
            direction TEXT NOT NULL,
            principal_amount REAL NOT NULL,
            interest_rate REAL NOT NULL DEFAULT 0,
            total_amount REAL NOT NULL,
            paid_amount REAL NOT NULL DEFAULT 0,
            installments_count INTEGER NOT NULL DEFAULT 1,
            start_date TEXT NOT NULL,
            due_date TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'active',
            notes TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS loan_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            loan_id INTEGER NOT NULL,
            wallet_id INTEGER NOT NULL,
            amount REAL NOT NULL,
            payment_date TEXT NOT NULL,
            notes TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL,
            FOREIGN KEY (loan_id) REFERENCES loans(id) ON DELETE CASCADE,
            FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS budgets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category_id INTEGER NOT NULL,
            month TEXT NOT NULL,
            limit_amount REAL NOT NULL,
            alert_threshold REAL NOT NULL DEFAULT 80.0,
            UNIQUE(category_id, month),
            FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS recurring_transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            wallet_id INTEGER NOT NULL,
            category_id INTEGER,
            tx_type TEXT NOT NULL,
            amount REAL NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            frequency TEXT NOT NULL,
            next_run_date TEXT NOT NULL,
            active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL,
            FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE,
            FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
        );

        CREATE INDEX IF NOT EXISTS idx_tx_date_cat ON transactions(tx_date, category_id);
        CREATE INDEX IF NOT EXISTS idx_loan_pay_loan ON loan_payments(loan_id);
        ",
    )?;

    let user_version: i64 = conn.query_row("PRAGMA user_version", [], |r| r.get(0))?;
    if user_version < 1 {
        let has_col: bool = conn
            .prepare("PRAGMA table_info(transactions)")?
            .query_map([], |r| r.get::<_, String>(1))?
            .filter_map(Result::ok)
            .any(|c| c == "loan_payment_id");
        if !has_col {
            conn.execute(
                "ALTER TABLE transactions ADD COLUMN loan_payment_id INTEGER",
                [],
            )?;
        }
        conn.execute("PRAGMA user_version = 1", [])?;
    }
    if user_version < 2 {
        let has_arch: bool = conn
            .prepare("PRAGMA table_info(categories)")?
            .query_map([], |r| r.get::<_, String>(1))?
            .filter_map(Result::ok)
            .any(|c| c == "archived");
        if !has_arch {
            conn.execute(
                "ALTER TABLE categories ADD COLUMN archived INTEGER NOT NULL DEFAULT 0",
                [],
            )?;
        }
        // Existing users upgrading from v1.2.x skip onboarding automatically
        let tx_count: i64 = conn
            .query_row("SELECT COUNT(*) FROM transactions", [], |r| r.get(0))
            .unwrap_or(0);
        if tx_count > 0 {
            conn.execute(
                "INSERT OR IGNORE INTO settings (key, value) VALUES ('onboarding_done', 'true')",
                [],
            )?;
        }
        conn.execute("PRAGMA user_version = 2", [])?;
    }
    Ok(())
}

fn seed_defaults(conn: &Connection) -> SqlResult<()> {
    let settings_count: i64 =
        conn.query_row("SELECT COUNT(*) FROM settings", [], |r| r.get(0))?;
    if settings_count == 0 {
        conn.execute(
            "INSERT INTO settings (key, value) VALUES ('currency', 'ج.م'), ('user_name', ''), ('onboarding_done', 'false')",
            [],
        )?;
    }

    let cat_count: i64 =
        conn.query_row("SELECT COUNT(*) FROM categories", [], |r| r.get(0))?;
    if cat_count == 0 {
        let default_cats = [
            ("طعام ومشروبات", "expense", "utensils", "#f97316"),
            ("مواصلات وبنزين", "expense", "car", "#3b82f6"),
            ("سكن وإيجار", "expense", "home", "#8b5cf6"),
            ("فواتير وكهرباء", "expense", "zap", "#eab308"),
            ("صحة وعلاج", "expense", "heart", "#ef4444"),
            ("تسوق وملابس", "expense", "shopping-bag", "#ec4899"),
            ("تعليم وتطوير", "expense", "book", "#06b6d4"),
            ("ترفيه وخروجات", "expense", "gamepad", "#14b8a6"),
            ("أقساط وسداد ديون", "expense", "landmark", "#64748b"),
            ("مصاريف أخرى", "expense", "tag", "#94a3b8"),
            ("الراتب الشهري", "income", "briefcase", "#10b981"),
            ("عمل حر / إضافي", "income", "laptop", "#22c55e"),
            ("أرباح واستثمار", "income", "trending-up", "#059669"),
            ("تحصيل دين", "income", "coins", "#84cc16"),
            ("دخل آخر", "income", "plus-circle", "#14b8a6"),
        ];
        for (name, kind, icon, color) in default_cats {
            conn.execute(
                "INSERT INTO categories (name, kind, icon, color) VALUES (?1, ?2, ?3, ?4)",
                params![name, kind, icon, color],
            )?;
        }
    }

    let wallet_count: i64 =
        conn.query_row("SELECT COUNT(*) FROM wallets", [], |r| r.get(0))?;
    if wallet_count == 0 {
        let now = Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
        conn.execute(
            "INSERT INTO wallets (name, wallet_type, balance, color, created_at) VALUES (?1, ?2, ?3, ?4, ?5)",
            params!["المحفظة النقدية (كاش)", "cash", 0.0, "#10b981", now],
        )?;
        conn.execute(
            "INSERT INTO wallets (name, wallet_type, balance, color, created_at) VALUES (?1, ?2, ?3, ?4, ?5)",
            params!["الحساب البنكي", "bank", 0.0, "#3b82f6", now],
        )?;
    }

    Ok(())
}

// --- Settings ---
pub fn get_settings(conn: &Connection) -> SqlResult<AppSettings> {
    let currency: String = conn
        .query_row(
            "SELECT value FROM settings WHERE key = 'currency'",
            [],
            |r| r.get(0),
        )
        .unwrap_or_else(|_| "ج.م".to_string());
    let user_name: String = conn
        .query_row(
            "SELECT value FROM settings WHERE key = 'user_name'",
            [],
            |r| r.get(0),
        )
        .unwrap_or_default();
    let onboarding_done: bool = conn
        .query_row(
            "SELECT value FROM settings WHERE key = 'onboarding_done'",
            [],
            |r| r.get::<_, String>(0),
        )
        .map(|v| v == "true")
        .unwrap_or(false);
    Ok(AppSettings {
        currency,
        user_name,
        onboarding_done,
    })
}

pub fn update_settings(conn: &Connection, settings: AppSettings) -> SqlResult<AppSettings> {
    conn.execute(
        "INSERT OR REPLACE INTO settings (key, value) VALUES ('currency', ?1)",
        params![settings.currency],
    )?;
    conn.execute(
        "INSERT OR REPLACE INTO settings (key, value) VALUES ('user_name', ?1)",
        params![settings.user_name],
    )?;
    conn.execute(
        "INSERT OR REPLACE INTO settings (key, value) VALUES ('onboarding_done', ?1)",
        params![if settings.onboarding_done { "true" } else { "false" }],
    )?;
    get_settings(conn)
}

// --- Wallets ---
pub fn list_wallets(conn: &Connection) -> SqlResult<Vec<Wallet>> {
    let mut stmt = conn.prepare(
        "SELECT id, name, wallet_type, balance, color, created_at FROM wallets ORDER BY id ASC",
    )?;
    let rows = stmt.query_map([], |row| {
        Ok(Wallet {
            id: row.get(0)?,
            name: row.get(1)?,
            wallet_type: row.get(2)?,
            balance: row.get(3)?,
            color: row.get(4)?,
            created_at: row.get(5)?,
        })
    })?;
    rows.collect()
}

pub fn create_wallet(conn: &Connection, input: NewWallet) -> SqlResult<Wallet> {
    let now = Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
    conn.execute(
        "INSERT INTO wallets (name, wallet_type, balance, color, created_at) VALUES (?1, ?2, ?3, ?4, ?5)",
        params![input.name, input.wallet_type, input.balance, input.color, now],
    )?;
    let id = conn.last_insert_rowid();
    conn.query_row(
        "SELECT id, name, wallet_type, balance, color, created_at FROM wallets WHERE id = ?1",
        params![id],
        |row| {
            Ok(Wallet {
                id: row.get(0)?,
                name: row.get(1)?,
                wallet_type: row.get(2)?,
                balance: row.get(3)?,
                color: row.get(4)?,
                created_at: row.get(5)?,
            })
        },
    )
}

pub fn update_wallet(conn: &Connection, id: i64, input: NewWallet) -> SqlResult<Wallet> {
    conn.execute(
        "UPDATE wallets SET name = ?1, wallet_type = ?2, balance = ?3, color = ?4 WHERE id = ?5",
        params![input.name, input.wallet_type, input.balance, input.color, id],
    )?;
    conn.query_row(
        "SELECT id, name, wallet_type, balance, color, created_at FROM wallets WHERE id = ?1",
        params![id],
        |row| {
            Ok(Wallet {
                id: row.get(0)?,
                name: row.get(1)?,
                wallet_type: row.get(2)?,
                balance: row.get(3)?,
                color: row.get(4)?,
                created_at: row.get(5)?,
            })
        },
    )
}

pub fn delete_wallet(conn: &Connection, id: i64) -> SqlResult<()> {
    let tx_count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM transactions WHERE wallet_id = ?1 OR to_wallet_id = ?1",
        params![id],
        |r| r.get(0),
    )?;
    let pay_count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM loan_payments WHERE wallet_id = ?1",
        params![id],
        |r| r.get(0),
    )?;
    let rec_count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM recurring_transactions WHERE wallet_id = ?1",
        params![id],
        |r| r.get(0),
    )?;
    if tx_count > 0 || pay_count > 0 || rec_count > 0 {
        return Err(rusqlite::Error::InvalidParameterName(
            "لا يمكن حذف المحفظة لأنها مرتبطة بمعاملات أو دفعات سابقة".into(),
        ));
    }
    conn.execute("DELETE FROM wallets WHERE id = ?1", params![id])?;
    Ok(())
}

// --- Categories ---
pub fn list_categories(conn: &Connection) -> SqlResult<Vec<Category>> {
    let mut stmt = conn.prepare(
        "SELECT id, name, kind, icon, color, archived FROM categories ORDER BY archived ASC, kind ASC, id ASC",
    )?;
    let rows = stmt.query_map([], |row| {
        let arch: i64 = row.get(5)?;
        Ok(Category {
            id: row.get(0)?,
            name: row.get(1)?,
            kind: row.get(2)?,
            icon: row.get(3)?,
            color: row.get(4)?,
            archived: arch != 0,
        })
    })?;
    rows.collect()
}

pub fn create_category(conn: &Connection, input: NewCategory) -> SqlResult<Category> {
    if input.name.trim().is_empty() {
        return Err(rusqlite::Error::InvalidParameterName(
            "اسم التصنيف مطلوب".into(),
        ));
    }
    conn.execute(
        "INSERT INTO categories (name, kind, icon, color, archived) VALUES (?1, ?2, ?3, ?4, 0)",
        params![input.name.trim(), input.kind, input.icon, input.color],
    )?;
    let id = conn.last_insert_rowid();
    conn.query_row(
        "SELECT id, name, kind, icon, color, archived FROM categories WHERE id = ?1",
        params![id],
        |row| {
            let arch: i64 = row.get(5)?;
            Ok(Category {
                id: row.get(0)?,
                name: row.get(1)?,
                kind: row.get(2)?,
                icon: row.get(3)?,
                color: row.get(4)?,
                archived: arch != 0,
            })
        },
    )
}

pub fn update_category(conn: &Connection, id: i64, input: NewCategory) -> SqlResult<Category> {
    if input.name.trim().is_empty() {
        return Err(rusqlite::Error::InvalidParameterName(
            "اسم التصنيف مطلوب".into(),
        ));
    }
    conn.execute(
        "UPDATE categories SET name = ?1, kind = ?2, icon = ?3, color = ?4 WHERE id = ?5",
        params![input.name.trim(), input.kind, input.icon, input.color, id],
    )?;
    conn.query_row(
        "SELECT id, name, kind, icon, color, archived FROM categories WHERE id = ?1",
        params![id],
        |row| {
            let arch: i64 = row.get(5)?;
            Ok(Category {
                id: row.get(0)?,
                name: row.get(1)?,
                kind: row.get(2)?,
                icon: row.get(3)?,
                color: row.get(4)?,
                archived: arch != 0,
            })
        },
    )
}

pub fn archive_category(conn: &Connection, id: i64, archived: bool) -> SqlResult<()> {
    conn.execute(
        "UPDATE categories SET archived = ?1 WHERE id = ?2",
        params![if archived { 1 } else { 0 }, id],
    )?;
    Ok(())
}

// --- Transactions ---
pub fn list_transactions(conn: &Connection, month: Option<&str>) -> SqlResult<Vec<Transaction>> {
    let sql = "
        SELECT
            t.id,
            t.wallet_id,
            w1.name AS wallet_name,
            t.to_wallet_id,
            w2.name AS to_wallet_name,
            t.category_id,
            COALESCE(c.name, CASE WHEN t.tx_type = 'transfer' THEN 'تحويل بين المحافظ' ELSE 'غير مصنف' END) AS category_name,
            COALESCE(c.color, '#64748b') AS category_color,
            t.tx_type,
            t.amount,
            t.description,
            t.tx_date,
            t.created_at
        FROM transactions t
        JOIN wallets w1 ON t.wallet_id = w1.id
        LEFT JOIN wallets w2 ON t.to_wallet_id = w2.id
        LEFT JOIN categories c ON t.category_id = c.id
        WHERE (?1 IS NULL OR substr(t.tx_date, 1, 7) = ?1)
        ORDER BY t.tx_date DESC, t.id DESC
    ";
    let mut stmt = conn.prepare(sql)?;
    let rows = stmt.query_map(params![month], |row| {
        Ok(Transaction {
            id: row.get(0)?,
            wallet_id: row.get(1)?,
            wallet_name: row.get(2)?,
            to_wallet_id: row.get(3)?,
            to_wallet_name: row.get(4)?,
            category_id: row.get(5)?,
            category_name: row.get(6)?,
            category_color: row.get(7)?,
            tx_type: row.get(8)?,
            amount: row.get(9)?,
            description: row.get(10)?,
            tx_date: row.get(11)?,
            created_at: row.get(12)?,
        })
    })?;
    rows.collect()
}

pub fn create_transaction(conn: &mut Connection, input: NewTransaction) -> SqlResult<Transaction> {
    if input.amount <= 0.0 {
        return Err(rusqlite::Error::InvalidParameterName(
            "المبلغ يجب أن يكون أكبر من صفر".into(),
        ));
    }
    let now = Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
    let tx = conn.transaction()?;

    tx.execute(
        "INSERT INTO transactions (wallet_id, to_wallet_id, category_id, tx_type, amount, description, tx_date, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        params![
            input.wallet_id,
            input.to_wallet_id,
            input.category_id,
            input.tx_type,
            input.amount,
            input.description,
            input.tx_date,
            now
        ],
    )?;
    let tx_id = tx.last_insert_rowid();

    match input.tx_type.as_str() {
        "expense" => {
            tx.execute(
                "UPDATE wallets SET balance = balance - ?1 WHERE id = ?2",
                params![input.amount, input.wallet_id],
            )?;
        }
        "income" => {
            tx.execute(
                "UPDATE wallets SET balance = balance + ?1 WHERE id = ?2",
                params![input.amount, input.wallet_id],
            )?;
        }
        "transfer" => {
            let to_id = input.to_wallet_id.ok_or_else(|| {
                rusqlite::Error::InvalidParameterName("يجب تحديد المحفظة المحول إليها".into())
            })?;
            if to_id == input.wallet_id {
                return Err(rusqlite::Error::InvalidParameterName(
                    "لا يمكن التحويل لنفس المحفظة".into(),
                ));
            }
            tx.execute(
                "UPDATE wallets SET balance = balance - ?1 WHERE id = ?2",
                params![input.amount, input.wallet_id],
            )?;
            tx.execute(
                "UPDATE wallets SET balance = balance + ?1 WHERE id = ?2",
                params![input.amount, to_id],
            )?;
        }
        _ => {}
    }

    tx.commit()?;

    let items = list_transactions(conn, None)?;
    items
        .into_iter()
        .find(|t| t.id == tx_id)
        .ok_or(rusqlite::Error::QueryReturnedNoRows)
}

pub fn delete_transaction(conn: &mut Connection, id: i64) -> SqlResult<()> {
    let tx = conn.transaction()?;
    let (wallet_id, to_wallet_id, tx_type, amount, loan_payment_id): (
        i64,
        Option<i64>,
        String,
        f64,
        Option<i64>,
    ) = tx.query_row(
        "SELECT wallet_id, to_wallet_id, tx_type, amount, loan_payment_id FROM transactions WHERE id = ?1",
        params![id],
        |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?, r.get(4)?)),
    )?;

    match tx_type.as_str() {
        "expense" => {
            tx.execute(
                "UPDATE wallets SET balance = balance + ?1 WHERE id = ?2",
                params![amount, wallet_id],
            )?;
        }
        "income" => {
            tx.execute(
                "UPDATE wallets SET balance = balance - ?1 WHERE id = ?2",
                params![amount, wallet_id],
            )?;
        }
        "transfer" => {
            tx.execute(
                "UPDATE wallets SET balance = balance + ?1 WHERE id = ?2",
                params![amount, wallet_id],
            )?;
            if let Some(to_id) = to_wallet_id {
                tx.execute(
                    "UPDATE wallets SET balance = balance - ?1 WHERE id = ?2",
                    params![amount, to_id],
                )?;
            }
        }
        _ => {}
    }

    if let Some(lp_id) = loan_payment_id {
        if let Ok((loan_id, lp_amount)) = tx.query_row(
            "SELECT loan_id, amount FROM loan_payments WHERE id = ?1",
            params![lp_id],
            |r| Ok((r.get::<_, i64>(0)?, r.get::<_, f64>(1)?)),
        ) {
            tx.execute("DELETE FROM loan_payments WHERE id = ?1", params![lp_id])?;
            tx.execute(
                "UPDATE loans SET paid_amount = MAX(0.0, paid_amount - ?1), status = 'active' WHERE id = ?2",
                params![lp_amount, loan_id],
            )?;
        }
    }

    tx.execute("DELETE FROM transactions WHERE id = ?1", params![id])?;
    tx.commit()?;
    Ok(())
}

pub fn update_transaction(
    conn: &mut Connection,
    id: i64,
    input: NewTransaction,
) -> SqlResult<Transaction> {
    if input.amount <= 0.0 {
        return Err(rusqlite::Error::InvalidParameterName(
            "المبلغ يجب أن يكون أكبر من صفر".into(),
        ));
    }
    let tx = conn.transaction()?;
    let (old_wallet_id, old_to_wallet_id, old_tx_type, old_amount): (
        i64,
        Option<i64>,
        String,
        f64,
    ) = tx.query_row(
        "SELECT wallet_id, to_wallet_id, tx_type, amount FROM transactions WHERE id = ?1",
        params![id],
        |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?)),
    )?;

    // Reverse old balance effect
    match old_tx_type.as_str() {
        "expense" => {
            tx.execute(
                "UPDATE wallets SET balance = balance + ?1 WHERE id = ?2",
                params![old_amount, old_wallet_id],
            )?;
        }
        "income" => {
            tx.execute(
                "UPDATE wallets SET balance = balance - ?1 WHERE id = ?2",
                params![old_amount, old_wallet_id],
            )?;
        }
        "transfer" => {
            tx.execute(
                "UPDATE wallets SET balance = balance + ?1 WHERE id = ?2",
                params![old_amount, old_wallet_id],
            )?;
            if let Some(to_id) = old_to_wallet_id {
                tx.execute(
                    "UPDATE wallets SET balance = balance - ?1 WHERE id = ?2",
                    params![old_amount, to_id],
                )?;
            }
        }
        _ => {}
    }

    // Apply new balance effect
    match input.tx_type.as_str() {
        "expense" => {
            tx.execute(
                "UPDATE wallets SET balance = balance - ?1 WHERE id = ?2",
                params![input.amount, input.wallet_id],
            )?;
        }
        "income" => {
            tx.execute(
                "UPDATE wallets SET balance = balance + ?1 WHERE id = ?2",
                params![input.amount, input.wallet_id],
            )?;
        }
        "transfer" => {
            let to_id = input.to_wallet_id.ok_or_else(|| {
                rusqlite::Error::InvalidParameterName("يجب تحديد المحفظة المحول إليها".into())
            })?;
            if to_id == input.wallet_id {
                return Err(rusqlite::Error::InvalidParameterName(
                    "لا يمكن التحويل لنفس المحفظة".into(),
                ));
            }
            tx.execute(
                "UPDATE wallets SET balance = balance - ?1 WHERE id = ?2",
                params![input.amount, input.wallet_id],
            )?;
            tx.execute(
                "UPDATE wallets SET balance = balance + ?1 WHERE id = ?2",
                params![input.amount, to_id],
            )?;
        }
        _ => {}
    }

    tx.execute(
        "UPDATE transactions SET wallet_id = ?1, to_wallet_id = ?2, category_id = ?3, tx_type = ?4, amount = ?5, description = ?6, tx_date = ?7 WHERE id = ?8",
        params![
            input.wallet_id,
            input.to_wallet_id,
            input.category_id,
            input.tx_type,
            input.amount,
            input.description,
            input.tx_date,
            id
        ],
    )?;
    tx.commit()?;

    let items = list_transactions(conn, None)?;
    items
        .into_iter()
        .find(|t| t.id == id)
        .ok_or(rusqlite::Error::QueryReturnedNoRows)
}

// --- Loans & Debts ---
pub fn list_loans(conn: &Connection) -> SqlResult<Vec<Loan>> {
    let mut stmt = conn.prepare(
        "SELECT id, person_or_entity, direction, principal_amount, interest_rate, total_amount, paid_amount, installments_count, start_date, due_date, status, notes, created_at
         FROM loans ORDER BY status ASC, due_date ASC, id DESC",
    )?;
    let rows = stmt.query_map([], |row| {
        Ok(Loan {
            id: row.get(0)?,
            person_or_entity: row.get(1)?,
            direction: row.get(2)?,
            principal_amount: row.get(3)?,
            interest_rate: row.get(4)?,
            total_amount: row.get(5)?,
            paid_amount: row.get(6)?,
            installments_count: row.get(7)?,
            start_date: row.get(8)?,
            due_date: row.get(9)?,
            status: row.get(10)?,
            notes: row.get(11)?,
            created_at: row.get(12)?,
        })
    })?;
    rows.collect()
}

pub fn create_loan(conn: &Connection, input: NewLoan) -> SqlResult<Loan> {
    let now = Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
    let total_amount = input.principal_amount * (1.0 + input.interest_rate / 100.0);
    conn.execute(
        "INSERT INTO loans (person_or_entity, direction, principal_amount, interest_rate, total_amount, paid_amount, installments_count, start_date, due_date, status, notes, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, 0.0, ?6, ?7, ?8, 'active', ?9, ?10)",
        params![
            input.person_or_entity,
            input.direction,
            input.principal_amount,
            input.interest_rate,
            total_amount,
            input.installments_count.max(1),
            input.start_date,
            input.due_date,
            input.notes,
            now
        ],
    )?;
    let id = conn.last_insert_rowid();
    conn.query_row(
        "SELECT id, person_or_entity, direction, principal_amount, interest_rate, total_amount, paid_amount, installments_count, start_date, due_date, status, notes, created_at FROM loans WHERE id = ?1",
        params![id],
        |row| {
            Ok(Loan {
                id: row.get(0)?,
                person_or_entity: row.get(1)?,
                direction: row.get(2)?,
                principal_amount: row.get(3)?,
                interest_rate: row.get(4)?,
                total_amount: row.get(5)?,
                paid_amount: row.get(6)?,
                installments_count: row.get(7)?,
                start_date: row.get(8)?,
                due_date: row.get(9)?,
                status: row.get(10)?,
                notes: row.get(11)?,
                created_at: row.get(12)?,
            })
        },
    )
}

pub fn update_loan(conn: &Connection, id: i64, input: NewLoan) -> SqlResult<Loan> {
    let paid_amount: f64 = conn.query_row(
        "SELECT paid_amount FROM loans WHERE id = ?1",
        params![id],
        |r| r.get(0),
    )?;
    let total_amount = input.principal_amount * (1.0 + input.interest_rate / 100.0);
    let status = if paid_amount + 0.001 >= total_amount {
        "paid"
    } else {
        "active"
    };
    conn.execute(
        "UPDATE loans SET person_or_entity = ?1, direction = ?2, principal_amount = ?3, interest_rate = ?4, total_amount = ?5, installments_count = ?6, start_date = ?7, due_date = ?8, status = ?9, notes = ?10 WHERE id = ?11",
        params![
            input.person_or_entity,
            input.direction,
            input.principal_amount,
            input.interest_rate,
            total_amount,
            input.installments_count.max(1),
            input.start_date,
            input.due_date,
            status,
            input.notes,
            id
        ],
    )?;
    conn.query_row(
        "SELECT id, person_or_entity, direction, principal_amount, interest_rate, total_amount, paid_amount, installments_count, start_date, due_date, status, notes, created_at FROM loans WHERE id = ?1",
        params![id],
        |row| {
            Ok(Loan {
                id: row.get(0)?,
                person_or_entity: row.get(1)?,
                direction: row.get(2)?,
                principal_amount: row.get(3)?,
                interest_rate: row.get(4)?,
                total_amount: row.get(5)?,
                paid_amount: row.get(6)?,
                installments_count: row.get(7)?,
                start_date: row.get(8)?,
                due_date: row.get(9)?,
                status: row.get(10)?,
                notes: row.get(11)?,
                created_at: row.get(12)?,
            })
        },
    )
}

pub fn delete_loan(conn: &Connection, id: i64) -> SqlResult<()> {
    conn.execute("DELETE FROM loans WHERE id = ?1", params![id])?;
    Ok(())
}

pub fn list_loan_payments(conn: &Connection, loan_id: i64) -> SqlResult<Vec<LoanPayment>> {
    let mut stmt = conn.prepare(
        "SELECT lp.id, lp.loan_id, lp.wallet_id, w.name, lp.amount, lp.payment_date, lp.notes, lp.created_at
         FROM loan_payments lp
         JOIN wallets w ON lp.wallet_id = w.id
         WHERE lp.loan_id = ?1
         ORDER BY lp.payment_date DESC, lp.id DESC",
    )?;
    let rows = stmt.query_map(params![loan_id], |row| {
        Ok(LoanPayment {
            id: row.get(0)?,
            loan_id: row.get(1)?,
            wallet_id: row.get(2)?,
            wallet_name: row.get(3)?,
            amount: row.get(4)?,
            payment_date: row.get(5)?,
            notes: row.get(6)?,
            created_at: row.get(7)?,
        })
    })?;
    rows.collect()
}

pub fn record_loan_payment(conn: &mut Connection, input: NewLoanPayment) -> SqlResult<Loan> {
    if input.amount <= 0.0 {
        return Err(rusqlite::Error::InvalidParameterName(
            "مبلغ السداد يجب أن يكون أكبر من صفر".into(),
        ));
    }
    let now = Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
    let tx = conn.transaction()?;

    let (person, direction, total_amount, paid_amount): (String, String, f64, f64) = tx.query_row(
        "SELECT person_or_entity, direction, total_amount, paid_amount FROM loans WHERE id = ?1",
        params![input.loan_id],
        |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?)),
    )?;

    let remaining = (total_amount - paid_amount).max(0.0);
    if remaining <= 0.001 {
        return Err(rusqlite::Error::InvalidParameterName(
            "هذا القرض مسدد بالكامل بالفعل".into(),
        ));
    }
    if input.amount > remaining + 0.01 {
        return Err(rusqlite::Error::InvalidParameterName(
            "مبلغ السداد يتجاوز المتبقي على القرض".into(),
        ));
    }

    tx.execute(
        "INSERT INTO loan_payments (loan_id, wallet_id, amount, payment_date, notes, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        params![
            input.loan_id,
            input.wallet_id,
            input.amount,
            input.payment_date,
            input.notes,
            now
        ],
    )?;
    let lp_id = tx.last_insert_rowid();

    let new_paid = paid_amount + input.amount;
    let new_status = if new_paid + 0.001 >= total_amount {
        "paid"
    } else {
        "active"
    };

    tx.execute(
        "UPDATE loans SET paid_amount = ?1, status = ?2 WHERE id = ?3",
        params![new_paid, new_status, input.loan_id],
    )?;

    // Also update wallet balance and record a transaction
    let (tx_type, desc, cat_name) = if direction == "owed_by_me" {
        tx.execute(
            "UPDATE wallets SET balance = balance - ?1 WHERE id = ?2",
            params![input.amount, input.wallet_id],
        )?;
        (
            "expense",
            format!("سداد قسط/دين: {}", person),
            "أقساط وسداد ديون",
        )
    } else {
        tx.execute(
            "UPDATE wallets SET balance = balance + ?1 WHERE id = ?2",
            params![input.amount, input.wallet_id],
        )?;
        ("income", format!("تحصيل دين من: {}", person), "تحصيل دين")
    };

    let cat_id: Option<i64> = tx
        .query_row(
            "SELECT id FROM categories WHERE name = ?1 LIMIT 1",
            params![cat_name],
            |r| r.get(0),
        )
        .ok();

    tx.execute(
        "INSERT INTO transactions (wallet_id, to_wallet_id, category_id, tx_type, amount, description, tx_date, created_at, loan_payment_id)
         VALUES (?1, NULL, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        params![
            input.wallet_id,
            cat_id,
            tx_type,
            input.amount,
            desc,
            input.payment_date,
            now,
            lp_id
        ],
    )?;

    tx.commit()?;

    conn.query_row(
        "SELECT id, person_or_entity, direction, principal_amount, interest_rate, total_amount, paid_amount, installments_count, start_date, due_date, status, notes, created_at FROM loans WHERE id = ?1",
        params![input.loan_id],
        |row| {
            Ok(Loan {
                id: row.get(0)?,
                person_or_entity: row.get(1)?,
                direction: row.get(2)?,
                principal_amount: row.get(3)?,
                interest_rate: row.get(4)?,
                total_amount: row.get(5)?,
                paid_amount: row.get(6)?,
                installments_count: row.get(7)?,
                start_date: row.get(8)?,
                due_date: row.get(9)?,
                status: row.get(10)?,
                notes: row.get(11)?,
                created_at: row.get(12)?,
            })
        },
    )
}

// --- Budgets ---
pub fn list_budgets(conn: &Connection, month: &str) -> SqlResult<Vec<BudgetStatus>> {
    let sql = "
        SELECT
            b.id,
            b.category_id,
            c.name,
            c.color,
            b.month,
            b.limit_amount,
            COALESCE((
                SELECT SUM(t.amount)
                FROM transactions t
                WHERE t.category_id = b.category_id
                  AND t.tx_type = 'expense'
                  AND substr(t.tx_date, 1, 7) = b.month
            ), 0.0) AS spent_amount,
            b.alert_threshold
        FROM budgets b
        JOIN categories c ON b.category_id = c.id
        WHERE b.month = ?1
        ORDER BY b.id ASC
    ";
    let mut stmt = conn.prepare(sql)?;
    let rows = stmt.query_map(params![month], |row| {
        let limit_amount: f64 = row.get(5)?;
        let spent_amount: f64 = row.get(6)?;
        let alert_threshold: f64 = row.get(7)?;
        let percentage = if limit_amount > 0.0 {
            (spent_amount / limit_amount) * 100.0
        } else {
            0.0
        };
        let alert_state = if percentage >= 100.0 {
            "exceeded".to_string()
        } else if percentage >= alert_threshold {
            "warning".to_string()
        } else {
            "ok".to_string()
        };
        Ok(BudgetStatus {
            id: row.get(0)?,
            category_id: row.get(1)?,
            category_name: row.get(2)?,
            category_color: row.get(3)?,
            month: row.get(4)?,
            limit_amount,
            spent_amount,
            alert_threshold,
            percentage,
            alert_state,
        })
    })?;
    rows.collect()
}

pub fn upsert_budget(conn: &Connection, input: UpsertBudget) -> SqlResult<Vec<BudgetStatus>> {
    conn.execute(
        "INSERT INTO budgets (category_id, month, limit_amount, alert_threshold)
         VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(category_id, month) DO UPDATE SET
           limit_amount = excluded.limit_amount,
           alert_threshold = excluded.alert_threshold",
        params![
            input.category_id,
            input.month,
            input.limit_amount,
            input.alert_threshold
        ],
    )?;
    list_budgets(conn, &input.month)
}

pub fn delete_budget(conn: &Connection, id: i64) -> SqlResult<()> {
    conn.execute("DELETE FROM budgets WHERE id = ?1", params![id])?;
    Ok(())
}

pub fn copy_budgets_from_month(
    conn: &Connection,
    from_month: &str,
    to_month: &str,
) -> SqlResult<Vec<BudgetStatus>> {
    conn.execute(
        "INSERT OR IGNORE INTO budgets (category_id, month, limit_amount, alert_threshold)
         SELECT category_id, ?2, limit_amount, alert_threshold FROM budgets WHERE month = ?1",
        params![from_month, to_month],
    )?;
    list_budgets(conn, to_month)
}

pub fn get_cash_flow_forecast(conn: &Connection, today: &str) -> SqlResult<CashFlowForecast> {
    use chrono::Datelike;
    let total_balance: f64 = conn
        .query_row("SELECT COALESCE(SUM(balance), 0.0) FROM wallets", [], |r| {
            r.get(0)
        })?;

    let today_date = chrono::NaiveDate::parse_from_str(today, "%Y-%m-%d")
        .unwrap_or_else(|_| Local::now().date_naive());
    let end_date = today_date + chrono::Duration::days(30);
    let end_str = end_date.format("%Y-%m-%d").to_string();

    let mut items: Vec<UpcomingObligation> = Vec::new();
    let mut upcoming_30d_obligations = 0.0;
    let mut upcoming_30d_income = 0.0;

    // 1. Active loans owed by me -> check upcoming installments in next 30 days
    for loan in list_loans(conn)? {
        if loan.status != "active" || loan.direction != "owed_by_me" {
            continue;
        }
        let count = loan.installments_count.max(1);
        let per_inst = loan.total_amount / (count as f64);
        let remaining = (loan.total_amount - loan.paid_amount).max(0.0);
        if remaining <= 0.01 {
            continue;
        }
        if let Ok(start) = chrono::NaiveDate::parse_from_str(&loan.start_date, "%Y-%m-%d") {
            for idx in 0..count {
                let mut y = start.year();
                let mut m = start.month() as i32 + (idx as i32) + 1;
                while m > 12 {
                    m -= 12;
                    y += 1;
                }
                let day = start.day().min(28);
                if let Some(inst_date) = chrono::NaiveDate::from_ymd_opt(y, m as u32, day) {
                    let covered = loan.paid_amount + 0.01 >= per_inst * ((idx + 1) as f64);
                    if !covered && inst_date >= today_date && inst_date <= end_date {
                        let amt = per_inst.min(remaining);
                        upcoming_30d_obligations += amt;
                        items.push(UpcomingObligation {
                            title: format!("قسط: {}", loan.person_or_entity),
                            kind: "installment".to_string(),
                            due_date: inst_date.format("%Y-%m-%d").to_string(),
                            amount: amt,
                            source_id: loan.id,
                        });
                    }
                }
            }
        }
    }

    // 2. Active recurring transactions due in next 30 days
    for rec in list_recurring(conn)? {
        if !rec.active {
            continue;
        }
        if rec.next_run_date.as_str() >= today && rec.next_run_date <= end_str {
            if rec.tx_type == "expense" {
                upcoming_30d_obligations += rec.amount;
                items.push(UpcomingObligation {
                    title: rec.description,
                    kind: "recurring_expense".to_string(),
                    due_date: rec.next_run_date,
                    amount: rec.amount,
                    source_id: rec.id,
                });
            } else if rec.tx_type == "income" {
                upcoming_30d_income += rec.amount;
                items.push(UpcomingObligation {
                    title: rec.description,
                    kind: "recurring_income".to_string(),
                    due_date: rec.next_run_date,
                    amount: rec.amount,
                    source_id: rec.id,
                });
            }
        }
    }

    items.sort_by(|a, b| a.due_date.cmp(&b.due_date));

    Ok(CashFlowForecast {
        total_balance,
        upcoming_30d_obligations,
        upcoming_30d_income,
        safe_to_spend: total_balance + upcoming_30d_income - upcoming_30d_obligations,
        items,
    })
}

// --- Dashboard & Reports ---
pub fn get_dashboard_summary(conn: &Connection, month: &str) -> SqlResult<DashboardSummary> {
    let total_balance: f64 = conn
        .query_row("SELECT COALESCE(SUM(balance), 0.0) FROM wallets", [], |r| {
            r.get(0)
        })?;

    let monthly_income: f64 = conn.query_row(
        "SELECT COALESCE(SUM(amount), 0.0) FROM transactions WHERE tx_type = 'income' AND substr(tx_date, 1, 7) = ?1",
        params![month],
        |r| r.get(0),
    )?;

    let monthly_expense: f64 = conn.query_row(
        "SELECT COALESCE(SUM(amount), 0.0) FROM transactions WHERE tx_type = 'expense' AND substr(tx_date, 1, 7) = ?1",
        params![month],
        |r| r.get(0),
    )?;

    let total_owed_by_me: f64 = conn.query_row(
        "SELECT COALESCE(SUM(MAX(0.0, total_amount - paid_amount)), 0.0) FROM loans WHERE direction = 'owed_by_me' AND status = 'active'",
        [],
        |r| r.get(0),
    )?;

    let total_owed_to_me: f64 = conn.query_row(
        "SELECT COALESCE(SUM(MAX(0.0, total_amount - paid_amount)), 0.0) FROM loans WHERE direction = 'owed_to_me' AND status = 'active'",
        [],
        |r| r.get(0),
    )?;

    let mut cat_stmt = conn.prepare(
        "SELECT c.id, c.name, c.color, COALESCE(SUM(t.amount), 0.0) AS total
         FROM transactions t
         JOIN categories c ON t.category_id = c.id
         WHERE t.tx_type = 'expense' AND substr(t.tx_date, 1, 7) = ?1
         GROUP BY c.id
         ORDER BY total DESC",
    )?;
    let category_breakdown: Vec<CategoryBreakdown> = cat_stmt
        .query_map(params![month], |r| {
            Ok(CategoryBreakdown {
                category_id: r.get(0)?,
                category_name: r.get(1)?,
                color: r.get(2)?,
                total: r.get(3)?,
            })
        })?
        .collect::<SqlResult<Vec<_>>>()?;

    let mut trend_stmt = conn.prepare(
        "SELECT substr(tx_date, 1, 7) AS m,
                COALESCE(SUM(CASE WHEN tx_type = 'income' THEN amount ELSE 0.0 END), 0.0),
                COALESCE(SUM(CASE WHEN tx_type = 'expense' THEN amount ELSE 0.0 END), 0.0)
         FROM transactions
         WHERE tx_type IN ('income', 'expense')
         GROUP BY m
         ORDER BY m DESC
         LIMIT 6",
    )?;
    let mut monthly_trend: Vec<MonthlyTrend> = trend_stmt
        .query_map([], |r| {
            Ok(MonthlyTrend {
                month: r.get(0)?,
                income: r.get(1)?,
                expense: r.get(2)?,
            })
        })?
        .collect::<SqlResult<Vec<_>>>()?;
    monthly_trend.reverse();

    let budget_alerts: Vec<BudgetStatus> = list_budgets(conn, month)?
        .into_iter()
        .filter(|b| b.alert_state != "ok")
        .collect();

    Ok(DashboardSummary {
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
    })
}

fn csv_escape(val: &str) -> String {
    let trimmed = val.trim_start();
    let safe = if trimmed.starts_with('=')
        || trimmed.starts_with('+')
        || trimmed.starts_with('-')
        || trimmed.starts_with('@')
        || val.starts_with('\t')
        || val.starts_with('\r')
    {
        format!("'{}", val)
    } else {
        val.to_string()
    };
    format!("\"{}\"", safe.replace('"', "\"\""))
}

pub fn export_transactions_csv(conn: &Connection, month: Option<&str>) -> SqlResult<String> {
    let txs = list_transactions(conn, month)?;
    let mut csv = String::from("\u{FEFF}التاريخ,النوع,المحفظة,إلى محفظة,التصنيف,المبلغ,الوصف\n");
    for t in txs {
        let type_ar = match t.tx_type.as_str() {
            "income" => "دخل",
            "expense" => "مصروف",
            "transfer" => "تحويل",
            _ => &t.tx_type,
        };
        let to_w = t.to_wallet_name.as_deref().unwrap_or("");
        csv.push_str(&format!(
            "{},{},{},{},{},{:.2},{}\n",
            csv_escape(&t.tx_date),
            csv_escape(type_ar),
            csv_escape(&t.wallet_name),
            csv_escape(to_w),
            csv_escape(&t.category_name),
            t.amount,
            csv_escape(&t.description)
        ));
    }
    Ok(csv)
}

// --- PIN Lock ---
fn hash_pin(pin: &str) -> String {
    // Deterministic 64-bit FNV-1a + mixing for local PIN verification
    let mut h1: u64 = 0xcbf29ce484222325;
    let mut h2: u64 = 0x84222325cbf29ce4;
    for b in pin.as_bytes() {
        h1 ^= *b as u64;
        h1 = h1.wrapping_mul(0x100000001b3);
        h2 = h2.wrapping_mul(0x9e3779b97f4a7c15) ^ (*b as u64);
    }
    format!("{:016x}{:016x}", h1, h2)
}

pub fn has_pin(conn: &Connection) -> SqlResult<bool> {
    let val: String = conn
        .query_row(
            "SELECT value FROM settings WHERE key = 'pin_hash'",
            [],
            |r| r.get(0),
        )
        .unwrap_or_default();
    Ok(!val.is_empty())
}

pub fn set_pin(conn: &Connection, pin: Option<&str>) -> SqlResult<()> {
    let hashed = match pin {
        Some(p) if !p.trim().is_empty() => hash_pin(p.trim()),
        _ => String::new(),
    };
    conn.execute(
        "INSERT OR REPLACE INTO settings (key, value) VALUES ('pin_hash', ?1)",
        params![hashed],
    )?;
    Ok(())
}

pub fn change_pin(
    conn: &Connection,
    current_pin: Option<&str>,
    new_pin: Option<&str>,
) -> SqlResult<bool> {
    if has_pin(conn)? {
        let cur = current_pin.unwrap_or("");
        if !verify_pin(conn, cur)? {
            return Ok(false);
        }
    }
    set_pin(conn, new_pin)?;
    Ok(true)
}

pub fn verify_pin(conn: &Connection, pin: &str) -> SqlResult<bool> {
    let stored: String = conn
        .query_row(
            "SELECT value FROM settings WHERE key = 'pin_hash'",
            [],
            |r| r.get(0),
        )
        .unwrap_or_default();
    if stored.is_empty() {
        return Ok(true);
    }
    Ok(stored == hash_pin(pin.trim()))
}

// --- Recurring Transactions ---
pub fn list_recurring(conn: &Connection) -> SqlResult<Vec<RecurringTransaction>> {
    let sql = "
        SELECT r.id, r.wallet_id, w.name, r.category_id, COALESCE(c.name, 'غير مصنف'),
               r.tx_type, r.amount, r.description, r.frequency, r.next_run_date, r.active, r.created_at
        FROM recurring_transactions r
        JOIN wallets w ON r.wallet_id = w.id
        LEFT JOIN categories c ON r.category_id = c.id
        ORDER BY r.active DESC, r.next_run_date ASC
    ";
    let mut stmt = conn.prepare(sql)?;
    let rows = stmt.query_map([], |row| {
        let active_int: i64 = row.get(10)?;
        Ok(RecurringTransaction {
            id: row.get(0)?,
            wallet_id: row.get(1)?,
            wallet_name: row.get(2)?,
            category_id: row.get(3)?,
            category_name: row.get(4)?,
            tx_type: row.get(5)?,
            amount: row.get(6)?,
            description: row.get(7)?,
            frequency: row.get(8)?,
            next_run_date: row.get(9)?,
            active: active_int != 0,
            created_at: row.get(11)?,
        })
    })?;
    rows.collect()
}

pub fn create_recurring(
    conn: &Connection,
    input: NewRecurringTransaction,
) -> SqlResult<RecurringTransaction> {
    let now = Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
    conn.execute(
        "INSERT INTO recurring_transactions (wallet_id, category_id, tx_type, amount, description, frequency, next_run_date, active, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 1, ?8)",
        params![
            input.wallet_id,
            input.category_id,
            input.tx_type,
            input.amount,
            input.description,
            input.frequency,
            input.next_run_date,
            now
        ],
    )?;
    let id = conn.last_insert_rowid();
    let items = list_recurring(conn)?;
    items
        .into_iter()
        .find(|r| r.id == id)
        .ok_or(rusqlite::Error::QueryReturnedNoRows)
}

pub fn update_recurring(
    conn: &Connection,
    id: i64,
    input: NewRecurringTransaction,
) -> SqlResult<RecurringTransaction> {
    conn.execute(
        "UPDATE recurring_transactions SET wallet_id = ?1, category_id = ?2, tx_type = ?3, amount = ?4, description = ?5, frequency = ?6, next_run_date = ?7 WHERE id = ?8",
        params![
            input.wallet_id,
            input.category_id,
            input.tx_type,
            input.amount,
            input.description,
            input.frequency,
            input.next_run_date,
            id
        ],
    )?;
    let items = list_recurring(conn)?;
    items
        .into_iter()
        .find(|r| r.id == id)
        .ok_or(rusqlite::Error::QueryReturnedNoRows)
}

pub fn toggle_recurring(conn: &Connection, id: i64, active: bool) -> SqlResult<()> {
    conn.execute(
        "UPDATE recurring_transactions SET active = ?1 WHERE id = ?2",
        params![if active { 1 } else { 0 }, id],
    )?;
    Ok(())
}

pub fn delete_recurring(conn: &Connection, id: i64) -> SqlResult<()> {
    conn.execute("DELETE FROM recurring_transactions WHERE id = ?1", params![id])?;
    Ok(())
}

fn advance_date(date_str: &str, frequency: &str) -> String {
    use chrono::Datelike;
    if let Ok(d) = chrono::NaiveDate::parse_from_str(date_str, "%Y-%m-%d") {
        let next = match frequency {
            "weekly" => d + chrono::Duration::days(7),
            "yearly" => chrono::NaiveDate::from_ymd_opt(d.year() + 1, d.month(), d.day())
                .unwrap_or(d + chrono::Duration::days(365)),
            _ => {
                // monthly
                let mut y = d.year();
                let mut m = d.month() + 1;
                if m > 12 {
                    m = 1;
                    y += 1;
                }
                let day = d.day().min(28);
                chrono::NaiveDate::from_ymd_opt(y, m, day)
                    .unwrap_or(d + chrono::Duration::days(30))
            }
        };
        return next.format("%Y-%m-%d").to_string();
    }
    date_str.to_string()
}

pub fn process_due_recurring(conn: &mut Connection, today: &str) -> SqlResult<usize> {
    let due: Vec<RecurringTransaction> = list_recurring(conn)?
        .into_iter()
        .filter(|r| r.active && r.next_run_date.as_str() <= today)
        .collect();
    let count = due.len();
    for r in due {
        create_transaction(
            conn,
            NewTransaction {
                wallet_id: r.wallet_id,
                to_wallet_id: None,
                category_id: r.category_id,
                tx_type: r.tx_type,
                amount: r.amount,
                description: format!("{} (متكرر)", r.description),
                tx_date: r.next_run_date.clone(),
            },
        )?;
        let next_date = advance_date(&r.next_run_date, &r.frequency);
        conn.execute(
            "UPDATE recurring_transactions SET next_run_date = ?1 WHERE id = ?2",
            params![next_date, r.id],
        )?;
    }
    Ok(count)
}

// --- CSV Batch Import & Undo ---
pub fn import_transactions_batch(
    conn: &mut Connection,
    items: Vec<NewTransaction>,
) -> SqlResult<CsvImportResult> {
    let now = Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
    let tx = conn.transaction()?;
    let mut inserted_ids = Vec::new();
    let mut skipped_duplicates = 0;

    for item in items {
        if item.amount <= 0.0 {
            return Err(rusqlite::Error::InvalidParameterName(
                "المبلغ يجب أن يكون أكبر من صفر".into(),
            ));
        }
        let exists: i64 = tx.query_row(
            "SELECT COUNT(*) FROM transactions WHERE wallet_id = ?1 AND tx_date = ?2 AND ABS(amount - ?3) < 0.001 AND description = ?4",
            params![item.wallet_id, item.tx_date, item.amount, item.description],
            |r| r.get(0),
        )?;
        if exists > 0 {
            skipped_duplicates += 1;
            continue;
        }
        tx.execute(
            "INSERT INTO transactions (wallet_id, to_wallet_id, category_id, tx_type, amount, description, tx_date, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
            params![
                item.wallet_id,
                item.to_wallet_id,
                item.category_id,
                item.tx_type,
                item.amount,
                item.description,
                item.tx_date,
                now
            ],
        )?;
        let id = tx.last_insert_rowid();
        inserted_ids.push(id);

        match item.tx_type.as_str() {
            "expense" => {
                tx.execute(
                    "UPDATE wallets SET balance = balance - ?1 WHERE id = ?2",
                    params![item.amount, item.wallet_id],
                )?;
            }
            "income" => {
                tx.execute(
                    "UPDATE wallets SET balance = balance + ?1 WHERE id = ?2",
                    params![item.amount, item.wallet_id],
                )?;
            }
            _ => {}
        }
    }
    tx.commit()?;
    Ok(CsvImportResult {
        inserted_count: inserted_ids.len(),
        skipped_duplicates,
        inserted_ids,
    })
}

pub fn undo_import_batch(conn: &mut Connection, ids: Vec<i64>) -> SqlResult<usize> {
    let mut removed = 0;
    for id in ids {
        if delete_transaction(conn, id).is_ok() {
            removed += 1;
        }
    }
    Ok(removed)
}

// --- Debt Payoff Simulator (Read-Only) ---
pub fn simulate_debt_payoff(
    conn: &Connection,
    extra_monthly: f64,
    strategy: &str,
    today: &str,
) -> SqlResult<DebtPayoffPlan> {
    use chrono::Datelike;
    let loans = list_loans(conn)?;
    struct SimLoan {
        id: i64,
        name: String,
        balance: f64,
        monthly_rate: f64,
        min_payment: f64,
        interest_paid: f64,
        paid_off_month: i64,
    }
    let mut active: Vec<SimLoan> = loans
        .into_iter()
        .filter(|l| l.status == "active" && l.direction == "owed_by_me")
        .filter_map(|l| {
            let rem = (l.total_amount - l.paid_amount).max(0.0);
            if rem <= 0.01 {
                return None;
            }
            let min_p = (l.total_amount / (l.installments_count.max(1) as f64)).max(1.0);
            Some(SimLoan {
                id: l.id,
                name: l.person_or_entity,
                balance: rem,
                monthly_rate: (l.interest_rate / 100.0) / 12.0,
                min_payment: min_p,
                interest_paid: 0.0,
                paid_off_month: 0,
            })
        })
        .collect();

    if strategy == "avalanche" {
        active.sort_by(|a, b| b.monthly_rate.partial_cmp(&a.monthly_rate).unwrap_or(std::cmp::Ordering::Equal));
    } else {
        active.sort_by(|a, b| a.balance.partial_cmp(&b.balance).unwrap_or(std::cmp::Ordering::Equal));
    }

    let mut month: i64 = 0;
    while active.iter().any(|l| l.balance > 0.01) && month < 360 {
        month += 1;
        let mut extra = extra_monthly.max(0.0);
        // Apply monthly interest + minimum payments
        for l in &mut active {
            if l.balance <= 0.01 {
                continue;
            }
            let interest = l.balance * l.monthly_rate;
            l.balance += interest;
            l.interest_paid += interest;
            let pay = l.min_payment.min(l.balance);
            l.balance -= pay;
            if l.balance <= 0.01 {
                l.balance = 0.0;
                l.paid_off_month = month;
            }
        }
        // Apply extra payment in strategy order
        for l in &mut active {
            if l.balance <= 0.01 || extra <= 0.01 {
                continue;
            }
            let pay = extra.min(l.balance);
            l.balance -= pay;
            extra -= pay;
            if l.balance <= 0.01 {
                l.balance = 0.0;
                l.paid_off_month = month;
            }
        }
    }

    let base_date = chrono::NaiveDate::parse_from_str(today, "%Y-%m-%d")
        .unwrap_or_else(|_| Local::now().date_naive());
    let mut total_interest = 0.0;
    let items = active
        .into_iter()
        .map(|l| {
            total_interest += l.interest_paid;
            let m_add = l.paid_off_month.max(1);
            let mut y = base_date.year();
            let mut m = base_date.month() as i32 + (m_add as i32);
            while m > 12 {
                m -= 12;
                y += 1;
            }
            let p_date = chrono::NaiveDate::from_ymd_opt(y, m as u32, base_date.day().min(28))
                .unwrap_or(base_date)
                .format("%Y-%m-%d")
                .to_string();
            DebtPayoffItem {
                loan_id: l.id,
                person_or_entity: l.name,
                months_to_payoff: l.paid_off_month,
                total_interest_paid: l.interest_paid,
                payoff_date: p_date,
            }
        })
        .collect();

    Ok(DebtPayoffPlan {
        strategy: strategy.to_string(),
        extra_monthly,
        total_months: month,
        total_interest,
        items,
    })
}

// --- Backup & Restore ---
pub fn export_backup_json(conn: &Connection) -> SqlResult<String> {
    let mut lp_stmt = conn.prepare(
        "SELECT lp.id, lp.loan_id, lp.wallet_id, w.name, lp.amount, lp.payment_date, lp.notes, lp.created_at
         FROM loan_payments lp
         JOIN wallets w ON lp.wallet_id = w.id
         ORDER BY lp.id ASC",
    )?;
    let loan_payments: Vec<LoanPayment> = lp_stmt
        .query_map([], |row| {
            Ok(LoanPayment {
                id: row.get(0)?,
                loan_id: row.get(1)?,
                wallet_id: row.get(2)?,
                wallet_name: row.get(3)?,
                amount: row.get(4)?,
                payment_date: row.get(5)?,
                notes: row.get(6)?,
                created_at: row.get(7)?,
            })
        })?
        .collect::<SqlResult<Vec<_>>>()?;

    let mut b_stmt = conn.prepare(
        "SELECT id, category_id, month, limit_amount, alert_threshold FROM budgets ORDER BY id ASC",
    )?;
    let budgets: Vec<BudgetRow> = b_stmt
        .query_map([], |row| {
            Ok(BudgetRow {
                id: row.get(0)?,
                category_id: row.get(1)?,
                month: row.get(2)?,
                limit_amount: row.get(3)?,
                alert_threshold: row.get(4)?,
            })
        })?
        .collect::<SqlResult<Vec<_>>>()?;

    let payload = BackupPayload {
        version: "1.3.0".to_string(),
        exported_at: Local::now().format("%Y-%m-%d %H:%M:%S").to_string(),
        settings: get_settings(conn)?,
        wallets: list_wallets(conn)?,
        categories: list_categories(conn)?,
        transactions: list_transactions(conn, None)?,
        loans: list_loans(conn)?,
        loan_payments,
        budgets,
        recurring_transactions: list_recurring(conn)?,
    };
    serde_json::to_string_pretty(&payload)
        .map_err(|e| rusqlite::Error::InvalidParameterName(e.to_string()))
}

pub fn import_backup_json(conn: &mut Connection, json_str: &str) -> SqlResult<()> {
    let payload: BackupPayload = serde_json::from_str(json_str)
        .map_err(|e| rusqlite::Error::InvalidParameterName(e.to_string()))?;

    if !matches!(
        payload.version.as_str(),
        "1.1.0" | "1.1.1" | "1.2.0" | "1.3.0"
    ) {
        return Err(rusqlite::Error::InvalidParameterName(
            "إصدار النسخة الاحتياطية غير مدعوم".into(),
        ));
    }

    let tx = conn.transaction()?;
    tx.execute_batch(
        "
        DELETE FROM loan_payments;
        DELETE FROM loans;
        DELETE FROM transactions;
        DELETE FROM recurring_transactions;
        DELETE FROM budgets;
        DELETE FROM wallets;
        DELETE FROM categories;
        ",
    )?;

    tx.execute(
        "INSERT OR REPLACE INTO settings (key, value) VALUES ('currency', ?1), ('user_name', ?2), ('onboarding_done', ?3)",
        params![
            payload.settings.currency,
            payload.settings.user_name,
            if payload.settings.onboarding_done { "true" } else { "false" }
        ],
    )?;

    for c in payload.categories {
        tx.execute(
            "INSERT INTO categories (id, name, kind, icon, color, archived) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            params![c.id, c.name, c.kind, c.icon, c.color, if c.archived { 1 } else { 0 }],
        )?;
    }

    for w in payload.wallets {
        tx.execute(
            "INSERT INTO wallets (id, name, wallet_type, balance, color, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            params![w.id, w.name, w.wallet_type, w.balance, w.color, w.created_at],
        )?;
    }

    for t in payload.transactions {
        tx.execute(
            "INSERT INTO transactions (id, wallet_id, to_wallet_id, category_id, tx_type, amount, description, tx_date, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
            params![
                t.id,
                t.wallet_id,
                t.to_wallet_id,
                t.category_id,
                t.tx_type,
                t.amount,
                t.description,
                t.tx_date,
                t.created_at
            ],
        )?;
    }

    for l in payload.loans {
        tx.execute(
            "INSERT INTO loans (id, person_or_entity, direction, principal_amount, interest_rate, total_amount, paid_amount, installments_count, start_date, due_date, status, notes, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)",
            params![
                l.id,
                l.person_or_entity,
                l.direction,
                l.principal_amount,
                l.interest_rate,
                l.total_amount,
                l.paid_amount,
                l.installments_count,
                l.start_date,
                l.due_date,
                l.status,
                l.notes,
                l.created_at
            ],
        )?;
    }

    for lp in payload.loan_payments {
        tx.execute(
            "INSERT INTO loan_payments (id, loan_id, wallet_id, amount, payment_date, notes, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
            params![
                lp.id,
                lp.loan_id,
                lp.wallet_id,
                lp.amount,
                lp.payment_date,
                lp.notes,
                lp.created_at
            ],
        )?;
    }

    for b in payload.budgets {
        tx.execute(
            "INSERT INTO budgets (id, category_id, month, limit_amount, alert_threshold)
             VALUES (?1, ?2, ?3, ?4, ?5)",
            params![b.id, b.category_id, b.month, b.limit_amount, b.alert_threshold],
        )?;
    }

    for r in payload.recurring_transactions {
        tx.execute(
            "INSERT INTO recurring_transactions (id, wallet_id, category_id, tx_type, amount, description, frequency, next_run_date, active, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
            params![
                r.id,
                r.wallet_id,
                r.category_id,
                r.tx_type,
                r.amount,
                r.description,
                r.frequency,
                r.next_run_date,
                if r.active { 1 } else { 0 },
                r.created_at
            ],
        )?;
    }

    tx.commit()?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_wallet_and_transaction_balance_updates() {
        let mut conn = init_in_memory().unwrap();
        let wallets = list_wallets(&conn).unwrap();
        assert_eq!(wallets.len(), 2);
        let cash_id = wallets[0].id;

        let income = create_transaction(
            &mut conn,
            NewTransaction {
                wallet_id: cash_id,
                to_wallet_id: None,
                category_id: None,
                tx_type: "income".into(),
                amount: 5000.0,
                description: "راتب".into(),
                tx_date: "2026-12-01".into(),
            },
        )
        .unwrap();

        let expense = create_transaction(
            &mut conn,
            NewTransaction {
                wallet_id: cash_id,
                to_wallet_id: None,
                category_id: Some(1),
                tx_type: "expense".into(),
                amount: 1200.0,
                description: "سوبر ماركت".into(),
                tx_date: "2026-12-05".into(),
            },
        )
        .unwrap();

        let wallets_after = list_wallets(&conn).unwrap();
        assert!((wallets_after[0].balance - 3800.0).abs() < 1e-6);

        delete_transaction(&mut conn, expense.id).unwrap();
        let wallets_reverted = list_wallets(&conn).unwrap();
        assert!((wallets_reverted[0].balance - 5000.0).abs() < 1e-6);

        delete_transaction(&mut conn, income.id).unwrap();
        let wallets_zero = list_wallets(&conn).unwrap();
        assert!((wallets_zero[0].balance - 0.0).abs() < 1e-6);
    }

    #[test]
    fn test_loan_and_payment_flow() {
        let mut conn = init_in_memory().unwrap();
        let wallets = list_wallets(&conn).unwrap();
        let bank_id = wallets[1].id;

        create_transaction(
            &mut conn,
            NewTransaction {
                wallet_id: bank_id,
                to_wallet_id: None,
                category_id: None,
                tx_type: "income".into(),
                amount: 10000.0,
                description: "رصيد افتتاحي".into(),
                tx_date: "2026-12-01".into(),
            },
        )
        .unwrap();

        let loan = create_loan(
            &conn,
            NewLoan {
                person_or_entity: "بنك مصر".into(),
                direction: "owed_by_me".into(),
                principal_amount: 4000.0,
                interest_rate: 10.0,
                installments_count: 4,
                start_date: "2026-12-01".into(),
                due_date: "2027-01-01".into(),
                notes: "قرض شخصي".into(),
            },
        )
        .unwrap();
        assert!((loan.total_amount - 4400.0).abs() < 1e-6);
        assert_eq!(loan.status, "active");

        let updated_loan = record_loan_payment(
            &mut conn,
            NewLoanPayment {
                loan_id: loan.id,
                wallet_id: bank_id,
                amount: 4400.0,
                payment_date: "2026-12-15".into(),
                notes: "سداد كامل".into(),
            },
        )
        .unwrap();

        assert_eq!(updated_loan.status, "paid");
        let wallets_after = list_wallets(&conn).unwrap();
        assert!((wallets_after[1].balance - 5600.0).abs() < 1e-6);
    }

    #[test]
    fn test_budgets_and_csv_export() {
        let mut conn = init_in_memory().unwrap();
        let wallets = list_wallets(&conn).unwrap();
        let cash_id = wallets[0].id;

        upsert_budget(
            &conn,
            UpsertBudget {
                category_id: 1,
                month: "2026-12".into(),
                limit_amount: 1000.0,
                alert_threshold: 80.0,
            },
        )
        .unwrap();

        create_transaction(
            &mut conn,
            NewTransaction {
                wallet_id: cash_id,
                to_wallet_id: None,
                category_id: Some(1),
                tx_type: "expense".into(),
                amount: 850.0,
                description: "غداء".into(),
                tx_date: "2026-12-10".into(),
            },
        )
        .unwrap();

        let summary = get_dashboard_summary(&conn, "2026-12").unwrap();
        assert_eq!(summary.budget_alerts.len(), 1);
        assert_eq!(summary.budget_alerts[0].alert_state, "warning");

        let csv = export_transactions_csv(&conn, Some("2026-12")).unwrap();
        assert!(csv.contains("غداء"));
        assert!(csv.starts_with('\u{FEFF}'));
    }

    #[test]
    fn test_pin_lock_and_recurring_and_backup() {
        let mut conn = init_in_memory().unwrap();
        assert!(!has_pin(&conn).unwrap());
        set_pin(&conn, Some("1234")).unwrap();
        assert!(has_pin(&conn).unwrap());
        assert!(verify_pin(&conn, "1234").unwrap());
        assert!(!verify_pin(&conn, "9999").unwrap());

        let wallets = list_wallets(&conn).unwrap();
        let cash_id = wallets[0].id;
        create_recurring(
            &conn,
            NewRecurringTransaction {
                wallet_id: cash_id,
                category_id: Some(1),
                tx_type: "expense".into(),
                amount: 300.0,
                description: "اشتراك إنترنت".into(),
                frequency: "monthly".into(),
                next_run_date: "2026-12-01".into(),
            },
        )
        .unwrap();

        let executed = process_due_recurring(&mut conn, "2026-12-21").unwrap();
        assert_eq!(executed, 1);
        let rec = list_recurring(&conn).unwrap();
        assert_eq!(rec[0].next_run_date, "2027-01-01");

        let backup = export_backup_json(&conn).unwrap();
        assert!(backup.contains("اشتراك إنترنت"));

        let mut conn2 = init_in_memory().unwrap();
        import_backup_json(&mut conn2, &backup).unwrap();
        assert_eq!(list_recurring(&conn2).unwrap().len(), 1);
    }

    #[test]
    fn test_v111_trust_and_integrity() {
        let mut conn = init_in_memory().unwrap();
        let wallets = list_wallets(&conn).unwrap();
        let cash_id = wallets[0].id;

        // 1. change_pin requires current PIN
        assert!(change_pin(&conn, None, Some("1234")).unwrap());
        assert!(!change_pin(&conn, Some("0000"), Some("5678")).unwrap());
        assert!(change_pin(&conn, Some("1234"), Some("5678")).unwrap());
        assert!(verify_pin(&conn, "5678").unwrap());

        // 2. CSV formula-injection guard
        create_transaction(
            &mut conn,
            NewTransaction {
                wallet_id: cash_id,
                to_wallet_id: None,
                category_id: Some(1),
                tx_type: "expense".into(),
                amount: 100.0,
                description: "=CMD|calc".into(),
                tx_date: "2026-12-20".into(),
            },
        )
        .unwrap();
        let csv = export_transactions_csv(&conn, Some("2026-12")).unwrap();
        assert!(csv.contains("\"'=CMD|calc\""));

        // 3. Wallet delete guard
        assert!(delete_wallet(&conn, cash_id).is_err());

        // 4. Full backup round-trip including loan_payments & budgets
        let loan = create_loan(
            &conn,
            NewLoan {
                person_or_entity: "اختبار".into(),
                direction: "owed_by_me".into(),
                principal_amount: 1000.0,
                interest_rate: 0.0,
                installments_count: 2,
                start_date: "2026-12-01".into(),
                due_date: "2027-02-01".into(),
                notes: "".into(),
            },
        )
        .unwrap();
        record_loan_payment(
            &mut conn,
            NewLoanPayment {
                loan_id: loan.id,
                wallet_id: cash_id,
                amount: 500.0,
                payment_date: "2026-12-15".into(),
                notes: "دفعة 1".into(),
            },
        )
        .unwrap();
        upsert_budget(
            &conn,
            UpsertBudget {
                category_id: 1,
                month: "2026-12".into(),
                limit_amount: 2000.0,
                alert_threshold: 80.0,
            },
        )
        .unwrap();

        let backup = export_backup_json(&conn).unwrap();
        let mut conn2 = init_in_memory().unwrap();
        import_backup_json(&mut conn2, &backup).unwrap();
        assert_eq!(list_loan_payments(&conn2, loan.id).unwrap().len(), 1);
        assert_eq!(list_budgets(&conn2, "2026-12").unwrap().len(), 1);
        assert_eq!(list_categories(&conn2).unwrap().len(), 15);
    }

    #[test]
    fn test_v120_forecast_and_edits() {
        let mut conn = init_in_memory().unwrap();
        let wallets = list_wallets(&conn).unwrap();
        let cash_id = wallets[0].id;

        let tx = create_transaction(
            &mut conn,
            NewTransaction {
                wallet_id: cash_id,
                to_wallet_id: None,
                category_id: Some(11),
                tx_type: "income".into(),
                amount: 10000.0,
                description: "راتب".into(),
                tx_date: "2026-12-01".into(),
            },
        )
        .unwrap();

        update_transaction(
            &mut conn,
            tx.id,
            NewTransaction {
                wallet_id: cash_id,
                to_wallet_id: None,
                category_id: Some(11),
                tx_type: "income".into(),
                amount: 12000.0,
                description: "راتب محدث".into(),
                tx_date: "2026-12-01".into(),
            },
        )
        .unwrap();
        assert!((list_wallets(&conn).unwrap()[0].balance - 12000.0).abs() < 1e-6);

        let loan = create_loan(
            &conn,
            NewLoan {
                person_or_entity: "قرض سيارة".into(),
                direction: "owed_by_me".into(),
                principal_amount: 6000.0,
                interest_rate: 0.0,
                installments_count: 3,
                start_date: "2026-12-01".into(),
                due_date: "2027-03-01".into(),
                notes: "".into(),
            },
        )
        .unwrap();

        let forecast = get_cash_flow_forecast(&conn, "2026-12-21").unwrap();
        assert!((forecast.upcoming_30d_obligations - 2000.0).abs() < 1e-6);
        assert!((forecast.safe_to_spend - 10000.0).abs() < 1e-6);

        // Pay loan then delete the auto-created transaction -> loan paid_amount reverts!
        record_loan_payment(
            &mut conn,
            NewLoanPayment {
                loan_id: loan.id,
                wallet_id: cash_id,
                amount: 2000.0,
                payment_date: "2026-12-21".into(),
                notes: "قسط 1".into(),
            },
        )
        .unwrap();
        let txs = list_transactions(&conn, None).unwrap();
        let pay_tx = txs.iter().find(|t| t.description.contains("قرض سيارة")).unwrap();
        delete_transaction(&mut conn, pay_tx.id).unwrap();
        let loan_after = list_loans(&conn).unwrap().into_iter().find(|l| l.id == loan.id).unwrap();
        assert!((loan_after.paid_amount - 0.0).abs() < 1e-6);

        // Copy budgets
        upsert_budget(
            &conn,
            UpsertBudget {
                category_id: 1,
                month: "2026-12".into(),
                limit_amount: 1500.0,
                alert_threshold: 80.0,
            },
        )
        .unwrap();
        let copied = copy_budgets_from_month(&conn, "2026-12", "2027-01").unwrap();
        assert_eq!(copied.len(), 1);
    }

    #[test]
    fn test_v130_features() {
        let mut conn = init_in_memory().unwrap();
        assert!(!get_settings(&conn).unwrap().onboarding_done);

        // 1. Category CRUD & archive
        let cat = create_category(
            &conn,
            NewCategory {
                name: "اشتراكات سحابية".into(),
                kind: "expense".into(),
                icon: "cloud".into(),
                color: "#0ea5e9".into(),
            },
        )
        .unwrap();
        let updated_cat = update_category(
            &conn,
            cat.id,
            NewCategory {
                name: "اشتراكات رقمية".into(),
                kind: "expense".into(),
                icon: "cloud".into(),
                color: "#0ea5e9".into(),
            },
        )
        .unwrap();
        assert_eq!(updated_cat.name, "اشتراكات رقمية");
        archive_category(&conn, cat.id, true).unwrap();
        assert!(list_categories(&conn).unwrap().iter().find(|c| c.id == cat.id).unwrap().archived);

        // 2. CSV batch import (duplicate detection + undo)
        let wallets = list_wallets(&conn).unwrap();
        let cash_id = wallets[0].id;
        let batch = vec![
            NewTransaction {
                wallet_id: cash_id,
                to_wallet_id: None,
                category_id: Some(1),
                tx_type: "expense".into(),
                amount: 250.0,
                description: "غداء مستورد".into(),
                tx_date: "2026-12-10".into(),
            },
            NewTransaction {
                wallet_id: cash_id,
                to_wallet_id: None,
                category_id: Some(1),
                tx_type: "expense".into(),
                amount: 250.0,
                description: "غداء مستورد".into(),
                tx_date: "2026-12-10".into(),
            },
        ];
        // Second identical row in same batch or re-import
        let res1 = import_transactions_batch(&mut conn, vec![batch[0].clone()]).unwrap();
        assert_eq!(res1.inserted_count, 1);
        let res2 = import_transactions_batch(&mut conn, vec![batch[0].clone()]).unwrap();
        assert_eq!(res2.inserted_count, 0);
        assert_eq!(res2.skipped_duplicates, 1);

        let undone = undo_import_batch(&mut conn, res1.inserted_ids).unwrap();
        assert_eq!(undone, 1);
        assert!((list_wallets(&conn).unwrap()[0].balance - 0.0).abs() < 1e-6);

        // 3. Loan edit & Debt payoff simulation (read-only)
        let loan = create_loan(
            &conn,
            NewLoan {
                person_or_entity: "بنك A".into(),
                direction: "owed_by_me".into(),
                principal_amount: 10000.0,
                interest_rate: 12.0,
                installments_count: 10,
                start_date: "2026-12-01".into(),
                due_date: "2027-10-01".into(),
                notes: "".into(),
            },
        )
        .unwrap();
        let edited = update_loan(
            &conn,
            loan.id,
            NewLoan {
                person_or_entity: "بنك A المعدل".into(),
                direction: "owed_by_me".into(),
                principal_amount: 12000.0,
                interest_rate: 12.0,
                installments_count: 12,
                start_date: "2026-12-01".into(),
                due_date: "2027-12-01".into(),
                notes: "".into(),
            },
        )
        .unwrap();
        assert_eq!(edited.person_or_entity, "بنك A المعدل");

        let plan_av = simulate_debt_payoff(&conn, 500.0, "avalanche", "2026-12-21").unwrap();
        assert!(plan_av.total_months > 0 && plan_av.total_months <= 12);
        // Ensure simulation did not mutate loan
        assert!((list_loans(&conn).unwrap()[0].paid_amount - 0.0).abs() < 1e-6);
    }
}
