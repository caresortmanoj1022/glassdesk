import { QUICKBOOKS_EXEMPT_KEY } from '@glassdesk/shared';

export interface QboAccount {
  Id: string;
  Name: string;
  FullyQualifiedName?: string;
}
export interface QboTaxCode {
  Id: string;
  Name: string;
  Active?: boolean;
}

export const INCOME_ACCOUNTS_QUERY =
  "select * from Account where AccountType = 'Income' and Active = true maxresults 1000";
export const TAX_CODES_QUERY = 'select * from TaxCode maxresults 1000';

/** The automatic pick when the owner hasn't chosen: a "sales" account, else the first one. */
export function suggestIncomeAccount(accounts: QboAccount[]): QboAccount | undefined {
  return accounts.find((a) => /sales/i.test(a.Name)) ?? accounts[0];
}

/** The automatic pick: the tax code with the same name ("GST"); "Exempt" or "Zero-rated" for no tax. */
export function suggestTaxCode(codes: QboTaxCode[], key: string): QboTaxCode | undefined {
  const named = (n: string) =>
    codes.find((c) => c.Active !== false && c.Name.trim().toLowerCase() === n.toLowerCase());
  return key === QUICKBOOKS_EXEMPT_KEY ? (named('Exempt') ?? named('Zero-rated')) : named(key);
}
