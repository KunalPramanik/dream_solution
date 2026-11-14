/**
 * Base Repository Utilities & Standard Pagination Helper
 * Satisfies BE-05: page, limit (max 100), sort, q -> { items, page, pageSize, totalCount, totalPages }
 */

export function paginateArray(items, options = {}) {
  let { page = 1, limit = 20, sort, order = "desc", q, searchFields = [] } = options;

  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  let filtered = [...items];

  // 1. Text Search Filter (q)
  if (q && typeof q === "string" && searchFields.length > 0) {
    const cleanQ = q.trim().toLowerCase();
    filtered = filtered.filter((item) =>
      searchFields.some((field) => {
        const val = item[field];
        return val && String(val).toLowerCase().includes(cleanQ);
      })
    );
  }

  // 2. Sorting
  if (sort) {
    filtered.sort((a, b) => {
      const valA = a[sort];
      const valB = b[sort];
      if (valA === valB) return 0;
      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;
      if (order === "asc") {
        return valA > valB ? 1 : -1;
      }
      return valA < valB ? 1 : -1;
    });
  }

  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / limit) || 1;
  const startIndex = (page - 1) * limit;
  const pageItems = filtered.slice(startIndex, startIndex + limit);

  return {
    items: pageItems,
    page,
    pageSize: limit,
    totalCount,
    totalPages,
  };
}

export default { paginateArray };
