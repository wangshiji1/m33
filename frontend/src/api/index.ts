import request from '@/utils/request';

export const processApi = {
  getProcesses: () => request.get('/processes'),
  getProcess: (id: string) => request.get(`/processes/${id}`),
  createProcess: (data: any) => request.post('/processes', data),
  updateProcess: (id: string, data: any) => request.put(`/processes/${id}`, data),
  deleteProcess: (id: string) => request.delete(`/processes/${id}`),
  
  getProcessRecords: (params?: any) => request.get('/processes/records/list', { params }),
  getProcessRecord: (id: string) => request.get(`/processes/records/${id}`),
  createProcessRecord: (data: any) => request.post('/processes/records', data),
  updateProcessRecord: (id: string, data: any) => request.put(`/processes/records/${id}`, data),
};

export const batchApi = {
  getBatches: (params?: any) => request.get('/batches', { params }),
  getBatch: (id: string) => request.get(`/batches/${id}`),
  getBatchByCode: (code: string) => request.get(`/batches/code/${code}`),
  createBatch: (data: any) => request.post('/batches', data),
  updateBatch: (id: string, data: any) => request.put(`/batches/${id}`, data),
  updateBatchStatus: (id: string, status: string) => request.put(`/batches/${id}/status`, { status }),
  deleteBatch: (id: string) => request.delete(`/batches/${id}`),
  getBatchTraceability: (id: string) => request.get(`/batches/${id}/traceability`),
  getBatchStatistics: () => request.get('/batches/statistics'),
};

export const materialApi = {
  getMaterials: (params?: any) => request.get('/materials', { params }),
  getMaterial: (id: string) => request.get(`/materials/${id}`),
  getMaterialByCode: (code: string) => request.get(`/materials/code/${code}`),
  createMaterial: (data: any) => request.post('/materials', data),
  updateMaterial: (id: string, data: any) => request.put(`/materials/${id}`, data),
  deleteMaterial: (id: string) => request.delete(`/materials/${id}`),
  getMaterialTraceability: (id: string) => request.get(`/materials/${id}/traceability`),
  updateQuantity: (id: string, data: any) => request.put(`/materials/${id}/quantity`, data),
};

export const qualityApi = {
  getInspections: (params?: any) => request.get('/quality/inspections', { params }),
  getInspection: (id: string) => request.get(`/quality/inspections/${id}`),
  getBatchInspections: (batchId: string) => request.get(`/quality/inspections/batch/${batchId}`),
  createInspection: (data: any) => request.post('/quality/inspections', data),
  updateInspection: (id: string, data: any) => request.put(`/quality/inspections/${id}`, data),
  deleteInspection: (id: string) => request.delete(`/quality/inspections/${id}`),
  getStatistics: () => request.get('/quality/inspections/statistics'),
  getFPY: (params?: any) => request.get('/quality/inspections/fpy', { params }),
};

export const reportApi = {
  generateProductionReport: (params: any) => {
    const queryString = new URLSearchParams(params).toString();
    window.open(`/api/reports/production?${queryString}`, '_blank');
  },
  generateBatchReport: (batchId: string) => {
    window.open(`/api/reports/batch/${batchId}`, '_blank');
  },
  getProductionTaktAnalysis: (params: any) => request.get('/reports/takt-analysis', { params }),
  getProcessTrendAnalysis: (params: any) => request.get('/reports/process-trend', { params }),
};

export const alertApi = {
  getAlerts: (params?: any) => request.get('/alerts', { params }),
  getAlert: (id: string) => request.get(`/alerts/${id}`),
  createAlert: (data: any) => request.post('/alerts', data),
  updateAlert: (id: string, data: any) => request.put(`/alerts/${id}`, data),
  deleteAlert: (id: string) => request.delete(`/alerts/${id}`),
  getAlertStats: () => request.get('/alerts/stats'),
  detectBatchTimeouts: () => request.post('/alerts/detect/batch-timeouts'),
  detectMaterialShortages: () => request.post('/alerts/detect/material-shortages'),
  detectAllAnomalies: () => request.post('/alerts/detect/all'),
  batchAcknowledge: (data: any) => request.post('/alerts/batch/acknowledge', data),
  batchResolve: (data: any) => request.post('/alerts/batch/resolve', data),
};

export const erpApi = {
  configureErp: (data: any) => request.post('/erp/configure', data),
  getSyncLogs: (params?: any) => request.get('/erp/logs', { params }),
  getSyncStats: () => request.get('/erp/stats'),
  triggerSync: (data: any) => request.post('/erp/sync', data),
  receiveErpData: (data: any) => request.post('/erp/receive', data),
  testConnection: (params: any) => request.get('/erp/test-connection', { params }),
};
