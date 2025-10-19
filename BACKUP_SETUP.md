# 💾 Daily Backup Setup for JobSootra.com

**Use your existing 99 site hosting plan for FREE backups!**

---

## 🎯 Your Setup:

- ✅ **KVM1 VPS** - Running JobSootra.com
- ✅ **99 Site Hosting** - Use for backups (FREE!)
- ✅ **Neon Database** - Already has 7-day backups

**Smart strategy: Use what you already have!**

---

## 📊 What Gets Backed Up:

### **Included in Backup:**
- ✅ Application code
- ✅ Environment files
- ✅ Nginx configuration
- ✅ PM2 configuration
- ✅ Uploaded files (if any)

### **Not Needed (Already Safe):**
- ✅ Database → Neon has 7-day backups
- ✅ Source code → GitHub
- ✅ node_modules → Can reinstall

---

## 🚀 Setup Instructions (10 minutes)

### **Step 1: Get FTP Details from 99 Site Hosting**

1. Login to Hostinger panel
2. Go to your 99 site hosting
3. Find **FTP Accounts** or **File Manager**
4. Note down:
   - FTP Host: `ftp.yourdomain.com`
   - FTP Username: `your-username`
   - FTP Password: `your-password`

---

### **Step 2: Create Backup Directory on Hosting**

1. Login to your 99 site hosting File Manager
2. Create folder: `/backups`
3. This will store your VPS backups

---

### **Step 3: Setup Backup Script on VPS**

**SSH into your VPS:**

```bash
ssh root@YOUR_VPS_IP
```

**Create backup script:**

```bash
# Create script
nano /root/backup-jobsootra.sh
```

**Paste this script:**

```bash
#!/bin/bash

# JobSootra Daily Backup
BACKUP_DIR="/root/backups"
APP_DIR="/root/Jobsootra"
DATE=$(date +%Y-%m-%d-%H%M)
BACKUP_NAME="jobsootra-backup-$DATE"

# UPDATE THESE WITH YOUR FTP DETAILS!
FTP_HOST="ftp.yourdomain.com"
FTP_USER="your-ftp-username"
FTP_PASS="your-ftp-password"
FTP_DIR="/backups"

echo "Starting backup - $DATE"

# Create backup directory
mkdir -p $BACKUP_DIR/$BACKUP_NAME

# Backup application (exclude node_modules and build files)
tar -czf $BACKUP_DIR/$BACKUP_NAME/app.tar.gz \
    -C $APP_DIR \
    --exclude='node_modules' \
    --exclude='.next' \
    --exclude='backend/dist' \
    --exclude='backend/node_modules' \
    .

# Backup configs
cp $APP_DIR/.env.production $BACKUP_DIR/$BACKUP_NAME/
cp $APP_DIR/backend/.env.production $BACKUP_DIR/$BACKUP_NAME/backend-env
cp /etc/nginx/sites-available/jobsootra $BACKUP_DIR/$BACKUP_NAME/nginx.conf

# Create info file
cat > $BACKUP_DIR/$BACKUP_NAME/info.txt << EOF
Backup: $DATE
App: JobSootra.com
Node: $(node --version)
EOF

# Compress
cd $BACKUP_DIR
tar -czf $BACKUP_NAME.tar.gz $BACKUP_NAME
rm -rf $BACKUP_NAME

# Upload to FTP
curl -T $BACKUP_NAME.tar.gz ftp://$FTP_HOST$FTP_DIR/ --user $FTP_USER:$FTP_PASS

# Keep only last 7 backups locally
ls -t $BACKUP_DIR/jobsootra-backup-*.tar.gz | tail -n +8 | xargs -r rm

echo "Backup complete: $BACKUP_NAME.tar.gz"
```

**Save:** `Ctrl+X`, `Y`, `Enter`

**Make executable:**

```bash
chmod +x /root/backup-jobsootra.sh
```

---

### **Step 4: Test Backup**

```bash
# Run manually to test
/root/backup-jobsootra.sh

# Check if it worked
ls -lh /root/backups/

# Check on your 99 site hosting File Manager
# You should see the backup file in /backups folder
```

---

### **Step 5: Schedule Daily Backups**

**Setup cron job (runs daily at 2 AM):**

```bash
# Edit crontab
crontab -e

# Add this line (runs daily at 2 AM):
0 2 * * * /root/backup-jobsootra.sh >> /var/log/jobsootra-backup.log 2>&1

# Save and exit
```

**Verify cron job:**

```bash
crontab -l
```

---

## ✅ Backup is Now Automated!

