# Remaining Fixes - Summary

## 🎯 Issues to Fix

### 1. ✅ Application Status Management (HIGH PRIORITY)
**Problem**: Company Admin and HR cannot change application status  
**Current**: Only shows status badge (read-only)  
**Needed**: Add buttons to change status (Shortlist, Reject, Interview, etc.)

**Solution**:
- Add status action buttons to application cards
- Use `api.updateApplicationStatus(id, status, notes)`
- Add optional notes/feedback field
- Show success/error messages

**Status Options**:
- PENDING → Default
- SHORTLISTED → Candidate selected for next round
- INTERVIEW → Schedule interview
- REJECTED → Not selected
- OFFERED → Job offered
- HIRED → Candidate accepted

---

### 2. ✅ HR Team Not Visible (HIGH PRIORITY)
**Problem**: Company Admin cannot see existing HR managers  
**Current**: HR Team tab shows empty or "No HR team members yet"  
**Root Cause**: Data fetching or filtering issue

**Debug Steps**:
1. Check if `api.getUsers('HR')` is being called
2. Check if filtering by company ID is correct
3. Check console for errors
4. Verify HR data structure

**Solution**: Already implemented but needs verification

---

### 3. ✅ Search Candidates for HR (MEDIUM PRIORITY)
**Problem**: HR dashboard doesn't have candidates search feature  
**Current**: Company Admin has it, HR doesn't  
**Needed**: Copy candidates search UI to HR dashboard

**Solution**:
- Add candidates search UI to HR dashboard
- Reuse same component/code from Company Admin
- Handle subscription limits gracefully

---

## 📋 Implementation Plan

### Phase 1: Application Status Management

#### Company Admin Dashboard
```typescript
// Add handler
const handleUpdateApplicationStatus = async (appId: string, newStatus: string, notes?: string) => {
  try {
    await api.updateApplicationStatus(appId, newStatus, notes);
    showMessage('success', `Application ${newStatus.toLowerCase()}`);
    await fetchData();
  } catch (error: any) {
    showMessage('error', error.message || 'Failed to update status');
  }
};

// Update UI
<div className="flex items-center gap-2">
  <span className="status-badge">{app.status}</span>
  
  {app.status === 'PENDING' && (
    <>
      <button onClick={() => handleUpdateApplicationStatus(app.id, 'SHORTLISTED')}>
        ✅ Shortlist
      </button>
      <button onClick={() => handleUpdateApplicationStatus(app.id, 'REJECTED')}>
        ❌ Reject
      </button>
    </>
  )}
  
  {app.status === 'SHORTLISTED' && (
    <button onClick={() => handleUpdateApplicationStatus(app.id, 'INTERVIEW')}>
      📅 Schedule Interview
    </button>
  )}
  
  <button onClick={() => viewApplicationDetails(app)}>
    👁️ View Details
  </button>
</div>
```

#### HR Dashboard
- Same implementation as Company Admin
- Ensure HR has permission on backend

---

### Phase 2: Fix HR Team Display

**Check**:
```typescript
// In fetchData()
const users = await api.getUsers('HR');
console.log('All HR users:', users);

const companyHRs = users.filter((u: any) => u.hr?.companyId === companyData.id);
console.log('Filtered HR for company:', companyHRs);
console.log('Company ID:', companyData.id);
```

**Possible Issues**:
1. `u.hr?.companyId` might be undefined
2. Company ID format mismatch (string vs number)
3. API returning empty array
4. Permission issue (403)

**Fix**: Add better error handling and logging

---

### Phase 3: Candidates Search for HR

**Copy from Company Admin**:
```typescript
// Add to HR dashboard
{activeTab === 'candidates' && (
  <div>
    <h1>Search Candidates</h1>
    
    {/* Search Filters */}
    <div className="filters">
      <input placeholder="Search by name/email" />
      <input placeholder="Location" />
      <input placeholder="Skills" />
    </div>
    
    {/* Candidates List */}
    <div className="candidates">
      {candidates.map(candidate => (
        <CandidateCard key={candidate.id} candidate={candidate} />
      ))}
    </div>
  </div>
)}
```

