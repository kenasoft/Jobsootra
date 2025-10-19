# 🚀 VPS Quick Start - JobSootra.com

**Ultra-quick deployment guide for Ubuntu 24.04 LTS VPS**

---

## 📋 Prerequisites

- ✅ Hostinger VPS with Ubuntu 24.04 LTS
- ✅ Root SSH access
- ✅ VPS IP address
- ✅ Domain pointed to VPS IP

---

## ⚡ Quick Deploy (Copy-Paste Commands)

### **Step 1: Connect to VPS**

```bash
ssh root@YOUR_VPS_IP
```

---

### **Step 2: One-Command Setup**

```bash
# Update system
apt update && apt upgrade -y

# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Install tools
apt install -y git build-essential nginx
npm install -g pm2

# Configure firewall
ufw allow OpenSSH && ufw allow 'Nginx HTTP' && ufw allow 'Nginx HTTPS'
echo "y" | ufw enable
```

---

### **Step 3: Clone & Setup**

```bash
# Clone repository
cd /root
git clone https://github.com/kenasoft/Jobsootra.git
cd Jobsootra

# Install dependencies
npm install
cd backend && npm install && cd ..
```

---

### **Step 4: Create Environment Files**

**Backend:**
```bash
cd backend
nano .env.production
```

Paste:
```env
DATABASE_URL="postgresql://neondb_owner:npg_vAJbzK58UQMk@ep-bitter-fog-a1xptgzj-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
JWT_SECRET="9a8f3aeb42b6a04e000f0ac64026db18eeafcbb4401c01250ce84b010bcb469ef8136b0ac8cc814302ac62d6043343ab9ccf3d8b5160a6e4a882aa1f9f14df1d"
PORT=4000
NODE_ENV=production
FRONTEND_URL="https://www.jobsootra.com"
```

Save: `Ctrl+X`, `Y`, `Enter`

**Frontend:**
```bash
cd ..
nano .env.production
```

Paste:
```env
NEXT_PUBLIC_API_URL=https://www.jobsootra.com/api
```

Save: `Ctrl+X`, `Y`, `Enter`

---

### **Step 5: Database & Build**

```bash
# Setup database
cd backend
npx prisma generate
npx prisma migrate deploy
cd ..

# Build applications
npm run build
cd backend && npm run build && cd ..
```

---

### **Step 6: Start with PM2**

```bash
# Start backend
cd backend
pm2 start dist/main.js --name jobsootra-backend
cd ..

# Start frontend
pm2 start npm --name jobsootra-frontend -- start

# Save PM2 config
pm2 save
pm2 startup
# Run the command it shows

# Check status
pm2 status
```

---

### **Step 7: Configure Nginx**

```bash
nano /etc/nginx/sites-available/jobsootra
```

Paste:
```nginx
server {
    listen 80;
    server_name www.jobsootra.com jobsootra.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    client_max_body_size 10M;
}
```

Save and enable:
```bash
ln -s /etc/nginx/sites-available/jobsootra /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default
nginx -t
systemctl restart nginx
```

---

### **Step 8: Setup SSL**

```bash
# Install Certbot
apt install -y certbot python3-certbot-nginx

# Get certificate
certbot --nginx -d www.jobsootra.com -d jobsootra.com
# Follow prompts, choose option 2 (redirect to HTTPS)
```

---

## ✅ Done! Visit: https://www.jobsootra.com

---

## 🔄 Update Application Later

```bash
ssh root@YOUR_VPS_IP
cd /root/Jobsootra
git pull origin master
npm install && cd backend && npm install && cd ..
npm run build && cd backend && npm run build && cd ..
pm2 restart all
```

---

## 📊 Useful Commands

```bash
# Check status
pm2 status

# View logs
pm2 logs

# Restart apps
pm2 restart all

# Monitor
pm2 monit

# Nginx status
systemctl status nginx

# View Nginx logs
tail -f /var/log/nginx/error.log
```

---

## 🆘 Troubleshooting

**App not starting?**
```bash
pm2 logs
```

**Nginx error?**
```bash
nginx -t
tail -f /var/log/nginx/error.log
```

**Database connection failed?**
```bash
cd /root/Jobsootra/backend
cat .env.production
```

---

## 📞 Need Help?

See detailed guide: **VPS_UBUNTU_DEPLOYMENT.md**

---

**Total Time: ~30 minutes** ⏱️

**Your site will be live at: https://www.jobsootra.com** 🎉
