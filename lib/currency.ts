/**
 * Currency formatting utilities for INR (Indian Rupees)
 */

/**
 * Format a number as INR currency
 * @param amount - The amount to format
 * @param showDecimals - Whether to show decimal places (default: false for whole numbers)
 * @returns Formatted currency string with ₹ symbol
 * 
 * @example
 * formatINR(4999) // "₹4,999"
 * formatINR(14999) // "₹14,999"
 * formatINR(49999.50, true) // "₹49,999.50"
 */
export function formatINR(amount: number, showDecimals: boolean = false): string {
  if (amount === 0) return '₹0';
  
  const formatted = amount.toLocaleString('en-IN', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  
  return `₹${formatted}`;
}

/**
 * Format salary range in INR
 * @param min - Minimum salary
 * @param max - Maximum salary
 * @returns Formatted salary range
 * 
 * @example
 * formatSalaryRange(500000, 800000) // "₹5,00,000 - ₹8,00,000"
 * formatSalaryRange(1200000, 1500000) // "₹12,00,000 - ₹15,00,000"
 */
export function formatSalaryRange(min: number, max: number): string {
  return `${formatINR(min)} - ${formatINR(max)}`;
}

/**
 * Format salary in lakhs (Indian numbering system)
 * @param amount - The salary amount
 * @returns Formatted string in lakhs
 * 
 * @example
 * formatLakhs(500000) // "₹5 LPA"
 * formatLakhs(1200000) // "₹12 LPA"
 */
export function formatLakhs(amount: number): string {
  const lakhs = amount / 100000;
  return `₹${lakhs.toFixed(lakhs % 1 === 0 ? 0 : 1)} LPA`;
}

/**
 * Parse salary string to number
 * @param salaryString - Salary string (e.g., "5-8 LPA", "₹500000")
 * @returns Parsed number or null
 */
export function parseSalary(salaryString: string): number | null {
  if (!salaryString) return null;
  
  // Remove currency symbols and commas
  const cleaned = salaryString.replace(/[₹,]/g, '').trim();
  
  // Check if it's in LPA format
  if (cleaned.includes('LPA')) {
    const lakhs = parseFloat(cleaned.replace(/[^0-9.]/g, ''));
    return lakhs * 100000;
  }
  
  // Otherwise parse as regular number
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? null : parsed;
}

/**
 * Currency symbol constant
 */
export const CURRENCY_SYMBOL = '₹';
export const CURRENCY_CODE = 'INR';
export const CURRENCY_NAME = 'Indian Rupee';
