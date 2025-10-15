# Script to Create Test Jobs for Joblomo
Write-Host "🚀 Creating Test Jobs for Joblomo" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:4000/api"

# Step 1: Register Company Admin
Write-Host "Step 1: Registering Company Admin..." -ForegroundColor Yellow
try {
    $registerResponse = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method POST -ContentType "application/json" -Body '{"email":"company@joblomo.com","password":"Test123!","name":"Tech Corp Admin","role":"COMPANY_ADMIN"}' -ErrorAction Stop
    Write-Host "✅ Company Admin registered successfully!" -ForegroundColor Green
} catch {
    if ($_.Exception.Response.StatusCode -eq 409) {
        Write-Host "⚠️  Company Admin already exists, continuing..." -ForegroundColor Yellow
    } else {
        Write-Host "❌ Failed to register: $($_.Exception.Message)" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""

# Step 2: Login
Write-Host "Step 2: Logging in..." -ForegroundColor Yellow
try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"company@joblomo.com","password":"Test123!"}' -ErrorAction Stop
    $token = $loginResponse.access_token
    Write-Host "✅ Login successful!" -ForegroundColor Green
} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Step 3: Create Company
Write-Host "Step 3: Creating company profile..." -ForegroundColor Yellow
try {
    $companyResponse = Invoke-RestMethod -Uri "$baseUrl/companies" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"name":"Tech Innovations Inc","description":"Leading technology company specializing in AI and Cloud solutions","industry":"Technology","size":"51-200","location":"Bangalore, India","website":"https://techinnovations.com"}' -ErrorAction Stop
    Write-Host "✅ Company created successfully!" -ForegroundColor Green
} catch {
    if ($_.Exception.Response.StatusCode -eq 409) {
        Write-Host "⚠️  Company already exists, continuing..." -ForegroundColor Yellow
    } else {
        Write-Host "❌ Failed to create company: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host ""

# Step 4: Create Jobs
Write-Host "Step 4: Creating test jobs..." -ForegroundColor Yellow
Write-Host ""

# Job 1
Write-Host "Creating Job 1: Senior Full Stack Developer..." -ForegroundColor Cyan
try {
    Invoke-RestMethod -Uri "$baseUrl/jobs" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"title":"Senior Full Stack Developer","description":"We are looking for an experienced full stack developer to join our team.\n\nResponsibilities:\n• Design and develop scalable web applications\n• Work with React, Node.js, and PostgreSQL\n• Collaborate with cross-functional teams\n• Write clean, maintainable code\n\nRequirements:\n• 4-7 years of experience in full stack development\n• Strong knowledge of React and Node.js\n• Experience with PostgreSQL or similar databases\n• Good understanding of cloud platforms (AWS/Azure)","location":"Bangalore, India","salary":"₹15-25 LPA","experience":"4-7 years","type":"Full Time","skills":["React","Node.js","TypeScript","PostgreSQL","AWS","Docker"],"benefits":["Health Insurance","Work from Home","Flexible Hours","Learning Budget","Team Outings"]}' -ErrorAction Stop | Out-Null
    Write-Host "✅ Job 1 created!" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Job 2
Write-Host "Creating Job 2: Product Designer..." -ForegroundColor Cyan
try {
    Invoke-RestMethod -Uri "$baseUrl/jobs" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"title":"Product Designer","description":"Join our design team to create beautiful and intuitive user experiences.\n\nWhat you will do:\n• Design user interfaces for web and mobile apps\n• Create wireframes, prototypes, and high-fidelity designs\n• Conduct user research and usability testing\n• Collaborate with developers and product managers\n\nWhat we are looking for:\n• 3-5 years of product design experience\n• Proficiency in Figma and other design tools\n• Strong portfolio showcasing your work\n• Understanding of design systems","location":"Mumbai, India","salary":"₹12-20 LPA","experience":"3-5 years","type":"Full Time","skills":["Figma","UI/UX","Prototyping","Design Systems","User Research"],"benefits":["Health Insurance","Creative Freedom","Mac Book Pro","Design Conferences"]}' -ErrorAction Stop | Out-Null
    Write-Host "✅ Job 2 created!" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Job 3
Write-Host "Creating Job 3: Backend Engineer..." -ForegroundColor Cyan
try {
    Invoke-RestMethod -Uri "$baseUrl/jobs" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"title":"Backend Engineer","description":"Build scalable backend systems and APIs for our growing platform.\n\nKey Responsibilities:\n• Design and implement RESTful APIs\n• Work with microservices architecture\n• Optimize database queries and performance\n• Deploy and maintain cloud infrastructure\n\nRequirements:\n• 5-8 years of backend development experience\n• Expert in Node.js or Python\n• Experience with Docker and Kubernetes\n• Strong understanding of system design","location":"Remote","salary":"₹18-30 LPA","experience":"5-8 years","type":"Remote","skills":["Node.js","Python","Docker","Kubernetes","Microservices","Redis"],"benefits":["Remote Work","Equity","Health Insurance","Learning Budget","Flexible Hours"]}' -ErrorAction Stop | Out-Null
    Write-Host "✅ Job 3 created!" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Job 4
Write-Host "Creating Job 4: DevOps Engineer..." -ForegroundColor Cyan
try {
    Invoke-RestMethod -Uri "$baseUrl/jobs" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"title":"DevOps Engineer","description":"Join our infrastructure team to build and maintain our cloud platform.\n\nWhat you will do:\n• Manage CI/CD pipelines\n• Monitor and optimize cloud infrastructure\n• Implement security best practices\n• Automate deployment processes\n\nRequirements:\n• 3-6 years of DevOps experience\n• Strong knowledge of AWS or Azure\n• Experience with Terraform and Ansible\n• Good scripting skills (Bash, Python)","location":"Hyderabad, India","salary":"₹16-28 LPA","experience":"3-6 years","type":"Full Time","skills":["AWS","Terraform","Kubernetes","CI/CD","Monitoring","Ansible"],"benefits":["Health Insurance","Work from Home","Certifications","Stock Options"]}' -ErrorAction Stop | Out-Null
    Write-Host "✅ Job 4 created!" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Job 5
Write-Host "Creating Job 5: Frontend Developer..." -ForegroundColor Cyan
try {
    Invoke-RestMethod -Uri "$baseUrl/jobs" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"title":"Frontend Developer","description":"Create amazing user interfaces with modern web technologies.\n\nResponsibilities:\n• Build responsive web applications\n• Implement pixel-perfect designs\n• Optimize application performance\n• Write reusable components\n\nRequirements:\n• 2-4 years of frontend development\n• Expert in React and TypeScript\n• Experience with state management (Redux/Zustand)\n• Understanding of web performance optimization","location":"Pune, India","salary":"₹10-18 LPA","experience":"2-4 years","type":"Full Time","skills":["React","TypeScript","Redux","CSS","HTML","Next.js"],"benefits":["Health Insurance","Flexible Hours","Learning Budget","Team Events"]}' -ErrorAction Stop | Out-Null
    Write-Host "✅ Job 5 created!" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "=================================" -ForegroundColor Cyan
Write-Host "✨ Test jobs created successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Now you can:" -ForegroundColor Yellow
Write-Host "1. Open http://localhost:3000/jobs" -ForegroundColor White
Write-Host "2. Browse and search jobs" -ForegroundColor White
Write-Host "3. Click on any job to view details" -ForegroundColor White
Write-Host ""
Write-Host "Happy Testing! 🚀" -ForegroundColor Cyan
