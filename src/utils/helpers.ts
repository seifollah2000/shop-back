import { SortOrder } from '../types';

export const parseSortParam = (sortParam?: string): Record<string, SortOrder> => {
  if (!sortParam) return { createdAt: -1 };

  const sort: Record<string, SortOrder> = {};
  const fields = sortParam.split(',');

  for (const field of fields) {
    if (field.startsWith('-')) {
      sort[field.substring(1)] = -1;
    } else {
      sort[field] = 1;
    }
  }

  return sort;
};

export const parsePagination = (
  page?: string,
  limit?: string,
  maxLimit = 100,
): { page: number; limit: number } => {
  const pageNum = Math.max(1, parseInt(page || '1', 10) || 1);
  const limitNum = Math.min(
    maxLimit,
    Math.max(1, parseInt(limit || '10', 10) || 10),
  );
  return { page: pageNum, limit: limitNum };
};

export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[\s]+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};
