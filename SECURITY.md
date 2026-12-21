# Security Policy

## Reporting a Vulnerability
If you discover a security issue in **Mizaniyati (ميزانيتي)**, please report it responsibly by opening a private security advisory on GitHub or contacting the maintainer via GitHub Issues without disclosing exploit details publicly until a fix is released.

## Scope & Architecture Notes
- All financial data is stored locally in SQLite (`masarifi.db`).
- The optional PIN locks the local UI; it does not encrypt the SQLite database file or JSON backups on disk.
- No telemetry or background network calls are performed; update checks run only on manual user action.
