import type { PaginationHeader } from "@/features/product-workbench/types";
import { api } from "@/services/api";
import type { Clip, ClipFilters, CreateClipDto, UpdateClipDto } from "@/types/clip";

const BASE_URL = "/Clip";

const DEFAULT_PAGE_SIZE = 24;

const DEFAULT_PAGINATION: PaginationHeader = {
  currentPage: 1,
  itemsPerPage: DEFAULT_PAGE_SIZE,
  totalItems: 0,
  totalPages: 0,
};

export const getClips = async (filters: ClipFilters = {}): Promise<{ data: Clip[]; pagination: PaginationHeader }> => {
  const response = await api.get<Clip[]>(BASE_URL, {
    params: {
      Search: filters.search || undefined,
      Tags: filters.tags || undefined,
      Moods: filters.moods?.length ? filters.moods.join(",") : undefined,
      Settings: filters.settings || undefined,
      Gender: filters.gender && filters.gender !== "any" ? filters.gender : undefined,
      ContentRole: filters.contentRole || undefined,
      PageNumber: filters.pageNumber || 1,
      PageSize: filters.pageSize || DEFAULT_PAGE_SIZE,
    },
  });

  const paginationHeader = response.headers["pagination"];
  const fallback: PaginationHeader = {
    ...DEFAULT_PAGINATION,
    currentPage: filters.pageNumber || 1,
    itemsPerPage: filters.pageSize || DEFAULT_PAGE_SIZE,
    totalItems: response.data.length,
    totalPages: response.data.length > 0 ? 1 : 0,
  };
  let pagination: PaginationHeader = fallback;
  if (paginationHeader) {
    try {
      pagination = JSON.parse(paginationHeader);
    } catch {
      pagination = fallback;
    }
  }

  return { data: response.data, pagination };
};

export const getClip = async (id: number): Promise<Clip> => {
  const response = await api.get<Clip>(`${BASE_URL}/${id}`);
  return response.data;
};

export const createClip = async (data: CreateClipDto): Promise<Clip> => {
  const response = await api.post<Clip>(BASE_URL, data);
  return response.data;
};

export const updateClip = async (data: UpdateClipDto): Promise<Clip> => {
  const { clipId, ...rest } = data;
  const response = await api.put<Clip>(`${BASE_URL}/${clipId}`, rest);
  return response.data;
};

export const deleteClip = async (id: number): Promise<void> => {
  await api.delete(`${BASE_URL}/${id}`);
};
