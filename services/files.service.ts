import api from "../lib/api";

export interface FileMetadata {
  _id: string;
  fileName: string;
  originalName: string;
  key: string;
  mimeType: string;
  size: number;
  tenderId: string;
  userId: string;
  businessId: string;
  description?: string;
  tags?: string[];
  metadata?: Record<string, any>;
  isTrashed: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UploadFileParams {
  file: File;
  tenderId: string;
  businessId: string;
  description?: string;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface ListFilesParams {
  tenderId?: string;
  businessId?: string;
  includeTrashed?: boolean;
  onlyTrashed?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ListFilesResponse {
  files: FileMetadata[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PresignedUrlParams {
  fileId: string;
  operation?: "GET" | "PUT" | "DELETE" | "HEAD";
  expiresIn?: number;
}

export interface PresignedUrlResponse {
  url: string;
  operation: string;
  expiresIn: number;
  fileId: string;
}

export interface PresignedUploadUrlParams {
  tenderId: string;
  businessId: string;
  fileName: string;
  contentType: string;
  expiresIn?: number;
}

export interface PresignedUploadUrlResponse {
  url: string;
  key: string;
}

export interface BulkPresignedUrlsParams {
  fileIds: string[];
  operation?: "GET" | "PUT" | "DELETE" | "HEAD";
  expiresIn?: number;
}

export interface BulkPresignedUrlsResponse {
  results: Array<{
    fileId: string;
    url?: string;
    error?: string;
  }>;
  operation: string;
  expiresIn: number;
  total: number;
  success: number;
  failed: number;
}

export interface BulkOperationResponse {
  success: number;
  failed: number;
  errors: string[];
}

export class FilesService {
  /**
   * Upload a file with metadata
   */
  async uploadFile(params: UploadFileParams): Promise<FileMetadata> {
    try {
      const formData = new FormData();
      formData.append("file", params.file);
      formData.append("tenderId", params.tenderId);
      formData.append("businessId", params.businessId);
      
      if (params.description) {
        formData.append("description", params.description);
      }
      
      if (params.tags && params.tags.length > 0) {
        formData.append("tags", JSON.stringify(params.tags));
      }
      
      if (params.metadata) {
        formData.append("metadata", JSON.stringify(params.metadata));
      }

      const response = await api.post<FileMetadata>("/files/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * List files with optional filtering and pagination
   */
  async listFiles(params: ListFilesParams = {}): Promise<ListFilesResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params.tenderId) queryParams.append("tenderId", params.tenderId);
      if (params.businessId) queryParams.append("businessId", params.businessId);
      if (params.includeTrashed !== undefined) {
        queryParams.append("includeTrashed", params.includeTrashed.toString());
      }
      if (params.onlyTrashed !== undefined) {
        queryParams.append("onlyTrashed", params.onlyTrashed.toString());
      }
      if (params.search) queryParams.append("search", params.search);
      if (params.page) queryParams.append("page", params.page.toString());
      if (params.limit) queryParams.append("limit", params.limit.toString());

      const response = await api.get<ListFilesResponse>(
        `/files?${queryParams.toString()}`
      );
      
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get file metadata by ID
   */
  async getFile(fileId: string): Promise<FileMetadata> {
    try {
      const response = await api.get<FileMetadata>(`/files/${fileId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update file metadata
   */
  async updateFile(
    fileId: string,
    data: {
      description?: string;
      tags?: string[];
      metadata?: Record<string, any>;
    }
  ): Promise<FileMetadata> {
    try {
      const response = await api.put<FileMetadata>(`/files/${fileId}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Move file to trash (soft delete)
   */
  async trashFile(fileId: string): Promise<FileMetadata> {
    try {
      const response = await api.delete<FileMetadata>(`/files/${fileId}/trash`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Restore file from trash
   */
  async restoreFile(fileId: string): Promise<FileMetadata> {
    try {
      const response = await api.put<FileMetadata>(`/files/${fileId}/restore`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Permanently delete file
   */
  async deleteFile(fileId: string): Promise<{ message: string }> {
    try {
      const response = await api.delete<{ message: string }>(`/files/${fileId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Bulk trash files
   */
  async bulkTrashFiles(fileIds: string[]): Promise<BulkOperationResponse> {
    try {
      const response = await api.post<BulkOperationResponse>(
        "/files/bulk/trash",
        { fileIds }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Bulk restore files
   */
  async bulkRestoreFiles(fileIds: string[]): Promise<BulkOperationResponse> {
    try {
      const response = await api.post<BulkOperationResponse>(
        "/files/bulk/restore",
        { fileIds }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Bulk delete files
   */
  async bulkDeleteFiles(fileIds: string[]): Promise<BulkOperationResponse> {
    try {
      const response = await api.post<BulkOperationResponse>(
        "/files/bulk/delete",
        { fileIds }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Download file as binary stream
   */
  async downloadFile(fileId: string): Promise<Blob> {
    try {
      const response = await api.get<Blob>(`/files/${fileId}/download`, {
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Stream file for inline viewing
   */
  async streamFile(fileId: string): Promise<Blob> {
    try {
      const response = await api.get<Blob>(`/files/${fileId}/stream`, {
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Generate presigned URL for file access
   */
  async getPresignedUrl(params: PresignedUrlParams): Promise<PresignedUrlResponse> {
    try {
      const response = await api.post<PresignedUrlResponse>(
        "/files/presigned-url",
        {
          fileId: params.fileId,
          operation: params.operation || "GET",
          expiresIn: params.expiresIn || 3600,
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Generate presigned URLs for multiple files
   */
  async getBulkPresignedUrls(
    params: BulkPresignedUrlsParams
  ): Promise<BulkPresignedUrlsResponse> {
    try {
      const response = await api.post<BulkPresignedUrlsResponse>(
        "/files/presigned-urls/bulk",
        {
          fileIds: params.fileIds,
          operation: params.operation || "GET",
          expiresIn: params.expiresIn || 3600,
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Generate presigned URL for direct upload
   */
  async getPresignedUploadUrl(
    params: PresignedUploadUrlParams
  ): Promise<PresignedUploadUrlResponse> {
    try {
      const response = await api.post<PresignedUploadUrlResponse>(
        "/files/presigned-upload-url",
        {
          tenderId: params.tenderId,
          businessId: params.businessId,
          fileName: params.fileName,
          contentType: params.contentType,
          expiresIn: params.expiresIn || 3600,
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new FilesService();

