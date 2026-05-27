<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">异常预警管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="runDetection">
          <el-icon><VideoPlay /></el-icon>
          执行检测
        </el-button>
        <el-button type="success" @click="batchAcknowledge" :disabled="selectedAlerts.length === 0">
          <el-icon><Check /></el-icon>
          批量确认
        </el-button>
        <el-button type="warning" @click="batchResolve" :disabled="selectedAlerts.length === 0">
          <el-icon><CircleCheck /></el-icon>
          批量处理
        </el-button>
      </div>
    </div>

    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card" @click="filterByStatus('pending')">
          <div class="stat-content">
            <div class="stat-icon warning">
              <el-icon><Bell /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats?.pending || 0 }}</div>
              <div class="stat-label">待处理</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" @click="filterByStatus('acknowledged')">
          <div class="stat-content">
            <div class="stat-icon info">
              <el-icon><View /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats?.acknowledged || 0 }}</div>
              <div class="stat-label">已确认</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" @click="filterByStatus('resolved')">
          <div class="stat-content">
            <div class="stat-icon success">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats?.resolved || 0 }}</div>
              <div class="stat-label">已解决</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon primary">
              <el-icon><DataAnalysis /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats?.total || 0 }}</div>
              <div class="stat-label">预警总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="card-container" style="margin-top: 20px">
      <div class="filter-bar">
        <el-select v-model="filters.status" placeholder="状态筛选" clearable size="default" style="width: 150px">
          <el-option label="待处理" value="pending" />
          <el-option label="已确认" value="acknowledged" />
          <el-option label="已解决" value="resolved" />
          <el-option label="已忽略" value="dismissed" />
        </el-select>
        <el-select v-model="filters.severity" placeholder="严重程度" clearable size="default" style="width: 150px">
          <el-option label="低" value="low" />
          <el-option label="中" value="medium" />
          <el-option label="高" value="high" />
          <el-option label="严重" value="critical" />
        </el-select>
        <el-select v-model="filters.alertType" placeholder="预警类型" clearable size="default" style="width: 180px">
          <el-option label="批次超时" value="batch_timeout" />
          <el-option label="物料短缺" value="material_shortage" />
          <el-option label="质量问题" value="quality_issue" />
          <el-option label="设备告警" value="equipment_alert" />
          <el-option label="工序延误" value="process_delay" />
        </el-select>
        <el-button type="primary" @click="loadAlerts">
          <el-icon><Search /></el-icon>
          搜索
        </el-button>
        <el-button @click="resetFilters">重置</el-button>
      </div>

      <el-table 
        :data="alertList" 
        border 
        stripe 
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="严重程度" width="100">
          <template #default="{ row }">
            <el-tag :type="getSeverityType(row.severity)" size="small">
              {{ getSeverityText(row.severity) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="类型" width="120">
          <template #default="{ row }">
            {{ getTypeText(row.alertType) }}
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="180" />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="关联批次" width="140">
          <template #default="{ row }">
            <span v-if="row.batch?.batchCode">{{ row.batch.batchCode }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="关联物料" width="140">
          <template #default="{ row }">
            <span v-if="row.material?.materialName">{{ row.material.materialName }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewDetail(row)">详情</el-button>
            <el-button type="success" link size="small" @click="acknowledge(row)" v-if="row.status === 'pending'">确认</el-button>
            <el-button type="warning" link size="small" @click="resolve(row)" v-if="row.status !== 'resolved'">处理</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; justify-content: flex-end"
        @size-change="loadAlerts"
        @current-change="loadAlerts"
      />
    </el-card>

    <el-dialog v-model="detailVisible" title="预警详情" width="700px">
      <div v-if="currentAlert" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="预警类型">
            {{ getTypeText(currentAlert.alertType) }}
          </el-descriptions-item>
          <el-descriptions-item label="严重程度">
            <el-tag :type="getSeverityType(currentAlert.severity)">
              {{ getSeverityText(currentAlert.severity) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentAlert.status)">
              {{ getStatusText(currentAlert.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ formatDate(currentAlert.createdAt) }}
          </el-descriptions-item>
          <el-descriptions-item label="关联批次" :span="2">
            {{ currentAlert.batch?.batchCode || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="关联物料" :span="2">
            {{ currentAlert.material?.materialName || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="标题" :span="2">
            {{ currentAlert.title }}
          </el-descriptions-item>
          <el-descriptions-item label="描述" :span="2">
            {{ currentAlert.description || '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <div v-if="currentAlert.details" class="details-section">
          <h4>详细信息</h4>
          <pre>{{ JSON.stringify(currentAlert.details, null, 2) }}</pre>
        </div>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="success" @click="acknowledge(currentAlert)" v-if="currentAlert?.status === 'pending'">
          确认预警
        </el-button>
        <el-button type="warning" @click="resolve(currentAlert)" v-if="currentAlert?.status !== 'resolved'">
          标记已处理
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { alertApi } from '@/api';
import dayjs from 'dayjs';

const alertList = ref<any[]>([]);
const loading = ref(false);
const stats = ref<any>(null);
const selectedAlerts = ref<any[]>([]);
const detailVisible = ref(false);
const currentAlert = ref<any>(null);

const filters = ref({
  status: '',
  severity: '',
  alertType: '',
});

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0,
});

const loadAlerts = async () => {
  loading.value = true;
  try {
    const result: any = await alertApi.getAlerts({
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      status: filters.value.status || undefined,
      severity: filters.value.severity || undefined,
      alertType: filters.value.alertType || undefined,
    });
    alertList.value = result.data || [];
    pagination.value.total = result.total || 0;
  } catch (error) {
    console.error('加载预警列表失败:', error);
    ElMessage.error('加载预警列表失败');
  } finally {
    loading.value = false;
  }
};

const loadStats = async () => {
  try {
    stats.value = await alertApi.getAlertStats();
  } catch (error) {
    console.error('加载统计数据失败:', error);
  }
};

const resetFilters = () => {
  filters.value = {
    status: '',
    severity: '',
    alertType: '',
  };
  pagination.value.page = 1;
  loadAlerts();
};

const filterByStatus = (status: string) => {
  filters.value.status = status;
  pagination.value.page = 1;
  loadAlerts();
};

const handleSelectionChange = (selection: any[]) => {
  selectedAlerts.value = selection;
};

const viewDetail = (row: any) => {
  currentAlert.value = row;
  detailVisible.value = true;
};

const acknowledge = async (row: any) => {
  try {
    await alertApi.updateAlert(row.id, { status: 'acknowledged' });
    ElMessage.success('已确认预警');
    loadAlerts();
    loadStats();
    detailVisible.value = false;
  } catch (error) {
    console.error('确认预警失败:', error);
    ElMessage.error('确认预警失败');
  }
};

const resolve = async (row: any) => {
  try {
    const { value: note } = await ElMessageBox.prompt('请输入处理备注', '处理预警', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      inputPlaceholder: '可选：填写处理说明',
    });
    await alertApi.updateAlert(row.id, { status: 'resolved', resolutionNote: note });
    ElMessage.success('已标记为已处理');
    loadAlerts();
    loadStats();
    detailVisible.value = false;
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('处理预警失败:', error);
      ElMessage.error('处理预警失败');
    }
  }
};

const batchAcknowledge = async () => {
  try {
    const ids = selectedAlerts.value.map(a => a.id);
    await alertApi.batchAcknowledge({ alertIds: ids, userId: 'current_user' });
    ElMessage.success(`已确认 ${ids.length} 条预警`);
    loadAlerts();
    loadStats();
  } catch (error) {
    console.error('批量确认失败:', error);
    ElMessage.error('批量确认失败');
  }
};

const batchResolve = async () => {
  try {
    const { value: note } = await ElMessageBox.prompt('请输入处理备注', '批量处理预警', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      inputPlaceholder: '可选：填写处理说明',
    });
    const ids = selectedAlerts.value.map(a => a.id);
    await alertApi.batchResolve({ alertIds: ids, userId: 'current_user', note });
    ElMessage.success(`已处理 ${ids.length} 条预警`);
    loadAlerts();
    loadStats();
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('批量处理失败:', error);
      ElMessage.error('批量处理失败');
    }
  }
};

const runDetection = async () => {
  try {
    loading.value = true;
    const result: any = await alertApi.detectAllAnomalies();
    const newAlerts = [...(result.batchTimeouts || []), ...(result.materialShortages || [])];
    ElMessage.success(`检测完成，发现 ${newAlerts.length} 条新预警`);
    loadAlerts();
    loadStats();
  } catch (error) {
    console.error('执行检测失败:', error);
    ElMessage.error('执行检测失败');
  } finally {
    loading.value = false;
  }
};

const getSeverityType = (severity: string) => {
  const map: Record<string, string> = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
    critical: 'danger',
  };
  return map[severity] || 'info';
};

const getSeverityText = (severity: string) => {
  const map: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重',
  };
  return map[severity] || severity;
};

const getTypeText = (type: string) => {
  const map: Record<string, string> = {
    batch_timeout: '批次超时',
    material_shortage: '物料短缺',
    quality_issue: '质量问题',
    equipment_alert: '设备告警',
    process_delay: '工序延误',
  };
  return map[type] || type;
};

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    acknowledged: 'primary',
    resolved: 'success',
    dismissed: 'info',
  };
  return map[status] || 'info';
};

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待处理',
    acknowledged: '已确认',
    resolved: '已解决',
    dismissed: '已忽略',
  };
  return map[status] || status;
};

const formatDate = (date: string) => {
  return date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : '-';
};

onMounted(() => {
  loadAlerts();
  loadStats();
});
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.filter-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  align-items: center;
}

.stat-card {
  cursor: pointer;
  transition: all 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.stat-icon.warning {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.info {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.success {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.stat-icon.primary {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}

.detail-content {
  padding: 10px 0;
}

.details-section {
  margin-top: 20px;
}

.details-section h4 {
  margin-bottom: 10px;
  color: #606266;
}

.details-section pre {
  background: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  max-height: 300px;
  overflow-y: auto;
  font-size: 12px;
}
</style>
