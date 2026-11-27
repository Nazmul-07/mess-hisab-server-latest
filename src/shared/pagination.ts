export interface Paginated<T> {
  items: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export const paginate = <T>(
  items: T[],
  page: number,
  limit: number,
  total: number,
): Paginated<T> => ({
  items,
  pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
});
