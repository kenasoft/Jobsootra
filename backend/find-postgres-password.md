# How to Find Your PostgreSQL Password

PostgreSQL is running on your system! Now you need to find the correct password.

## Method 1: Check Installation Files

Look for a file that might contain the password you set during installation:
- Check your Desktop for any PostgreSQL installation notes
- Look in `C:\Program Files\PostgreSQL\17\` for any README files

## Method 2: Reset PostgreSQL Password

If you don't remember the password, reset it:

### Step 1: Open Command Prompt as Administrator

### Step 2: Navigate to PostgreSQL bin directory:
```cmd
cd "C:\Program Files\PostgreSQL\17\bin"
```

### Step 3: Connect to PostgreSQL (it might prompt for password):
```cmd
psql -U postgres
```

If it asks for a password and you don't know it, follow Step 4.

### Step 4: Reset Password (if needed)

1. Stop PostgreSQL service:
```powershell
Stop-Service postgresql-x64-17
```

2. Edit `pg_hba.conf` file:
   - Location: `C:\Program Files\PostgreSQL\17\data\pg_hba.conf`
   - Find lines with `md5` or `scram-sha-256`
   - Temporarily change them to `trust`
   - Example:
     ```
     # IPv4 local connections:
     host    all             all             127.0.0.1/32            trust
     ```

3. Start PostgreSQL service:
```powershell
Start-Service postgresql-x64-17
```

4. Connect without password:
```cmd
cd "C:\Program Files\PostgreSQL\17\bin"
psql -U postgres
```

5. Set new password:
```sql
ALTER USER postgres WITH PASSWORD 'your_new_password';
\q
```

6. **IMPORTANT**: Revert `pg_hba.conf` back to `scram-sha-256` or `md5`

7. Restart PostgreSQL:
```powershell
Restart-Service postgresql-x64-17
```

## Method 3: Try Common Passwords

Try these common default passwords:
- `postgres`
- `admin`
- `password`
- `root`
- `12345`
- Your Windows password
- Empty password (just press Enter)

## After Finding Password

Update the `.env` file in the backend folder:
```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/joblomo?schema=public"
```

Replace `YOUR_PASSWORD` with your actual PostgreSQL password.
