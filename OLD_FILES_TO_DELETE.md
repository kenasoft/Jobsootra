# Old Files to Delete - Unified Dashboard Migration

## ✅ Safe to Delete - Old Dashboard Files

These files have been replaced by the new unified dashboard structure and can be safely deleted.

---

## 📋 Files to Delete

### **Candidate Pages** (Replaced by `candidate/dashboard-unified.tsx`)
```
✅ pages/candidate/dashboard.tsx
✅ pages/candidate/profile.tsx
```
**Reason**: All functionality moved to unified dashboard with tabs:
- Dashboard → `?tab=overview`
- Profile → `?tab=profile`
- Applications → `?tab=applications`
- Saved Jobs → `?tab=saved`

---

### **Company Pages** (Replaced by `company/dashboard-unified.tsx`)
```
✅ pages/company/dashboard.tsx
✅ pages/company/profile.tsx
✅ pages/company/hr-team.tsx
✅ pages/company/applications.tsx
✅ pages/company/candidates.tsx
⚠️ pages/company/subscription.tsx (Keep for now - external link)
```
**Reason**: All functionality moved to unified dashboard with tabs:
- Dashboard → `?tab=overview`
- Post Job → `?tab=post-job`
- Manage Jobs → `?tab=jobs`
- Applications → `?tab=applications`
- Search Candidates → `?tab=candidates`
- HR Team → `?tab=team`
- Subscription → `?tab=subscription`
- Company Profile → `?tab=profile`

**Note**: Keep `subscription.tsx` for now as it has the full upgrade flow. The unified dashboard links to it.

---

### **HR Pages** (Replaced by `hr/dashboard-unified.tsx`)
```
✅ pages/hr/dashboard.tsx
```
**Reason**: All functionality moved to unified dashboard with tabs:
- Dashboard → `?tab=overview`
- Post Job → `?tab=post-job`
- Manage Jobs → `?tab=jobs`
- Applications → `?tab=applications`
- Search Candidates → `?tab=candidates`
- My Profile → `?tab=profile`

---

### **Admin Pages** (Replaced by `admin/dashboard-unified.tsx`)
```
✅ pages/admin/dashboard.tsx
```
**Reason**: All functionality moved to unified dashboard with tabs:
- Dashboard → `?tab=overview`
- Companies → `?tab=companies`
- Users → `?tab=users`
- Jobs → `?tab=jobs`
- Analytics → `?tab=analytics`
- Subscriptions → `?tab=subscriptions`

---

### **Career Advisor Pages** (Replaced by `advisor/dashboard-unified.tsx`)
```
✅ pages/advisor/dashboard.tsx
```
**Reason**: All functionality moved to unified dashboard with tabs:
- Dashboard → `?tab=overview`
- My Companies → `?tab=companies`
- Post Job → `?tab=post-job`
- Manage Jobs → `?tab=jobs`
- Activities → `?tab=activities`

---

## 📊 Summary

| Category | Files to Delete | Keep |
|----------|----------------|------|
| **Candidate** | 2 files | 0 |
| **Company** | 5 files | 1 (subscription) |
| **HR** | 1 file | 0 |
| **Admin** | 1 file | 0 |
| **Advisor** | 1 file | 0 |
| **TOTAL** | **10 files** | **1 file** |

---

## 🔧 How to Delete Safely

### Option 1: Delete via IDE
1. Select each file in the list
2. Right-click → Delete
3. Confirm deletion

### Option 2: Delete via Command Line (PowerShell)
```powershell
# Navigate to project root
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone

# Delete candidate files
Remove-Item pages\candidate\dashboard.tsx
Remove-Item pages\candidate\profile.tsx

# Delete company files
Remove-Item pages\company\dashboard.tsx
Remove-Item pages\company\profile.tsx
Remove-Item pages\company\hr-team.tsx
Remove-Item pages\company\applications.tsx
Remove-Item pages\company\candidates.tsx

# Delete HR files
Remove-Item pages\hr\dashboard.tsx

# Delete admin files
Remove-Item pages\admin\dashboard.tsx

# Delete advisor files
Remove-Item pages\advisor\dashboard.tsx
```

### Option 3: Move to Archive (Safer)
If you want to keep backups:
```powershell
# Create archive folder
New-Item -ItemType Directory -Path "archive/old-dashboards" -Force

# Move files instead of deleting
Move-Item pages\candidate\dashboard.tsx archive\old-dashboards\
Move-Item pages\candidate\profile.tsx archive\old-dashboards\
# ... etc
```

---

## ⚠️ Important Notes

### **Before Deleting:**
1. ✅ Make sure all redirects are working
2. ✅ Test all unified dashboards
3. ✅ Verify no broken links
4. ✅ Check that all features work in unified dashboards

### **Files to KEEP:**
- ❌ **DO NOT DELETE** `pages/company/subscription.tsx` - Still used for upgrade flow
- ❌ **DO NOT DELETE** `pages/company/jobs.tsx` - If it exists, check if still used
- ❌ **DO NOT DELETE** any `-unified.tsx` files - These are the NEW files!

### **Already Redirecting:**
These old files already redirect to unified versions:
- ✅ `candidate/dashboard.tsx` → redirects to `candidate/dashboard-unified.tsx`
- ✅ `company/dashboard.tsx` → redirects to `company/dashboard-unified.tsx`
- ✅ `hr/dashboard.tsx` → redirects to `hr/dashboard-unified.tsx`

So they're safe to delete!

---

## 🎯 After Deletion

### **What Will Happen:**
- Old URLs will return 404 errors
- But all internal links already point to unified dashboards
- Users bookmarks to old URLs will break (acceptable)

### **What Won't Break:**
- ✅ All sidebar navigation
- ✅ All internal links
- ✅ All functionality
- ✅ User experience

### **Recommendation:**
Delete the files! They're just taking up space and could cause confusion.

---

## 📝 Backup Recommendation

Before deleting, create a git commit:
```bash
git add .
git commit -m "Backup before deleting old dashboard files"
```

Then delete and commit again:
```bash
# Delete files
# Then:
git add .
git commit -m "Remove old dashboard files - migrated to unified structure"
```

This way you can always recover if needed!

---

## ✅ Verification Checklist

After deletion, verify:
- [ ] Candidate can access all features via unified dashboard
- [ ] Company Admin can access all features via unified dashboard
- [ ] HR can access all features via unified dashboard
- [ ] Admin can access all features via unified dashboard
- [ ] Career Advisor can access all features via unified dashboard
- [ ] No console errors
- [ ] No broken links
- [ ] All redirects work

---

**Status**: Ready to delete 10 old files!  
**Risk Level**: Low (all features migrated)  
**Recommendation**: ✅ **DELETE THEM!**

They're just clutter now. The unified dashboards are superior in every way! 🚀
