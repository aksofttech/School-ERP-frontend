/**
 * Reports service
 */

import { apiClient } from '@/utils/api-client';
import { API_ENDPOINTS } from '@/utils/constants';

class ReportsService {
  async getAttendanceReport(params: any) {
    const safeLimit = params?.limit ? Math.min(Number(params.limit), 50) : 50;
    const response: any = await apiClient.get(`${API_ENDPOINTS.REPORTS}/attendance`, {
      params: { ...(params || {}), limit: safeLimit },
    });
    return response?.summary ? response : response?.data!;
  }

  async getAcademicReport(params: any) {
    const safeLimit = params?.limit ? Math.min(Number(params.limit), 50) : 50;
    const response: any = await apiClient.get(`${API_ENDPOINTS.REPORTS}/academic`, {
      params: { ...(params || {}), limit: safeLimit },
    });
    return response?.summary ? response : response?.data!;
  }

  async getFeesReport(params: any) {
    const safeLimit = params?.limit ? Math.min(Number(params.limit), 50) : 50;
    const response: any = await apiClient.get(`${API_ENDPOINTS.REPORTS}/fees`, {
      params: { ...(params || {}), limit: safeLimit },
    });
    return response?.summary ? response : response?.data!;
  }

  async generateCustomReport(data: any) {
    const response = await apiClient.post(`${API_ENDPOINTS.REPORTS}/custom`, data);
    return response.data;
  }
}

export const reportsService = new ReportsService();
