use masarifi_core as db;

use db::{
    AppSettings, AppState, BudgetStatus, CashFlowForecast, Category, CsvImportResult,
    DashboardSummary, DebtPayoffPlan, Loan, LoanPayment, NewCategory, NewLoan, NewLoanPayment,
    NewRecurringTransaction, NewTransaction, NewWallet, RecurringTransaction, Transaction,
    UpsertBudget, Wallet,
};
use std::sync::Mutex;
use tauri::Manager;

fn map_err<E: std::fmt::Display>(e: E) -> String {
    e.to_string()
}

#[tauri::command]
fn get_settings(state: tauri::State<AppState>) -> Result<AppSettings, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::get_settings(&conn).map_err(map_err)
}

#[tauri::command]
fn update_settings(state: tauri::State<AppState>, settings: AppSettings) -> Result<AppSettings, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::update_settings(&conn, settings).map_err(map_err)
}

#[tauri::command]
fn list_wallets(state: tauri::State<AppState>) -> Result<Vec<Wallet>, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::list_wallets(&conn).map_err(map_err)
}

#[tauri::command]
fn create_wallet(state: tauri::State<AppState>, input: NewWallet) -> Result<Wallet, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::create_wallet(&conn, input).map_err(map_err)
}

#[tauri::command]
fn delete_wallet(state: tauri::State<AppState>, id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::delete_wallet(&conn, id).map_err(map_err)
}

#[tauri::command]
fn list_categories(state: tauri::State<AppState>) -> Result<Vec<Category>, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::list_categories(&conn).map_err(map_err)
}

#[tauri::command]
fn list_transactions(state: tauri::State<AppState>, month: Option<String>) -> Result<Vec<Transaction>, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::list_transactions(&conn, month.as_deref()).map_err(map_err)
}

#[tauri::command]
fn create_transaction(state: tauri::State<AppState>, input: NewTransaction) -> Result<Transaction, String> {
    let mut conn = state.db.lock().map_err(map_err)?;
    db::create_transaction(&mut conn, input).map_err(map_err)
}

#[tauri::command]
fn delete_transaction(state: tauri::State<AppState>, id: i64) -> Result<(), String> {
    let mut conn = state.db.lock().map_err(map_err)?;
    db::delete_transaction(&mut conn, id).map_err(map_err)
}

#[tauri::command]
fn list_loans(state: tauri::State<AppState>) -> Result<Vec<Loan>, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::list_loans(&conn).map_err(map_err)
}

#[tauri::command]
fn create_loan(state: tauri::State<AppState>, input: NewLoan) -> Result<Loan, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::create_loan(&conn, input).map_err(map_err)
}

#[tauri::command]
fn delete_loan(state: tauri::State<AppState>, id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::delete_loan(&conn, id).map_err(map_err)
}

#[tauri::command]
fn list_loan_payments(state: tauri::State<AppState>, loan_id: i64) -> Result<Vec<LoanPayment>, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::list_loan_payments(&conn, loan_id).map_err(map_err)
}

#[tauri::command]
fn record_loan_payment(state: tauri::State<AppState>, input: NewLoanPayment) -> Result<Loan, String> {
    let mut conn = state.db.lock().map_err(map_err)?;
    db::record_loan_payment(&mut conn, input).map_err(map_err)
}

#[tauri::command]
fn list_budgets(state: tauri::State<AppState>, month: String) -> Result<Vec<BudgetStatus>, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::list_budgets(&conn, &month).map_err(map_err)
}

#[tauri::command]
fn upsert_budget(state: tauri::State<AppState>, input: UpsertBudget) -> Result<Vec<BudgetStatus>, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::upsert_budget(&conn, input).map_err(map_err)
}

#[tauri::command]
fn delete_budget(state: tauri::State<AppState>, id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::delete_budget(&conn, id).map_err(map_err)
}

#[tauri::command]
fn get_dashboard_summary(state: tauri::State<AppState>, month: String) -> Result<DashboardSummary, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::get_dashboard_summary(&conn, &month).map_err(map_err)
}

#[tauri::command]
fn export_transactions_csv(state: tauri::State<AppState>, month: Option<String>) -> Result<String, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::export_transactions_csv(&conn, month.as_deref()).map_err(map_err)
}

#[tauri::command]
fn has_pin(state: tauri::State<AppState>) -> Result<bool, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::has_pin(&conn).map_err(map_err)
}

#[tauri::command]
fn set_pin(state: tauri::State<AppState>, pin: Option<String>) -> Result<(), String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::set_pin(&conn, pin.as_deref()).map_err(map_err)
}

#[tauri::command]
fn change_pin(
    state: tauri::State<AppState>,
    current_pin: Option<String>,
    new_pin: Option<String>,
) -> Result<bool, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::change_pin(&conn, current_pin.as_deref(), new_pin.as_deref()).map_err(map_err)
}

#[tauri::command]
fn verify_pin(state: tauri::State<AppState>, pin: String) -> Result<bool, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::verify_pin(&conn, &pin).map_err(map_err)
}

#[tauri::command]
fn list_recurring(state: tauri::State<AppState>) -> Result<Vec<RecurringTransaction>, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::list_recurring(&conn).map_err(map_err)
}

