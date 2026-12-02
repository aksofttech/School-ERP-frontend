/**
 * Examinations & Results service
 * Handles exam scheduling, marks entry, and report card generation
 */

import { apiClient } from '@/utils/api-client';
import { API_ENDPOINTS } from '@/utils/constants';
import { Exam, PaginationParams, PaginatedResponse } from '@/utils/types';

class ExamsService {
  /**
   * Get all exams with optional filtering
   */
  async getExams(params?: PaginationParams & { status?: string; classId?: string }): Promise<PaginatedResponse<Exam>> {
    const safeLimit = params?.limit ? Math.min(Number(params.limit), 50) : 50;
    const response: any = await apiClient.get<PaginatedResponse<Exam>>(API_ENDPOINTS.EXAMS, {
      params: { ...(params || {}), limit: safeLimit },
    });
    if (response?.data && Array.isArray(response.data)) {
      const meta = response.meta || {};
      return {
        data: response.data,
        total: meta.total ?? response.total ?? response.data.length,
        page: meta.page ?? response.page ?? 1,
        limit: meta.limit ?? response.limit ?? safeLimit,
        totalPages: meta.totalPages ?? response.totalPages ?? 1,
      };
    }
    const arr = Array.isArray(response) ? response : [];
    return { data: arr, total: arr.length, page: 1, limit: safeLimit, totalPages: 1 };
  }

  /**
   * Get exam by ID
   */
  async getExamById(id: string): Promise<Exam> {
    const response = await apiClient.get<Exam>(`${API_ENDPOINTS.EXAMS}/${id}`);
    return (response as any).data || response;
  }

  /**
   * Create a new exam
   */
  async createExam(data: Partial<Exam>): Promise<Exam> {
    const response = await apiClient.post<Exam>(API_ENDPOINTS.EXAMS, data);
    return (response as any).data || response;
  }

  /**
   * Update exam details
   */
  async updateExam(id: string, data: Partial<Exam>): Promise<Exam> {
    const response = await apiClient.patch<Exam>(`${API_ENDPOINTS.EXAMS}/${id}`, data);
    return (response as any).data || response;
  }

  /**
   * Delete exam
   */
  async deleteExam(id: string): Promise<void> {
    await apiClient.delete(`${API_ENDPOINTS.EXAMS}/${id}`);
  }

  /**
   * Save marks for an exam in bulk
   */
  async saveMarks(examId: string, marksData: { studentId: string; marks: number }[]): Promise<void> {
    await apiClient.post(`/marks/bulk`, { examId, marks: marksData });
  }

  /**
   * Get marks for an exam (paginates max-50 pages transparently)
   */
  async getMarks(examId: string): Promise<any> {
    const first: any = await apiClient.get(`/marks/exam/${examId}`, {
      params: { page: 1, limit: 50 },
    });
    const payload = first?.exam || first?.results ? first : (first?.data || first);
    const totalPages = payload?.meta?.totalPages || 1;
    let results: any[] = [...(payload?.results || (Array.isArray(payload?.data) ? payload.data : []))];
    for (let page = 2; page <= totalPages; page++) {
      const next: any = await apiClient.get(`/marks/exam/${examId}`, {
        params: { page, limit: 50 },
      });
      const nextPayload = next?.exam || next?.results ? next : (next?.data || next);
      results = results.concat(nextPayload?.results || (Array.isArray(nextPayload?.data) ? nextPayload.data : []));
    }
    return {
      ...payload,
      results,
      data: results,
    };
  }

  /**
   * Generate/View results for an exam
   */
  async getExamResults(examId: string): Promise<any> {
    const first: any = await apiClient.get(`/results/exam/${examId}`, {
      params: { page: 1, limit: 50 },
    });
    const payload = first?.exam || first?.results ? first : (first?.data || first);
    const totalPages = payload?.meta?.totalPages || 1;
    let results: any[] = [...(payload?.results || [])];
    for (let page = 2; page <= totalPages; page++) {
      const next: any = await apiClient.get(`/results/exam/${examId}`, {
        params: { page, limit: 50 },
      });
      const nextPayload = next?.exam || next?.results ? next : (next?.data || next);
      results = results.concat(nextPayload?.results || []);
    }
    return { ...payload, results };
  }

  /**
   * Get all exam results for a student
   */
  async getStudentResults(studentId: string): Promise<any> {
    const first: any = await apiClient.get(`/results/student/${studentId}`, {
      params: { page: 1, limit: 50 },
    });
    const payload = first?.student || first?.results ? first : (first?.data || first);
    const totalPages = payload?.meta?.totalPages || 1;
    let results: any[] = [...(payload?.results || [])];
    for (let page = 2; page <= totalPages; page++) {
      const next: any = await apiClient.get(`/results/student/${studentId}`, {
        params: { page, limit: 50 },
      });
      const nextPayload = next?.student || next?.results ? next : (next?.data || next);
      results = results.concat(nextPayload?.results || []);
    }
    return { ...payload, results };
  }

  /**
   * Generate report card for a student
   */
  async generateReportCard(studentId: string, academicYearId?: string): Promise<any> {
    const first: any = await apiClient.get(`/results/student/${studentId}`, {
      params: { academicYearId, page: 1, limit: 50 },
    });
    const payload = first?.student || first?.results ? first : (first?.data || first);
    const totalPages = payload?.meta?.totalPages || 1;
    let results: any[] = [...(payload?.results || [])];
    for (let page = 2; page <= totalPages; page++) {
      const next: any = await apiClient.get(`/results/student/${studentId}`, {
        params: { academicYearId, page, limit: 50 },
      });
      const nextPayload = next?.student || next?.results ? next : (next?.data || next);
      results = results.concat(nextPayload?.results || []);
    }
    return { ...payload, results };
  }
}

export const examsService = new ExamsService();
