# 🚀 JobSootra.com - VPS Ubuntu 24.04 LTS Deployment Guide

**Complete deployment guide for Hostinger VPS with Ubuntu 24.04 LTS**

---

## ✅ Why VPS is Better:

1. ✅ **Full Control** - Root access, install anything
2. ✅ **Better Performance** - Dedicated resources
3. ✅ **No Restrictions** - Run any Node.js version
4. ✅ **Easier Setup** - Direct Nginx + PM2 configuration
5. ✅ **Scalable** - Upgrade resources anytime

---

## 📋 What You Have:

- ✅ Hostinger VPS with Ubuntu 24.04 LTS
- ✅ Neon PostgreSQL database
- ✅ Code on GitHub: https://github.com/kenasoft/Jobsootra
- ✅ Domain: www.jobsootra.com

---

## ⏱️ Total Time: ~45 minutes

---

# 🔧 Part 1: Initial VPS Setup (15 min)

## Step 1: Connect to Your VPS

```bash
# Get your VPS IP from Hostinger panel
# Connect via SSH
ssh root@YOUR_VPS_IP

# Or if you have a username:
ssh your-username@YOUR_VPS_IP
```

---

## Step 2: Update System

```bash
# Update package lists
sudo apt update

# Upgrade packages
sudo apt upgrade -y
```

---

## Step 3: Install Node.js 20.x (LTS)

```bash
# Install Node.js 20.x LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version  # Should show v20.x.x
npm --version   # Should show 10.x.x
```

---

## Step 4: Install Essential Tools

```bash
# Install Git
sudo apt install -y git

# Install build tools
sudo apt install -y build-essential

# Install Nginx (web server)
sudo apt install -y nginx

# Install PM2 (process manager)
sudo npm install -g pm2
```

---

## Step 5: Configure Firewall

```bash
# Allow SSH
sudo ufw allow OpenSSH

# Allow HTTP
sudo ufw allow 'Nginx HTTP'

# Allow HTTPS
sudo ufw allow 'Nginx HTTPS'

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

---

# 📦 Part 2: Deploy Application (20 min)

## Step 6: Create Deployment User (Optional but Recommended)

```bash
# Create user
sudo adduser jobsootra
# Set password when prompted

# Add to sudo group
sudo usermod -aG sudo jobsootra

# Switch to new user
su - jobsootra
```

---

## Step 7: Clone Repository

```bash
# Navigate to home directory
cd ~

# Clone repository
git clone https://github.com/kenasoft/Jobsootra.git

# Enter directory
cd Jobsootra
```

---

## Step 8: Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

---

## Step 9: Create Environment Files

### **Backend Environment:**

```bash
cd backend
nano .env.production
```

**Paste this:**
```env
DATABASE_URL="postgresql://neondb_owner:npg_vAJbzK58UQMk@ep-bitter-fog-a1xptgzj-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
JWT_SECRET="9a8f3aeb42b6a04e000f0ac64026db18eeafcbb4401c01250ce84b010bcb469ef8136b0ac8cc814302ac62d6043343ab9ccf3d8b5160a6e4a882aa1f9f14df1d"
PORT=4000
NODE_ENV=production
FRONTEND_URL="https://www.jobsootra.com"
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
RESEND_API_KEY=""
```

**Save:** `Ctrl+X`, then `Y`, then `Enter`

### **Frontend Environment:**

```bash
cd ..
nano .env.production
```

**Paste this:**
```env
NEXT_PUBLIC_API_URL=https://www.jobsootra.com/api
```

**Save:** `Ctrl+X`, then `Y`, then `Enter`

---

## Step 10: Setup Database

```bash
cd backend

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Verify
echo "✓ Database setup complete!"

cd ..
```

---

## Step 11: Build Applications

```bash
# Build frontend
npm run build

# Build backend
cd backend
npm run build
cd ..
```

---

# 🚀 Part 3: Configure Services (10 min)

## Step 12: Setup PM2 (Process Manager)

### **Start Backend:**

```bash
cd ~/Jobsootra/backend

# Start backend with PM2
pm2 start dist/main.js --name jobsootra-backend --env production

# Check status
pm2 status
```

### **Start Frontend:**

```bash
cd ~/Jobsootra

# Start frontend with PM2
pm2 start npm --name jobsootra-frontend -- start

# Check status
pm2 status
```

### **Save PM2 Configuration:**

```bash
# Save current PM2 processes
pm2 save

# Setup PM2 to start on boot
pm2 startup

# Copy and run the command it shows
```

### **Useful PM2 Commands:**

```bash
# View logs
pm2 logs

# Restart apps
pm2 restart all

# Stop apps
pm2 stop all

