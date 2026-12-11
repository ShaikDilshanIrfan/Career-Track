import axios from 'axios';
import type {
  ApiErrorShape,
  ApplicationFormData,
  ApplicationStats,
  JobApplication,
  SortOption,
} from '../types/application';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export function extractApiError(error: unknown): ApiErrorShape {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; errors?: Record<string, string> }
      | undefined;
    return {
      message:
        data?.message ||
        error.message ||
        'Unable to reach the server. Please try again.',
      errors: data?.errors,
    };
  }
  if (error instanceof Error) {
    return { message: error.message };
  }
  return { message: 'An unexpected error occurred.' };
}

export async function fetchApplications(params?: {
  search?: string;
  status?: string;
  sort?: SortOption;
}): Promise<JobApplication[]> {
  const query: Record<string, string> = {};
  if (params?.search?.trim()) query.search = params.search.trim();
  if (params?.status && params.status !== 'All') query.status = params.status;
  if (params?.sort) query.sort = params.sort;

  const response = await api.get<{ success: boolean; data: JobApplication[] }>(
    '/applications',
    { params: query }
  );
  return response.data.data;
}

export async function fetchApplicationStats(): Promise<ApplicationStats> {
  const response = await api.get<{ success: boolean; data: ApplicationStats }>(
    '/applications/stats'
  );
  return response.data.data;
}

export async function fetchApplicationById(id: string): Promise<JobApplication> {
  const response = await api.get<{ success: boolean; data: JobApplication }>(
    `/applications/${encodeURIComponent(id)}`
  );
  return response.data.data;
}

export async function createApplication(
  payload: ApplicationFormData
): Promise<JobApplication> {
  const response = await api.post<{ success: boolean; data: JobApplication }>(
    '/applications',
    payload
  );
  return response.data.data;
}

export async function updateApplication(
  id: string,
  payload: ApplicationFormData
): Promise<JobApplication> {
  const response = await api.put<{ success: boolean; data: JobApplication }>(
    `/applications/${encodeURIComponent(id)}`,
    payload
  );
  return response.data.data;
}

export async function deleteApplication(id: string): Promise<void> {
  await api.delete(`/applications/${encodeURIComponent(id)}`);
}
