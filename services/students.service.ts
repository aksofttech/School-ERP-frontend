/**
 * Students service
 * Handles all student-related API calls
 */

import { apiClient } from '@/utils/api-client';
import { API_ENDPOINTS } from '@/utils/constants';
import { PaginationParams, PaginatedResponse, Student, CreateStudentDto, UpdateStudentDto, Document } from '@/utils/types';
import { mapStudent, mapArray } from '@/utils/mappers';

class StudentsService {
  /**
   * Get all students
   */
  async getAll(params?: PaginationParams): Promise<PaginatedResponse<Student>> {
    const cleanedParams = params ? Object.fromEntries(
      Object.entries(params).filter(([_, v]) => v !== '' && v !== null && v !== undefined)
    ) : undefined;

    const requestedLimit = Number(params?.limit || 10);
    if (requestedLimit > 50) {
      // Backend caps every page request at 50 items; aggregate 50-item pages for virtual scroll views
      const maxChunks = Math.ceil(requestedLimit / 50);
      const basePage = Number(params?.page || 1);
      let aggregated: any[] = [];
      let total = 0;

      for (let i = 0; i < maxChunks; i++) {
        const chunkPage = (basePage - 1) * maxChunks + i + 1;
        const response = await apiClient.get<any>(API_ENDPOINTS.STUDENTS, {
          params: { ...cleanedParams, page: chunkPage, limit: 50 },
        });
        const chunkData = response.data || [];
        total = response.meta?.total ?? total;
        aggregated = aggregated.concat(chunkData);
        if (chunkData.length < 50 || aggregated.length >= requestedLimit || (total > 0 && aggregated.length >= total)) {
          break;
        }
      }

      const sliced = aggregated.slice(0, requestedLimit);
      return {
        data: mapArray(mapStudent)(sliced),
        total: total || sliced.length,
        page: basePage,
        limit: requestedLimit,
        totalPages: total ? Math.ceil(total / requestedLimit) : 1,
      };
    }

    const response = await apiClient.get<any>(API_ENDPOINTS.STUDENTS, { params: cleanedParams });

    // response is directly the body { data: [], meta: { total: ... } }
    const data = response.data || [];
    const meta = response.meta || {};
    
    return {
      data: mapArray(mapStudent)(data),
      total: meta.total || data.length || 0,
      page: meta.page || params?.page || 1,
      limit: meta.limit || params?.limit || 10,
      totalPages: meta.totalPages || 0,
    };
  }

  /**
   * Get student by ID
   */
  async getById(id: string): Promise<Student> {
    const response = await apiClient.get<any>(`${API_ENDPOINTS.STUDENTS}/${id}`);
    const data = response.data || response;
    return mapStudent(data) as Student;
  }

  /**
   * Get students by class ID
   */
  async getByClass(classId: string): Promise<Student[]> {
    const first = await apiClient.get<any>(`${API_ENDPOINTS.STUDENTS}/class/${classId}`, {
      params: { page: 1, limit: 50 },
    });
    const payload = (first as any)?.data && !Array.isArray((first as any).data) ? (first as any).data : first;
    const extract = (res: any) => {
      if (res && Array.isArray(res.students)) return res.students;
      if (Array.isArray(res)) return res;
      return (res?.data || []) as Student[];
    };
    const items: Student[] = [...extract(payload)];
    const totalPages = (first as any)?.meta?.totalPages || (payload as any)?.meta?.totalPages || 1;
    for (let page = 2; page <= totalPages; page++) {
      const next = await apiClient.get<any>(`${API_ENDPOINTS.STUDENTS}/class/${classId}`, {
        params: { page, limit: 50 },
      });
      const nextPayload = (next as any)?.data && !Array.isArray((next as any).data) ? (next as any).data : next;
      items.push(...extract(nextPayload));
    }
    return items;
  }

  /**
   * Create new student
   */
  async create(data: CreateStudentDto): Promise<Student> {
    const response = await apiClient.post(API_ENDPOINTS.STUDENTS, data);
    return mapStudent(response) as Student;
  }

  /**
   * Update student
   */
  async update(id: string, data: UpdateStudentDto): Promise<Student> {
    const response = await apiClient.patch<any>(`${API_ENDPOINTS.STUDENTS}/${id}`, data);
    const resultData = response.data || response;
    return mapStudent(resultData) as Student;
  }

  /**
   * Delete student
   */
  async delete(id: string): Promise<void> {
    await apiClient.delete(`${API_ENDPOINTS.STUDENTS}/${id}`);
  }

  /**
   * Get student documents
   */
  async getDocuments(studentId: string): Promise<Document[]> {
    const response: any = await apiClient.get(`${API_ENDPOINTS.STUDENTS}/${studentId}/documents`, {
      params: { page: 1, limit: 50 },
    });
    return Array.isArray(response) ? response : (Array.isArray(response?.data) ? response.data : []);
  }

  /**
   * Promote students
   */
  async promote(data: { studentIds: string[]; targetClassId: string }): Promise<void> {
    await apiClient.post(`${API_ENDPOINTS.STUDENTS}/promote`, data);
  }
}

export const studentsService = new StudentsService();
