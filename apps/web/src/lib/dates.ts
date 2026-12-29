/**
 * Luxon patterns for showing dates on screen. The client asked for day/month/year in numbers
 * everywhere (see formatDate in @glassdesk/shared, which the API uses for PDFs and CSV files).
 */
export const DATE = 'dd/LL/yyyy';
/** "28/12/2026 3:25 PM" */
export const DATE_TIME = 'dd/LL/yyyy h:mm a';
/** "Mon 28/12/2026" */
export const WEEKDAY_DATE = 'ccc dd/LL/yyyy';
/** "Mon 28/12/2026 3:25 PM" */
export const WEEKDAY_DATE_TIME = 'ccc dd/LL/yyyy h:mm a';