**What happens:**
1. Every day at 2 AM
2. Script creates backup
3. Uploads to your 99 site hosting
4. Keeps last 7 backups locally
5. All backups stored on hosting

---

## 🔄 How to Restore from Backup

### **If You Need to Restore:**

**Step 1: Download backup from hosting**

```bash
# On VPS
cd /root
wget ftp://ftp.yourdomain.com/backups/jobsootra-backup-2025-10-19-0200.tar.gz \
    --ftp-user=your-username --ftp-password=your-password
```

**Step 2: Extract backup**

```bash
tar -xzf jobsootra-backup-2025-10-19-0200.tar.gz
cd jobsootra-backup-2025-10-19-0200
```

**Step 3: Restore files**

```bash
# Extract application
tar -xzf app.tar.gz -C /root/Jobsootra

# Restore environment files
cp .env.production /root/Jobsootra/
cp backend-env /root/Jobsootra/backend/.env.production

# Restore Nginx config
cp nginx.conf /etc/nginx/sites-available/jobsootra
systemctl restart nginx

# Reinstall dependencies
cd /root/Jobsootra
npm install
cd backend && npm install && cd ..

# Rebuild
npm run build
cd backend && npm run build && cd ..

# Restart apps
pm2 restart all
```

---

## 💰 Cost Breakdown

| Item | Cost |
|------|------|
| **VPS Backups to Hosting** | **FREE** ✅ |
| **Database Backups (Neon)** | **FREE** ✅ |
| **Code Backups (GitHub)** | **FREE** ✅ |
| **Total Extra Cost** | **$0** 🎉 |

**You're using resources you already pay for!**

---

## 📊 Backup Schedule

| What | Where | Frequency | Retention |
|------|-------|-----------|-----------|
| **Application Files** | 99 Hosting | Daily 2 AM | 7 days local + all on hosting |
| **Database** | Neon | Automatic | 7 days |
| **Code** | GitHub | Every push | Forever |

---

## 🔍 Monitor Backups

**Check backup logs:**

```bash
# View backup log
tail -f /var/log/jobsootra-backup.log

# List backups
ls -lh /root/backups/

# Check backup size
du -sh /root/backups/*
```

**Check on hosting:**
- Login to File Manager
- Go to `/backups` folder
- See all backup files

---

## 🎯 Alternative: Simpler rsync Method

If FTP is complicated, use rsync:

```bash
# Install rsync
apt install -y rsync

# Backup command (if you have SSH to hosting)
rsync -avz --exclude='node_modules' --exclude='.next' \
    /root/Jobsootra/ \
    your-user@your-hosting-server:/path/to/backups/
```

---

## 💡 Pro Tips

### **1. Test Restore Regularly**
```bash
# Every month, test restoring a backup
# Make sure you can actually recover
```

### **2. Backup Before Updates**
```bash
# Before major changes
/root/backup-jobsootra.sh
# Label it: "Before v2.0 update"
```

### **3. Monitor Disk Space**
```bash
# Check VPS disk space
df -h

# Check hosting disk space
# Via File Manager or panel
```

### **4. Email Notifications** (Optional)
```bash
# Install mail utility
apt install -y mailutils

# Add to backup script:
echo "Backup completed" | mail -s "JobSootra Backup" your@email.com
```

---

## 🆘 Troubleshooting

### **FTP Upload Fails**

```bash
# Test FTP connection
ftp ftp.yourdomain.com
# Enter username and password
# If it connects, FTP works

# Or use curl to test
curl ftp://ftp.yourdomain.com --user username:password
```

### **Backup Too Large**

```bash
# Check backup size
ls -lh /root/backups/

# If too large, exclude more:
# Add to tar command:
--exclude='*.log' --exclude='uploads/*'
```

### **Cron Job Not Running**

```bash
# Check cron service
systemctl status cron

# Check cron logs
grep CRON /var/log/syslog

# Test manually
/root/backup-jobsootra.sh
```

---

## ✅ Setup Checklist

- [ ] Got FTP details from 99 site hosting
- [ ] Created `/backups` folder on hosting
- [ ] Created backup script on VPS
- [ ] Updated FTP credentials in script
- [ ] Made script executable
- [ ] Tested backup manually
- [ ] Setup cron job for daily backups
- [ ] Verified backup appears on hosting
- [ ] Tested restore process

---

## 🎉 You're Protected!

**Your backup strategy:**
1. ✅ **Daily VPS backups** → 99 site hosting (FREE)
2. ✅ **Database backups** → Neon (automatic)
3. ✅ **Code backups** → GitHub (every push)

**Total cost: $0 extra!** 💰

---

**Need help setting this up? Let me know!** 🚀