# Monitor
pm2 monit
```

---

## Step 13: Configure Nginx

### **Create Nginx Configuration:**

```bash
sudo nano /etc/nginx/sites-available/jobsootra
```

**Paste this configuration:**

```nginx
server {
    listen 80;
    server_name www.jobsootra.com jobsootra.com;

    # Frontend (Next.js)
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Backend API (NestJS)
    location /api {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Increase upload size limit
    client_max_body_size 10M;
}
```

**Save:** `Ctrl+X`, then `Y`, then `Enter`

### **Enable Site:**

```bash
# Create symbolic link
sudo ln -s /etc/nginx/sites-available/jobsootra /etc/nginx/sites-enabled/

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx

# Check status
sudo systemctl status nginx
```

---

## Step 14: Setup SSL Certificate (FREE)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d www.jobsootra.com -d jobsootra.com

# Follow prompts:
# - Enter email
# - Agree to terms
# - Choose redirect HTTP to HTTPS (option 2)

# Test auto-renewal
sudo certbot renew --dry-run
```

**Certbot will automatically:**
- Get SSL certificate from Let's Encrypt
- Configure Nginx for HTTPS
- Setup auto-renewal

---

# ✅ Part 4: Verification & Testing (5 min)

## Step 15: Test Your Deployment

### **Check Services:**

```bash
# Check PM2 processes
pm2 status

# Check Nginx
sudo systemctl status nginx

# Check if ports are listening
sudo netstat -tulpn | grep -E '3000|4000|80|443'
```

### **Test Backend API:**

```bash
# Test health endpoint
curl http://localhost:4000/api/health

# Or from outside
curl https://www.jobsootra.com/api/health
```

### **Test Frontend:**

```bash
# Test locally
curl http://localhost:3000

# Or from outside
curl https://www.jobsootra.com
```

### **View Logs:**

```bash
# Backend logs
pm2 logs jobsootra-backend

# Frontend logs
pm2 logs jobsootra-frontend

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

---

# 🎉 Your Site is Live!

Visit: **https://www.jobsootra.com**

---

# 🔄 Future Updates

## Update Application:

```bash
# SSH into VPS
ssh root@YOUR_VPS_IP

# Navigate to project
cd ~/Jobsootra

# Pull latest changes
git pull origin master

# Install any new dependencies
npm install
cd backend && npm install && cd ..

# Run migrations if schema changed
cd backend && npx prisma migrate deploy && cd ..

# Rebuild
npm run build
cd backend && npm run build && cd ..

# Restart PM2 processes
pm2 restart all

# Done!
```

---

# 📊 Monitoring & Maintenance

## Check Application Status:

```bash
# PM2 dashboard
pm2 monit

# Detailed status
pm2 status

# View logs
pm2 logs
```

## Server Resources:

```bash
# CPU and Memory
htop

# Disk usage
df -h

# Check running processes
ps aux | grep node
```

## Restart Services:

```bash
# Restart applications
pm2 restart all

# Restart Nginx
sudo systemctl restart nginx

# Reboot server (if needed)
sudo reboot
```

---

# 🔒 Security Best Practices

## 1. Setup SSH Key Authentication:

```bash
# On your local machine:
ssh-keygen -t rsa -b 4096

# Copy to VPS:
ssh-copy-id root@YOUR_VPS_IP

# Disable password authentication:
sudo nano /etc/ssh/sshd_config
# Set: PasswordAuthentication no
sudo systemctl restart sshd
```

## 2. Keep System Updated:

```bash
# Regular updates
sudo apt update && sudo apt upgrade -y

# Auto-updates (optional)
sudo apt install unattended-upgrades
```

## 3. Setup Fail2Ban:

```bash
# Install
sudo apt install -y fail2ban

# Enable
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

---

# 🆘 Troubleshooting

## Application Won't Start:

```bash
# Check PM2 logs
pm2 logs

# Check if ports are in use
sudo lsof -i :3000
sudo lsof -i :4000

# Restart PM2
pm2 restart all
```

## Nginx Issues:

```bash
# Test configuration
sudo nginx -t

# Check logs
sudo tail -f /var/log/nginx/error.log

# Restart
sudo systemctl restart nginx
```

## Database Connection Failed:

```bash
# Test from VPS
cd ~/Jobsootra/backend
npx prisma studio
# Should open on port 5555

# Check environment variables
cat .env.production
```

## SSL Certificate Issues:

```bash
# Renew manually
sudo certbot renew

# Check certificate
sudo certbot certificates
```

---

# 📞 Quick Reference Commands

## SSH Connect:
```bash
ssh root@YOUR_VPS_IP
```

## Check Status:
```bash
pm2 status
sudo systemctl status nginx
```

## View Logs:
```bash
pm2 logs
sudo tail -f /var/log/nginx/error.log
```

## Restart:
```bash
pm2 restart all
sudo systemctl restart nginx
```

## Update App:
```bash
cd ~/Jobsootra
git pull origin master
npm install && cd backend && npm install && cd ..
npm run build && cd backend && npm run build && cd ..
pm2 restart all
```

---

# ✅ Deployment Checklist

- [ ] VPS Ubuntu 24.04 LTS ready
- [ ] Node.js 20.x installed
- [ ] Git, Nginx, PM2 installed
- [ ] Firewall configured
- [ ] Repository cloned
- [ ] Dependencies installed
- [ ] Environment files created
- [ ] Database migrations run
- [ ] Applications built
- [ ] PM2 processes started
- [ ] Nginx configured
- [ ] SSL certificate installed
- [ ] Domain pointed to VPS IP
- [ ] Site accessible via HTTPS
- [ ] All features tested

---

**Total Time: ~45 minutes**

**Your JobSootra.com is production-ready on VPS!** 🚀