**Handle Limits**:
- Show friendly error if search limit reached
- Suggest upgrading plan
- Don't block other features

---

## 🔧 Quick Fixes Needed

### 1. Application Cards Enhancement
**File**: `pages/company/dashboard-unified.tsx` (line ~928)

**Replace**:
```typescript
<div className="flex justify-between items-start">
  <div>
    <h3>{app.candidate?.user?.name}</h3>
    <p>{app.job?.title}</p>
    <p>Applied {date}</p>
  </div>
  <span className="status-badge">{app.status}</span>
</div>
```

**With**:
```typescript
<div className="flex justify-between items-start">
  <div className="flex-1">
    <h3>{app.candidate?.user?.name}</h3>
    <p>{app.job?.title}</p>
    <p>Applied {date}</p>
    {app.coverLetter && <p className="text-sm mt-2">{app.coverLetter}</p>}
  </div>
  
  <div className="flex items-center gap-2">
    <span className="status-badge">{app.status}</span>
    
    {/* Action Buttons */}
    {app.status === 'PENDING' && (
      <>
        <button className="btn-success">✅ Shortlist</button>
        <button className="btn-danger">❌ Reject</button>
      </>
    )}
    
    {app.status === 'SHORTLISTED' && (
      <button className="btn-primary">📅 Interview</button>
    )}
    
    <button className="btn-secondary">👁️ View</button>
  </div>
</div>
```

### 2. HR Team Debug
**File**: `pages/company/dashboard-unified.tsx` (line ~95)

**Add logging**:
```typescript
try {
  const users = await api.getUsers('HR');
  console.log('🔍 All HR users:', users);
  console.log('🏢 Company ID:', companyData.id);
  
  const companyHRs = users.filter((u: any) => {
    console.log(`HR ${u.name}: companyId=${u.hr?.companyId}, matches=${u.hr?.companyId === companyData.id}`);
    return u.hr?.companyId === companyData.id;
  });
  
  console.log('✅ Filtered HRs:', companyHRs);
  setHrTeam(companyHRs);
} catch (error) {
  console.error('❌ Error fetching HR team:', error);
  setHrTeam([]);
}
```

### 3. HR Candidates Tab
**File**: `pages/hr/dashboard-unified.tsx`

**Add after Applications Tab**:
```typescript
{/* Candidates Tab */}
{activeTab === 'candidates' && (
  <div>
    <h1>Search Candidates</h1>
    {/* Copy from Company Admin dashboard */}
  </div>
)}
```

---

## ✅ Testing Checklist

After implementing fixes:

### Application Status Management
- [ ] Company Admin can change application status
- [ ] HR can change application status
- [ ] Status updates immediately in UI
- [ ] Success/error messages show
- [ ] Backend permissions allow it

### HR Team Display
- [ ] Company Admin sees all HR managers
- [ ] HR count is correct
- [ ] HR details show (name, email, position, department)
- [ ] Invite HR still works
- [ ] Delete HR still works

### Candidates Search
- [ ] HR has Candidates tab in sidebar
- [ ] Search filters work
- [ ] Candidates list displays
- [ ] Handles subscription limits gracefully
- [ ] Same functionality as Company Admin

---

## 🚀 Priority Order

1. **Application Status Management** - Most important for workflow
2. **HR Team Display Fix** - Blocking team management
3. **Candidates Search for HR** - Nice to have

---

## 📝 Notes

- All features should work for both Company Admin and HR
- Backend permissions might need updating
- Subscription limits should be handled gracefully
- Error messages should be user-friendly
- UI should be consistent across dashboards

---

**Status**: Ready to implement  
**Estimated Time**: 30-45 minutes  
**Risk**: Low (mostly UI changes)
