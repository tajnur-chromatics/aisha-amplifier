// Clip type for /api/Clip CRUD endpoint. Field naming mirrors backend camelCase.

export interface Clip {
  clipId: number;
  title: string | null;
  videoUrl: string | null;
  imageUrl: string | null;
  thumbnailUrl: string | null;
  tags: string | null;
  moods: string | null;
  settings: string | null;
  gender: string | null;
  durationSecs: number | null;
  contentRole: string | null;
  source: string | null;
  isActive: boolean;
  createdAt: string;
  createdBy: string | null;
  matchScore?: number;
}

export interface ClipFilters {
  search?: string;
  tags?: string;
  contentRole?: string;
  // Backend stores moods as a CSV string (see Clip.moods); the filter accepts an array
  // for ergonomic UI multi-select and clip.service joins it before sending.
  moods?: string[];
  settings?: string;
  gender?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface CreateClipDto {
  title: string;
  videoUrl: string;
  thumbnailUrl?: string | null;
  contentRole?: string | null;
  moods?: string | null;
  settings?: string | null;
  durationSecs?: number | null;
  gender?: string | null;
}

export interface UpdateClipDto extends Partial<CreateClipDto> {
  clipId: number;
}
