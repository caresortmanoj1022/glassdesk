import { QUICKBOOKS_EXEMPT_KEY } from '@glassdesk/shared';

export interface QboAccount {
  Id: string;
  Name: string;
  FullyQualifiedName?: string;
  AccountType?: string;
}
export interface QboTaxCode {
  Id: string;
  Name: string;
  Active?: boolean;
}

export const INCOME_ACCOUNTS_QUERY =
  "select * from Account where AccountType = 'Income' and Active = true maxresults 1000";
export const EXPENSE_ACCOUNTS_QUERY =
  "select * from Account where AccountType in ('Cost of Goods Sold', 'Expense') and Active = true maxresults 1000";
export const TAX_CODES_QUERY = 'select * from TaxCode maxresults 1000';

/** Only accounts of these types (QuickBooks answers the query, but a check costs nothing). */
export const onlyTypes = (accounts: QboAccount[], ...types: string[]) =>
  accounts.filter((a) => !a.AccountType || types.includes(a.AccountType));

/** The automatic pick when the owner hasn't chosen: a "sales" account, else the first one. */
export function suggestIncomeAccount(accounts: QboAccount[]): QboAccount | undefined {
  const income = onlyTypes(accounts, 'Income');
  return income.find((a) => /sales/i.test(a.Name)) ?? income[0];
}

/** For supplier bills: cost of goods sold first, else an expense account for purchases or materials. */
export function suggestExpenseAccount(accounts: QboAccount[]): QboAccount | undefined {
  const cogs = onlyTypes(accounts, 'Cost of Goods Sold').filter((a) => a.AccountType);
  const expense = onlyTypes(accounts, 'Expense');
  return (
    cogs.find((a) => /cost of (goods|sales)/i.test(a.Name)) ??
    cogs[0] ??
    expense.find((a) => /purchas|material|part|suppl/i.test(a.Name)) ??
    expense[0]
  );
}

/** The automatic pick: the tax code with the same name ("GST"); "Exempt" or "Zero-rated" for no tax. */
export function suggestTaxCode(codes: QboTaxCode[], key: string): QboTaxCode | undefined {
  const named = (n: string) =>
    codes.find((c) => c.Active !== false && c.Name.trim().toLowerCase() === n.toLowerCase());
  return key === QUICKBOOKS_EXEMPT_KEY ? (named('Exempt') ?? named('Zero-rated')) : named(key);
}
