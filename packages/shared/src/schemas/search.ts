import { z } from 'zod';

/** The search box in the header. */
export const searchQuerySchema = z.object({
  q: z.string().trim().min(2, 'Type at least 2 characters').max(100),
});
export type SearchQuery = z.infer<typeof searchQuerySchema>;

export const SEARCH_KINDS = ['job', 'customer', 'invoice', 'item', 'order'] as const;
export type SearchKind = (typeof SEARCH_KINDS)[number];

export const SEARCH_KIND_LABELS: Record<SearchKind, string> = {
  job: 'Jobs',
  customer: 'Customers',
  invoice: 'Invoices',
  item: 'Price list and stock',
  order: 'Orders',
};

/** How many of each kind the search box shows. */
export const SEARCH_LIMIT = 5;

export interface SearchHitDto {
  kind: SearchKind;
  id: string;
  /** "Job #1042 · Wendy Larsen" */
  title: string;
  /** A second line: vehicle, status, phone, price… */
  detail: string | null;
  /** Price list items only: the item code, and whether stock is tracked (so the stock page can open). */
  code?: string;
  tracksStock?: boolean;
}

export interface SearchGroupDto {
  kind: SearchKind;
  hits: SearchHitDto[];
  /** More matches than shown; the full list screen has them all. */
  more: boolean;
}

/** Only the kinds the person may see are included. */
export interface SearchResultDto {
  q: string;
  groups: SearchGroupDto[];
}
