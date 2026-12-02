/**
 * Classes service
 */

import { apiClient } from '@/utils/api-client';
import { API_ENDPOINTS } from '@/utils/constants';
import { Class, CreateClassDto, UpdateClassDto, Section } from '@/utils/types';

class ClassesService {
  async getAll(params?: { page?: number; limit?: number }): Promise<Class[]> {
    const safeLimit = Math.min(params?.limit || 50, 50);
    const response: any = await apiClient.get<any>(API_ENDPOINTS.CLASSES, {
      params: { page: params?.page || 1, limit: safeLimit },
    });
    return (Array.isArray(response) ? response : response?.data) || [];
  }

  async getById(id: string): Promise<Class> {
    const response = await apiClient.get(`${API_ENDPOINTS.CLASSES}/${id}`);
    return response.data;
  }

  async create(data: CreateClassDto): Promise<Class> {
    const response = await apiClient.post(API_ENDPOINTS.CLASSES, data);
    return response.data;
  }

  async update(id: string, data: UpdateClassDto): Promise<Class> {
    const response = await apiClient.patch(`${API_ENDPOINTS.CLASSES}/${id}`, data);
    return response.data;
  }

  async delete(id: string): Promise<void> {
    await apiClient.delete(`${API_ENDPOINTS.CLASSES}/${id}`);
  }

  async getSections(classId: string, params?: { page?: number; limit?: number }): Promise<Section[]> {
    const safeLimit = Math.min(params?.limit || 50, 50);
    const response: any = await apiClient.get(`${API_ENDPOINTS.SECTIONS}/class/${classId}`, {
      params: { page: params?.page || 1, limit: safeLimit },
    });
    return (Array.isArray(response) ? response : response?.data) || [];
  }

  async createSection(data: any): Promise<Section> {
    const response = await apiClient.post(API_ENDPOINTS.SECTIONS, data);
    return response.data;
  }
}

export const classesService = new ClassesService();
