import { useCallback, useMemo, useState } from 'react';
import { PAGINATION } from '../utils/constants';

interface UsePaginationOptions {
  initialPage?: number;
  initialPageSize?: number;
  totalItems?: number;
}

interface PaginationMeta {
  current_page: number;
  per_page: number;
  total: number;
}

export const usePagination = (options: UsePaginationOptions = {}) => {
  const {
    initialPage = 1,
    initialPageSize = PAGINATION.DEFAULT_PAGE_SIZE,
    totalItems = 0,
  } = options;

  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [total, setTotal] = useState(totalItems);

  const totalPages = useMemo(() => {
    return pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1;
  }, [pageSize, total]);

  const canGoNext = page < totalPages;
  const canGoPrevious = page > 1;

  const goToPage = useCallback((nextPage: number) => {
    setPage(Math.max(1, nextPage));
  }, []);

  const nextPage = useCallback(() => {
    setPage((current) => (canGoNext ? current + 1 : current));
  }, [canGoNext]);

  const previousPage = useCallback(() => {
    setPage((current) => (canGoPrevious ? current - 1 : current));
  }, [canGoPrevious]);

  const updateFromMeta = useCallback((meta: PaginationMeta) => {
    if (!meta) {
      return;
    }

    setPage(meta.current_page);
    setPageSize(meta.per_page);
    setTotal(meta.total);
  }, []);

  const reset = useCallback(() => {
    setPage(initialPage);
    setPageSize(initialPageSize);
    setTotal(totalItems);
  }, [initialPage, initialPageSize, totalItems]);

  return {
    page,
    pageSize,
    total,
    totalPages,
    canGoNext,
    canGoPrevious,
    goToPage,
    nextPage,
    previousPage,
    setPage,
    setPageSize,
    setTotal,
    updateFromMeta,
    reset,
  } as const;
};

export default usePagination;

