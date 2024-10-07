interface PaginatedResponse<T> {
  addittionalData?: any;
  totalCount: number;
  page?: number;
  limit?: number;
  rows: T[];
}

interface DeleteResponse {
  deletedId: string;
}
