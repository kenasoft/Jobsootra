# Reset PostgreSQL Password - Step by Step

## Option 1: Reset Password (Recommended)

### Step 1: Stop PostgreSQL Service
```powershell
Stop-Service postgresql-x64-17
```

### Step 2: Edit pg_hba.conf
1. Open this file as Administrator:
   ```
   C:\Program Files\PostgreSQL\17\data\pg_hba.conf
   ```

2. Find these lines (around line 80-90):
   ```
   # IPv4 local connections:
   host    all             all             127.0.0.1/32            scram-sha-256
   # IPv6 local connections:
   host    all             all             ::1/128                 scram-sha-256
   ```

3. Change `scram-sha-256` to `trust`:
   ```
   # IPv4 local connections:
   host    all             all             127.0.0.1/32            trust
   # IPv6 local connections:
   host    all             all             ::1/128                 trust
   ```

4. Save the file

### Step 3: Start PostgreSQL Service
```powershell
Start-Service postgresql-x64-17
```

### Step 4: Connect and Set New Password
```powershell
cd "C:\Program Files\PostgreSQL\17\bin"
.\psql.exe -U postgres -d postgres
```

### Step 5: Set New Password (in psql prompt)
```sql
ALTER USER postgres WITH PASSWORD 'newpassword123';
\q
```

### Step 6: Revert pg_hba.conf
1. Open `C:\Program Files\PostgreSQL\17\data\pg_hba.conf` again
2. Change `trust` back to `scram-sha-256`
3. Save the file

### Step 7: Restart PostgreSQL
```powershell
Restart-Service postgresql-x64-17
```

### Step 8: Update .env file
Update the DATABASE_URL in your .env file:
```
DATABASE_URL="postgresql://postgres:newpassword123@localhost:5432/joblomo?schema=public"
```

---

## Option 2: Try to Remember Password

Common passwords to try:
- The password you use for Windows
- postgres
- admin
- root
- password
- 12345
- Empty (no password)

---

## Option 3: Check Installation Notes

Look for password in:
- Desktop files from PostgreSQL installation
- `C:\Program Files\PostgreSQL\17\installation_summary.log`
- Any text files you created during installation
