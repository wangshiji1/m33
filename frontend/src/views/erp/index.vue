<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">ERP 系统同步</h2>
      <div class="header-actions">
        <el-button type="primary" @click="openConfigDialog">
          <el-icon><Setting /></el-icon>
          配置 ERP
        </el-button>
        <el-button type="success" @click="testConnection">
          <el-icon><Connection /></el-icon>
          测试连接
        </el-button>
        <el-button type="warning" @click="openSyncDialog">
          <el-icon><RefreshRight /></el-icon>
          手动同步
        </el-button>
      </div>
    </div>

    <el-row :gutter="20">
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon blue">
              <el-icon><Sync /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ syncStats?.todaySyncCount || 0 }}</div>
              <div class="stat-label">今日同步次数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon green">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ syncStats?.todaySuccessCount || 0 }}</div>
              <div class="stat-label">成功次数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon orange">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ syncStats?.totalRecordsSynced || 0 }}</div>
              <div class="stat-label">同步记录数</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card class="card-container">
          <template #header>
            <span style="font-weight: 600">同步配置状态</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="ERP 系统">
              <el-tag v-if="erpConfig">
                {{ getErpSystemText(erpConfig.erpSystem) }}
              </el-tag>
              <span v-else class="text-gray">未配置</span>
            </el-descriptions-item>
            <el-descriptions-item label="连接状态">
              <el-tag :type="connectionStatus === 'connected' ? 'success' : 'danger'">
                {{ connectionStatus === 'connected' ? '已连接' : '未连接' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="API 地址" :span="2">
              {{ erpConfig?.apiUrl || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="最后同步时间" :span="2">
              {{ syncStats?.lastSyncTime ? formatDate(syncStats.lastSyncTime) : '-' }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="card-container">
          <template #header>
            <span style="font-weight: 600">同步概览</span>
          </template>
          <div class="sync-overview">
            <div class="sync-item">
              <span class="sync-label">物料同步</span>
              <div class="sync-progress">
                <span class="sync-count">成功: {{ entityStats?.material?.success || 0 }}</span>
                <span class="sync-count error">失败: {{ entityStats?.material?.error || 0 }}</span>
              </div>
            </div>
            <el-divider />
            <div class="sync-item">
              <span class="sync-label">批次同步</span>
              <div class="sync-progress">
                <span class="sync-count">成功: {{ entityStats?.batch?.success || 0 }}</span>
                <span class="sync-count error">失败: {{ entityStats?.batch?.error || 0 }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="card-container" style="margin-top: 20px">
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center">
          <span style="font-weight: 600">同步日志</span>
          <el-button size="small" @click="loadSyncLogs">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </template>

      <el-table :data="syncLogs" border stripe v-loading="loading">
        <el-table-column label="同步类型" width="120">
          <template #default="{ row }">
            <el-tag size="small" :type="row.direction === 'to_erp' ? 'primary' : 'success'">
              {{ row.direction === 'to_erp' ? '推送ERP' : '拉取' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="实体类型" width="120">
          <template #default="{ row }">
            {{ getEntityTypeText(row.entityType) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === 'success' ? 'success' : row.status === 'failed' ? 'danger' : 'warning'">
              {{ row.status === 'success' ? '成功' : row.status === 'failed' ? '失败' : '处理中' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalRecords" label="总数" width="80" />
        <el-table-column prop="successCount" label="成功" width="80">
          <template #default="{ row }">
            <span class="text-success">{{ row.successCount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="errorCount" label="失败" width="80">
          <template #default="{ row }">
            <span v-if="row.errorCount > 0" class="text-danger">{{ row.errorCount }}</span>
            <span v-else>0</span>
          </template>
        </el-table-column>
        <el-table-column prop="startedAt" label="开始时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.startedAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="completedAt" label="完成时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.completedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewLogDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; justify-content: flex-end"
        @size-change="loadSyncLogs"
        @current-change="loadSyncLogs"
      />
    </el-card>

    <el-dialog v-model="configDialogVisible" title="ERP 系统配置" width="600px">
      <el-form :model="erpConfigForm" label-width="100px">
        <el-form-item label="ERP 系统" prop="erpSystem">
          <el-select v-model="erpConfigForm.erpSystem" style="width: 100%">
            <el-option label="SAP" value="sap" />
            <el-option label="Oracle" value="oracle" />
            <el-option label="用友" value="ufida" />
            <el-option label="金蝶" value="kingdee" />
            <el-option label="自定义" value="custom" />
          </el-select>
        </el-form-item>
        <el-form-item label="API 地址" prop="apiUrl">
          <el-input v-model="erpConfigForm.apiUrl" placeholder="http://erp.example.com/api" />
        </el-form-item>
        <el-form-item label="API Key" prop="apiKey">
          <el-input v-model="erpConfigForm.apiKey" placeholder="输入 API Key" />
        </el-form-item>
        <el-form-item label="用户名" prop="username">
          <el-input v-model="erpConfigForm.username" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="erpConfigForm.password" type="password" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="configDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveConfig">保存配置</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="syncDialogVisible" title="手动同步" width="500px">
      <el-form :model="syncForm" label-width="100px">
        <el-form-item label="同步方向" prop="direction">
          <el-radio-group v-model="syncForm.direction">
            <el-radio label="to_erp">推送到 ERP</el-radio>
            <el-radio label="from_erp">从 ERP 拉取</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="同步类型" prop="syncType">
          <el-radio-group v-model="syncForm.syncType">
            <el-radio label="full">全量同步</el-radio>
            <el-radio label="incremental">增量同步</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="同步实体" prop="entityType">
          <el-select v-model="syncForm.entityType" style="width: 100%">
            <el-option label="物料" value="material" />
            <el-option label="批次" value="batch" />
            <el-option label="工序记录" value="process_record" />
            <el-option label="质检记录" value="quality_inspection" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="syncDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="startSync">开始同步</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="logDetailVisible" title="同步日志详情" width="700px">
      <div v-if="currentLog" class="log-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="同步类型">
            {{ currentLog.direction === 'to_erp' ? '推送到 ERP' : '从 ERP 拉取' }}
          </el-descriptions-item>
          <el-descriptions-item label="实体类型">
            {{ getEntityTypeText(currentLog.entityType) }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentLog.status === 'success' ? 'success' : 'danger'">
              {{ currentLog.status === 'success' ? '成功' : '失败' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="总数">
            {{ currentLog.totalRecords }}
          </el-descriptions-item>
          <el-descriptions-item label="成功数">
            <span class="text-success">{{ currentLog.successCount }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="失败数">
            <span class="text-danger">{{ currentLog.errorCount }}</span>
          </el-descriptions-item>
        </el-descriptions>
        <div v-if="currentLog.errorDetails?.length" class="error-details">
          <h4>错误详情</h4>
          <el-table :data="currentLog.errorDetails" size="small" border>
            <el-table-column prop="recordId" label="记录ID" width="200" />
            <el-table-column prop="message" label="错误信息" />
          </el-table>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { erpApi } from '@/api';
import dayjs from 'dayjs';

const syncStats = ref<any>(null);
const entityStats = ref<any>({});
const syncLogs = ref<any[]>([]);
const loading = ref(false);
const connectionStatus = ref<'connected' | 'disconnected'>('disconnected');
const erpConfig = ref<any>(null);

const configDialogVisible = ref(false);
const syncDialogVisible = ref(false);
const logDetailVisible = ref(false);
const currentLog = ref<any>(null);

const erpConfigForm = ref({
  erpSystem: 'custom',
  apiUrl: '',
  apiKey: '',
  username: '',
  password: '',
});

const syncForm = ref({
  direction: 'to_erp',
  syncType: 'incremental',
  entityType: 'material',
});

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0,
});

const loadSyncStats = async () => {
  try {
    syncStats.value = await erpApi.getSyncStats();
  } catch (error) {
    console.error('加载同步统计失败:', error);
  }
};

const loadSyncLogs = async () => {
  loading.value = true;
  try {
    const result: any = await erpApi.getSyncLogs({
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
    });
    syncLogs.value = result.data || [];
    pagination.value.total = result.total || 0;
  } catch (error) {
    console.error('加载同步日志失败:', error);
    ElMessage.error('加载同步日志失败');
  } finally {
    loading.value = false;
  }
};

const openConfigDialog = () => {
  if (erpConfig.value) {
    erpConfigForm.value = { ...erpConfig.value };
  }
  configDialogVisible.value = true;
};

const saveConfig = async () => {
  try {
    await erpApi.configureErp(erpConfigForm.value);
    erpConfig.value = { ...erpConfigForm.value };
    ElMessage.success('ERP 配置已保存');
    configDialogVisible.value = false;
  } catch (error) {
    console.error('保存配置失败:', error);
    ElMessage.error('保存配置失败');
  }
};

const testConnection = async () => {
  try {
    const result: any = await erpApi.testConnection({ erpSystem: erpConfig.value?.erpSystem || 'custom' });
    if (result.connected) {
      connectionStatus.value = 'connected';
      ElMessage.success('连接成功');
    } else {
      connectionStatus.value = 'disconnected';
      ElMessage.error(result.message || '连接失败');
    }
  } catch (error) {
    console.error('测试连接失败:', error);
    connectionStatus.value = 'disconnected';
    ElMessage.error('测试连接失败');
  }
};

const openSyncDialog = () => {
  syncDialogVisible.value = true;
};

const startSync = async () => {
  try {
    syncDialogVisible.value = false;
    loading.value = true;
    await erpApi.triggerSync(syncForm.value);
    ElMessage.success('同步任务已启动');
    loadSyncLogs();
    loadSyncStats();
  } catch (error) {
    console.error('同步失败:', error);
    ElMessage.error('同步失败');
  } finally {
    loading.value = false;
  }
};

const viewLogDetail = (row: any) => {
  currentLog.value = row;
  logDetailVisible.value = true;
};

const getErpSystemText = (system: string) => {
  const map: Record<string, string> = {
    sap: 'SAP',
    oracle: 'Oracle',
    ufida: '用友',
    kingdee: '金蝶',
    custom: '自定义',
  };
  return map[system] || system;
};

const getEntityTypeText = (type: string) => {
  const map: Record<string, string> = {
    material: '物料',
    batch: '批次',
    process_record: '工序记录',
    quality_inspection: '质检记录',
  };
  return map[type] || type;
};

const formatDate = (date: string) => {
  return date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : '-';
};

onMounted(() => {
  loadSyncStats();
  loadSyncLogs();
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

.stat-icon.blue {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.green {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.stat-icon.orange {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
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

.text-success {
  color: #67c23a;
  font-weight: 600;
}

.text-danger {
  color: #f56c6c;
  font-weight: 600;
}

.text-gray {
  color: #909399;
}

.sync-overview {
  padding: 10px 0;
}

.sync-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
}

.sync-label {
  font-weight: 500;
  color: #303133;
}

.sync-progress {
  display: flex;
  gap: 20px;
}

.sync-count {
  font-size: 14px;
  color: #67c23a;
}

.sync-count.error {
  color: #f56c6c;
}

.log-detail {
  padding: 10px 0;
}

.error-details {
  margin-top: 20px;
}

.error-details h4 {
  margin-bottom: 10px;
  color: #606266;
}
</style>
