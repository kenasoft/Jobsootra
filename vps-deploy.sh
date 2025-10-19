#!/bin/bash

# JobSootra.com VPS Deployment Script
# For Ubuntu 24.04 LTS

set -e  # Exit on error

echo "========================================"
echo "  JobSootra.com VPS Deployment"
echo "========================================"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}Please run as root (sudo)${NC}"
    exit 1
fi

echo -e "${YELLOW}[1/10] Updating system...${NC}"
apt update && apt upgrade -y
echo -e "${GREEN}✓ System updated${NC}"
echo ""

echo -e "${YELLOW}[2/10] Installing Node.js 20.x...${NC}"
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
echo -e "${GREEN}✓ Node.js $(node --version) installed${NC}"
echo ""

echo -e "${YELLOW}[3/10] Installing essential tools...${NC}"
apt install -y git build-essential nginx
npm install -g pm2
echo -e "${GREEN}✓ Tools installed${NC}"
echo ""

echo -e "${YELLOW}[4/10] Configuring firewall...${NC}"
ufw allow OpenSSH
ufw allow 'Nginx HTTP'
ufw allow 'Nginx HTTPS'
echo "y" | ufw enable
echo -e "${GREEN}✓ Firewall configured${NC}"
echo ""

echo -e "${YELLOW}[5/10] Creating deployment user...${NC}"
if id "jobsootra" &>/dev/null; then
    echo "User jobsootra already exists"
else
    adduser --disabled-password --gecos "" jobsootra
    usermod -aG sudo jobsootra
    echo -e "${GREEN}✓ User jobsootra created${NC}"
fi
echo ""

echo -e "${YELLOW}[6/10] Cloning repository...${NC}"
cd /home/jobsootra
if [ -d "Jobsootra" ]; then
    echo "Repository already exists, pulling latest..."
    cd Jobsootra
    sudo -u jobsootra git pull origin master
else
    sudo -u jobsootra git clone https://github.com/kenasoft/Jobsootra.git
    cd Jobsootra
fi
echo -e "${GREEN}✓ Repository ready${NC}"
echo ""

echo -e "${YELLOW}[7/10] Installing dependencies...${NC}"
sudo -u jobsootra npm install
cd backend
sudo -u jobsootra npm install
cd ..
echo -e "${GREEN}✓ Dependencies installed${NC}"
echo ""

echo -e "${YELLOW}[8/10] Environment files...${NC}"
echo -e "${RED}⚠ IMPORTANT: You need to create environment files manually:${NC}"
echo "  1. backend/.env.production"
echo "  2. .env.production"
echo ""
echo "Press Enter when environment files are ready..."
read

echo -e "${YELLOW}[9/10] Setting up database...${NC}"
cd backend
sudo -u jobsootra npx prisma generate
sudo -u jobsootra npx prisma migrate deploy
cd ..
echo -e "${GREEN}✓ Database setup complete${NC}"
echo ""

echo -e "${YELLOW}[10/10] Building applications...${NC}"
sudo -u jobsootra npm run build
cd backend
sudo -u jobsootra npm run build
cd ..
echo -e "${GREEN}✓ Applications built${NC}"
echo ""

echo "========================================"
echo -e "${GREEN}  Setup Complete!${NC}"
echo "========================================"
echo ""
echo "Next steps:"
echo "1. Start applications with PM2:"
echo "   cd /home/jobsootra/Jobsootra/backend"
echo "   pm2 start dist/main.js --name jobsootra-backend"
echo "   cd /home/jobsootra/Jobsootra"
echo "   pm2 start npm --name jobsootra-frontend -- start"
echo ""
echo "2. Configure Nginx (see VPS_UBUNTU_DEPLOYMENT.md)"
echo ""
echo "3. Setup SSL with Certbot"
echo ""
