import { apiClient } from '@/utils/api-client';
import { API_ENDPOINTS } from '@/utils/constants';

export type BulkImportEntity = 'students' | 'teachers';

export interface BulkRowValidationError {
  field: string;
  message: string;
}

export interface BulkDryRunRow {
  rowNumber: number;
  status: 'valid' | 'error';
  data: Record<string, string>;
  errors: BulkRowValidationError[];
  resolved?: {
    classId?: string;
    sectionId?: string;
  };
}

export interface BulkDryRunResponse {
  entity: BulkImportEntity;
  summary: {
    total: number;
    validCount: number;
    errorCount: number;
    headline: string;
    sampleErrors: string[];
  };
  rows: BulkDryRunRow[];
}

export interface BulkCommitResponse {
  importedCount: number;
  skippedCount: number;
  entity: BulkImportEntity;
  message: string;
}

class BulkImportService {
  async downloadTemplate(entity: BulkImportEntity): Promise<void> {
    const csvText = await apiClient.get<string>(
      `${API_ENDPOINTS.BULK_IMPORT}/template`,
      {
        params: { entity },
        responseType: 'text',
      },
    );
    if (typeof window === 'undefined') return;
    const blob = new Blob([typeof csvText === 'string' ? csvText : String(csvText)], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${entity}-import-template.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  async dryRunUpload(
    entity: BulkImportEntity,
    file: File,
  ): Promise<BulkDryRunResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post<BulkDryRunResponse>(
      `${API_ENDPOINTS.BULK_IMPORT}/dry-run`,
      formData,
      {
        params: { entity },
        headers: { 'Content-Type': 'multipart/form-data' },
      },
    );
  }

  async validateRows(
    entity: BulkImportEntity,
    rows: Array<{ rowNumber: number; data: Record<string, string> }>,
  ): Promise<BulkDryRunResponse> {
    return apiClient.post<BulkDryRunResponse>(
      `${API_ENDPOINTS.BULK_IMPORT}/validate-rows`,
      { entity, rows },
    );
  }

  async commitImport(
    entity: BulkImportEntity,
    rows: Array<{ rowNumber: number; data: Record<string, string> }>,
    skipInvalid = false,
  ): Promise<BulkCommitResponse> {
    return apiClient.post<BulkCommitResponse>(
      `${API_ENDPOINTS.BULK_IMPORT}/commit`,
      { entity, rows, skipInvalid },
    );
  }
}

export const bulkImportService = new BulkImportService();
