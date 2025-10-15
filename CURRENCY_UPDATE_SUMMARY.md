# Currency Update: USD → INR

## ✅ Changes Completed

All currency references have been updated from USD ($) to INR (₹) across the entire application.

---

## 📊 Subscription Plan Pricing (Updated to INR)

| Plan | Old Price (USD) | New Price (INR) | Equivalent |
|------|----------------|-----------------|------------|
| **FREE** | $0 | ₹0 | Free |
| **BASIC** | $49.99 | ₹4,999 | ~$60 USD |
| **PROFESSIONAL** | $149.99 | ₹14,999 | ~$180 USD |
| **ENTERPRISE** | $499.99 | ₹49,999 | ~$600 USD |

*Prices are competitive for the Indian market*

---

## 🔧 Files Modified

### Backend
1. **`backend/src/subscriptions/subscriptions.service.ts`**
   - Updated `PLAN_LIMITS` with INR pricing
   - Added comment: "Prices in INR"
   - Changed values to whole numbers (no decimals)

### Frontend
2. **`pages/company/subscription.tsx`**
   - Changed `$` to `₹` symbol
   - Added `.toLocaleString('en-IN')` for Indian number formatting
   - Examples:
     - `₹4,999` (Indian format with commas)
     - `₹14,999`
     - `₹49,999`

### Documentation
3. **`SUBSCRIPTION_BILLING_GUIDE.md`**
   - Updated all pricing examples
   - Changed currency symbols throughout

### Utilities
4. **`lib/currency.ts`** (NEW FILE)
   - Created comprehensive currency utility functions
   - Functions available:
     - `formatINR(amount)` - Format as ₹X,XXX
     - `formatSalaryRange(min, max)` - Format salary ranges
     - `formatLakhs(amount)` - Format in LPA (Lakhs Per Annum)
     - `parseSalary(string)` - Parse salary strings
   - Constants: `CURRENCY_SYMBOL`, `CURRENCY_CODE`, `CURRENCY_NAME`

---

## 💡 How to Use Currency Utilities

### In Frontend Components

```typescript
import { formatINR, formatLakhs, formatSalaryRange } from '../lib/currency';

// Format subscription price
<p>{formatINR(4999)}</p>  // Output: ₹4,999

// Format job salary
<p>{formatLakhs(500000)}</p>  // Output: ₹5 LPA

// Format salary range
<p>{formatSalaryRange(500000, 800000)}</p>  // Output: ₹5,00,000 - ₹8,00,000
```

### Indian Number Formatting

The utility uses `toLocaleString('en-IN')` which formats numbers according to Indian standards:
- `1000` → `1,000`
- `100000` → `1,00,000` (1 lakh)
- `10000000` → `1,00,00,000` (1 crore)

---

## 📋 Where Currency Appears

### 1. Subscription Page (`/company/subscription`)
- ✅ Current plan price
- ✅ Available plans pricing
- ✅ All formatted with ₹ symbol

### 2. Job Listings (Future)
- Salary fields will use `formatLakhs()` or `formatSalaryRange()`
- Example: "₹5-8 LPA" or "₹5,00,000 - ₹8,00,000"

### 3. Job Details Page (Future)
- Salary display
- Benefits with monetary values

### 4. Admin Dashboard (Future)
- Revenue reports
- Subscription analytics
- All in INR

---

## 🎯 Best Practices

### For Developers

1. **Always use utility functions** instead of hardcoding currency
   ```typescript
   // ❌ Don't do this
   <p>₹{price}</p>
   
   // ✅ Do this
   <p>{formatINR(price)}</p>
   ```

2. **Store amounts as numbers** in database (not strings)
   ```typescript
   // ✅ Good
   monthlyPrice: 4999  // Store as number
   
   // ❌ Bad
   monthlyPrice: "₹4,999"  // Don't store formatted
   ```

3. **Format only for display**
   ```typescript
   // Store
   const price = 4999;
   
   // Display
   <p>{formatINR(price)}</p>
   ```

### For Job Salaries

Use LPA (Lakhs Per Annum) format for Indian market:
```typescript
// For job posting
salary: "5-8 LPA"  // User-friendly
salaryMin: 500000  // Actual value for filtering
salaryMax: 800000

// Display
<p>{formatLakhs(job.salaryMin)} - {formatLakhs(job.salaryMax)}</p>
// Output: ₹5 LPA - ₹8 LPA
```

---

## 🔄 Migration Impact

### Database
- ✅ No migration needed for currency change
- Prices are stored as numbers (Float)
- Just values changed, not schema

### Existing Data
If you have existing subscriptions in database:
1. They will show old USD prices until migration
2. Run migration to update prices:
   ```sql
   UPDATE "CompanySubscription" 
   SET "monthlyPrice" = 
     CASE 
       WHEN "plan" = 'BASIC' THEN 4999
       WHEN "plan" = 'PROFESSIONAL' THEN 14999
       WHEN "plan" = 'ENTERPRISE' THEN 49999
       ELSE 0
     END;
   ```

---

## 📱 Display Examples

### Subscription Page
```
Current Plan: BASIC PLAN
₹4,999/month

Available Plans:
┌─────────────────────────┐
│ BASIC                   │
│ ₹4,999/month           │
│ • 50 searches/month     │
│ • 25 downloads/month    │
└─────────────────────────┘
```

### Job Listing
```
Software Engineer
₹8-12 LPA
Bangalore, India
```

### Salary Filter
```
Salary Range:
₹3,00,000 ─────●───── ₹20,00,000
        (₹3 LPA)      (₹20 LPA)
```

---

## 🌍 Future Enhancements

### Multi-Currency Support (Optional)
If you want to support multiple currencies later:

1. Add currency field to Company model
2. Store prices in base currency (INR)
3. Convert on display based on user preference
4. Use exchange rate API

```typescript
// Future implementation
const displayPrice = convertCurrency(
  price,
  'INR',  // from
  user.preferredCurrency || 'INR'  // to
);
```

---

## ✅ Testing Checklist

- [x] Subscription page shows ₹ symbol
- [x] Prices formatted with Indian commas
- [x] Backend returns correct INR values
- [x] Documentation updated
- [x] Currency utility functions created
- [ ] Test job salary display (after implementing)
- [ ] Test admin revenue reports (after implementing)

---

## 📞 Support

All currency is now in INR (₹). If you see any $ symbols:
1. Check if it's in old documentation
2. Use the currency utility functions
3. Report as a bug to be fixed

**Currency Standard**: Indian Rupee (INR) - ₹