#[tauri::command]
fn create_recurring(state: tauri::State<AppState>, input: NewRecurringTransaction) -> Result<RecurringTransaction, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::create_recurring(&conn, input).map_err(map_err)
}

#[tauri::command]
fn toggle_recurring(state: tauri::State<AppState>, id: i64, active: bool) -> Result<(), String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::toggle_recurring(&conn, id, active).map_err(map_err)
}

#[tauri::command]
fn delete_recurring(state: tauri::State<AppState>, id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::delete_recurring(&conn, id).map_err(map_err)
}

#[tauri::command]
fn process_due_recurring(state: tauri::State<AppState>, today: String) -> Result<usize, String> {
    let mut conn = state.db.lock().map_err(map_err)?;
    db::process_due_recurring(&mut conn, &today).map_err(map_err)
}

#[tauri::command]
fn export_backup_json(state: tauri::State<AppState>) -> Result<String, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::export_backup_json(&conn).map_err(map_err)
}

#[tauri::command]
fn import_backup_json(state: tauri::State<AppState>, json_str: String) -> Result<(), String> {
    let mut conn = state.db.lock().map_err(map_err)?;
    db::import_backup_json(&mut conn, &json_str).map_err(map_err)
}

#[tauri::command]
fn update_wallet(state: tauri::State<AppState>, id: i64, input: NewWallet) -> Result<Wallet, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::update_wallet(&conn, id, input).map_err(map_err)
}

#[tauri::command]
fn update_transaction(state: tauri::State<AppState>, id: i64, input: NewTransaction) -> Result<Transaction, String> {
    let mut conn = state.db.lock().map_err(map_err)?;
    db::update_transaction(&mut conn, id, input).map_err(map_err)
}

#[tauri::command]
fn copy_budgets_from_month(state: tauri::State<AppState>, from_month: String, to_month: String) -> Result<Vec<BudgetStatus>, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::copy_budgets_from_month(&conn, &from_month, &to_month).map_err(map_err)
}

#[tauri::command]
fn get_cash_flow_forecast(state: tauri::State<AppState>, today: String) -> Result<CashFlowForecast, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::get_cash_flow_forecast(&conn, &today).map_err(map_err)
}

#[tauri::command]
fn create_category(state: tauri::State<AppState>, input: NewCategory) -> Result<Category, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::create_category(&conn, input).map_err(map_err)
}

#[tauri::command]
fn update_category(state: tauri::State<AppState>, id: i64, input: NewCategory) -> Result<Category, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::update_category(&conn, id, input).map_err(map_err)
}

#[tauri::command]
fn archive_category(state: tauri::State<AppState>, id: i64, archived: bool) -> Result<(), String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::archive_category(&conn, id, archived).map_err(map_err)
}

#[tauri::command]
fn update_loan(state: tauri::State<AppState>, id: i64, input: NewLoan) -> Result<Loan, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::update_loan(&conn, id, input).map_err(map_err)
}

#[tauri::command]
fn update_recurring(state: tauri::State<AppState>, id: i64, input: NewRecurringTransaction) -> Result<RecurringTransaction, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::update_recurring(&conn, id, input).map_err(map_err)
}

#[tauri::command]
fn import_transactions_batch(state: tauri::State<AppState>, items: Vec<NewTransaction>) -> Result<CsvImportResult, String> {
    let mut conn = state.db.lock().map_err(map_err)?;
    db::import_transactions_batch(&mut conn, items).map_err(map_err)
}

#[tauri::command]
fn undo_import_batch(state: tauri::State<AppState>, ids: Vec<i64>) -> Result<usize, String> {
    let mut conn = state.db.lock().map_err(map_err)?;
    db::undo_import_batch(&mut conn, ids).map_err(map_err)
}

#[tauri::command]
fn simulate_debt_payoff(state: tauri::State<AppState>, extra_monthly: f64, strategy: String, today: String) -> Result<DebtPayoffPlan, String> {
    let conn = state.db.lock().map_err(map_err)?;
    db::simulate_debt_payoff(&conn, extra_monthly, &strategy, &today).map_err(map_err)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let app_dir = app
                .path()
                .app_data_dir()
                .expect("failed to resolve app data dir");
            std::fs::create_dir_all(&app_dir)?;
            let db_path = app_dir.join("masarifi.db");
            let conn = db::init_db(&db_path)?;
            app.manage(AppState {
                db: Mutex::new(conn),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_settings,
            update_settings,
            list_wallets,
            create_wallet,
            update_wallet,
            delete_wallet,
            list_categories,
            create_category,
            update_category,
            archive_category,
            list_transactions,
            create_transaction,
            update_transaction,
            delete_transaction,
            import_transactions_batch,
            undo_import_batch,
            list_loans,
            create_loan,
            update_loan,
            delete_loan,
            list_loan_payments,
            record_loan_payment,
            simulate_debt_payoff,
            list_budgets,
            upsert_budget,
            delete_budget,
            copy_budgets_from_month,
            get_dashboard_summary,
            get_cash_flow_forecast,
            export_transactions_csv,
            has_pin,
            set_pin,
            change_pin,
            verify_pin,
            list_recurring,
            create_recurring,
            update_recurring,
            toggle_recurring,
            delete_recurring,
            process_due_recurring,
            export_backup_json,
            import_backup_json,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
