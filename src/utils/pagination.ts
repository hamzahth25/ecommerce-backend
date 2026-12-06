export interface PaginationQuery {
    page: number;
    limit: number;
}

export interface PaginationParams {
    page: number;
    limit: number;
    offset: number;
}

export interface PaginationResponse<T> {
    data: T[];
    total: number;
    page: number;
    totalPages: number;
}

export function getPagination(
    query: PaginationQuery
): PaginationParams {
    const { page, limit } = query;

    const offset = (page - 1) * limit;

    return {
        page,
        limit,
        offset
    };
}

export function createPaginationResponse<T>(
    data: T[],
    total: number,
    page: number,
    limit: number
): PaginationResponse<T> {
    return {
        data,
        total,
        page,
        totalPages: Math.ceil(total / limit)
    };
}