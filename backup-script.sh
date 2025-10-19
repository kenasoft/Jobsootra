#!/bin/bash

# JobSootra.com Daily Backup Script
# Backs up VPS to your Hostinger 99 site hosting plan

# Configuration
BACKUP_DIR="/root/backups"
APP_DIR="/root/Jobsootra"
DATE=$(date +%Y-%m-%d-%H%M)
BACKUP_NAME="jobsootra-backup-$DATE"

# Your 99 site hosting FTP details (UPDATE THESE!)
FTP_HOST="ftp.yourdomain.com"
FTP_USER="your-ftp-username"
FTP_PASS="your-ftp-password"
FTP_DIR="/backups"

# Keep only last 7 days of backups
RETENTION_DAYS=7

echo "========================================"
echo "  JobSootra Backup - $DATE"
echo "========================================"
echo ""

# Create backup directory
mkdir -p $BACKUP_DIR
cd $BACKUP_DIR

echo "[1/6] Creating backup directory..."
mkdir -p $BACKUP_NAME
cd $BACKUP_NAME

# Backup application files
echo "[2/6] Backing up application files..."
tar -czf app-files.tar.gz -C $APP_DIR \
    --exclude='node_modules' \
    --exclude='.next' \
    --exclude='backend/dist' \
    --exclude='backend/node_modules' \
    .

# Backup environment files
echo "[3/6] Backing up environment files..."
cp $APP_DIR/.env.production env-frontend.txt
cp $APP_DIR/backend/.env.production env-backend.txt

# Backup Nginx config
echo "[4/6] Backing up Nginx config..."
cp /etc/nginx/sites-available/jobsootra nginx-config.txt

# Backup PM2 config
echo "[5/6] Backing up PM2 config..."
pm2 save
cp ~/.pm2/dump.pm2 pm2-config.json

# Create backup info file
echo "[6/6] Creating backup info..."
cat > backup-info.txt << EOF
Backup Date: $DATE
Application: JobSootra.com
VPS: Hostinger KVM1
Database: Neon PostgreSQL (separate backups)
Node Version: $(node --version)
PM2 Version: $(pm2 --version)
EOF

# Compress entire backup
cd ..
echo "Compressing backup..."
tar -czf $BACKUP_NAME.tar.gz $BACKUP_NAME
rm -rf $BACKUP_NAME

# Upload to FTP (your 99 site hosting)
echo "Uploading to FTP..."
ftp -inv $FTP_HOST << EOF
user $FTP_USER $FTP_PASS
binary
cd $FTP_DIR
put $BACKUP_NAME.tar.gz
bye
EOF

# Clean old backups (keep last 7 days)
echo "Cleaning old backups..."
find $BACKUP_DIR -name "jobsootra-backup-*.tar.gz" -mtime +$RETENTION_DAYS -delete

echo ""
echo "========================================"
echo "  Backup Complete!"
echo "========================================"
echo "Backup file: $BACKUP_NAME.tar.gz"
echo "Location: Local + FTP uploaded"
echo ""

# Optional: Send notification (if you have email configured)
# echo "Backup completed successfully" | mail -s "JobSootra Backup - $DATE" your@email.com
