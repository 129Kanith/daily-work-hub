import { format as formatDate, isValid, parse } from 'date-fns';

/**
 * Safely parse a date string from backend API
 * Handles various date formats and invalid inputs
 * 
 * @param dateString - Date string from backend (can be ISO, datetime, or invalid)
 * @param fallback - Fallback value if parsing fails (default: 'N/A')
 * @returns Parsed Date object or null if invalid
 */
export const safeParseDate = (dateString: string | null | undefined): Date | null => {
  // Handle null or undefined
  if (!dateString) {
    return null;
  }

  try {
    // Try to parse as ISO date string (YYYY-MM-DD or ISO 8601)
    const date = new Date(dateString);
    
    // Check if date is valid
    if (!isNaN(date.getTime())) {
      return date;
    }
    
    return null;
  } catch (error) {
    console.warn(`Failed to parse date: ${dateString}`, error);
    return null;
  }
};

/**
 * Safely format a date string for display
 * Returns a formatted date or fallback text if parsing fails
 * 
 * @param dateString - Date string from backend
 * @param formatPattern - date-fns format pattern (default: 'PP' = 'Jan 1, 2025')
 * @param fallback - Fallback text if date is invalid (default: 'N/A')
 * @returns Formatted date string or fallback text
 */
export const safeFormatDate = (
  dateString: string | null | undefined,
  formatPattern: string = 'PP',
  fallback: string = 'N/A'
): string => {
  if (!dateString) {
    return fallback;
  }

  try {
    const date = safeParseDate(dateString);
    
    if (date && isValid(date)) {
      return formatDate(date, formatPattern);
    }
    
    return fallback;
  } catch (error) {
    console.warn(`Failed to format date: ${dateString}`, error);
    return fallback;
  }
};

/**
 * Safely format date as ISO string (YYYY-MM-DD)
 * Useful for form inputs and API submissions
 * 
 * @param dateString - Date string from backend or Date object
 * @param fallback - Fallback text if parsing fails (default: 'N/A')
 * @returns ISO date string (YYYY-MM-DD) or fallback text
 */
export const safeFormatDateISO = (
  dateString: string | null | undefined | Date,
  fallback: string = 'N/A'
): string => {
  if (!dateString) {
    return fallback;
  }

  try {
    let date: Date | null;
    
    // Handle Date object directly
    if (dateString instanceof Date) {
      date = dateString;
    } else {
      date = safeParseDate(dateString);
    }
    
    if (date && isValid(date)) {
      return formatDate(date, 'yyyy-MM-dd');
    }
    
    return fallback;
  } catch (error) {
    console.warn(`Failed to format date as ISO: ${dateString}`, error);
    return fallback;
  }
};

/**
 * Safely format date as time string (e.g., "Jan 1, 2025 at 2:30 PM")
 * 
 * @param dateString - Date string from backend
 * @param fallback - Fallback text if parsing fails (default: 'N/A')
 * @returns Formatted date/time string or fallback text
 */
export const safeFormatDateTime = (
  dateString: string | null | undefined,
  fallback: string = 'N/A'
): string => {
  return safeFormatDate(dateString, 'PPp', fallback);
};

/**
 * Validate if a date string is valid
 * 
 * @param dateString - Date string to validate
 * @returns true if valid date, false otherwise
 */
export const isValidDateString = (dateString: string | null | undefined): boolean => {
  if (!dateString) {
    return false;
  }

  try {
    const date = safeParseDate(dateString);
    return date !== null && isValid(date);
  } catch {
    return false;
  }
};

/**
 * Get relative time string (e.g., "2 days ago")
 * Useful for showing when reports were created
 * 
 * @param dateString - Date string from backend
 * @param fallback - Fallback text if parsing fails (default: 'N/A')
 * @returns Relative time string or fallback text
 */
export const safeFormatRelativeTime = (
  dateString: string | null | undefined,
  fallback: string = 'N/A'
): string => {
  if (!dateString) {
    return fallback;
  }

  try {
    const date = safeParseDate(dateString);
    if (!date || !isValid(date)) {
      return fallback;
    }

    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    // Less than a minute
    if (diffInSeconds < 60) {
      return 'just now';
    }

    // Less than an hour
    if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    }

    // Less than a day
    if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    }

    // Less than a week
    if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }

    // Default to formatted date
    return safeFormatDate(dateString, 'PP', fallback);
  } catch (error) {
    console.warn(`Failed to format relative time: ${dateString}`, error);
    return fallback;
  }
};
