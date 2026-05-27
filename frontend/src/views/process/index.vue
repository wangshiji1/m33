<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">工序台账</h2>
      <el-button type="primary" @click="openProcessDialog">
        <el-icon><Plus /></el-icon>
        新增工序
      </el-button>
    </div>

    <el-card class="card-container">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="工序定义" name="definition">
          <el-table :data="processList" border stripe>
            <el-table-column prop="processCode" label="工序编码" width="120" />
            <el-table-column prop="processName" label="工序名称" width="150" />
            <el-table-column prop="description" label="工序描述" />
            <el-table-column prop="department" label="所属部门" width="120" />
            <el-table-column prop="sequence" label="排序" width="80" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 'active' ? 'success' : 'info'" size="small">
                  {{ row.status === 'active' ? '启用' : '停用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="editProcess(row)">编辑</el-button>
                <el-button type="danger" link size="small" @click="deleteProcess(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="工序记录" name="records">
          <div class="filter-bar">
            <el-input
              v-model="filters.batchId"
              placeholder="搜索批次ID"
              clearable
              style="width: 200px"
            />
            <el-button type="primary" @click="loadProcessRecords">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="resetFilters">重置</el-button>
          </div>

          <el-table :data="processRecords" border stripe v-loading="loading">
            <el-table-column prop="batch.batchCode" label="批次编号" width="140">
              <template #default="{ row }">
                {{ row.batch?.batchCode }}
              </template>
            </el-table-column>
            <el-table-column prop="processName" label="工序名称" width="140" />
            <el-table-column prop="equipmentName" label="设备名称" width="140" />
            <el-table-column prop="operator" label="操作人员" width="100" />
            <el-table-column prop="startTime" label="开始时间" width="160">
              <template #default="{ row }">
                {{ formatDate(row.startTime) }}
              </template>
            </el-table-column>
            <el-table-column prop="endTime" label="结束时间" width="160">
              <template #default="{ row }">
                {{ formatDate(row.endTime) }}
              </template>
            </el-table-column>
            <el-table-column prop="outputQuantity" label="产出数量" width="100" />
            <el-table-column prop="defectiveQuantity" label="不良数量" width="100" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)" size="small">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="viewRecord(row)">详情</el-button>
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
            @size-change="loadProcessRecords"
            @current-change="loadProcessRecords"
          />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog
      v-model="processDialogVisible"
      :title="editingProcess ? '编辑工序' : '新增工序'"
      width="600px"
    >
      <el-form :model="processForm" label-width="100px">
        <el-form-item label="工序编码" prop="processCode">
          <el-input v-model="processForm.processCode" />
        </el-form-item>
        <el-form-item label="工序名称" prop="processName">
          <el-input v-model="processForm.processName" />
        </el-form-item>
        <el-form-item label="工序描述" prop="description">
          <el-input v-model="processForm.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="所属部门" prop="department">
          <el-input v-model="processForm.department" />
        </el-form-item>
        <el-form-item label="排序" prop="sequence">
          <el-input-number v-model="processForm.sequence" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="processDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveProcess">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="recordDetailVisible" title="工序记录详情" width="700px">
      <div v-if="currentRecord" class="detail-content">
        <div class="detail-row">
          <span class="detail-label">批次编号：</span>
          <span class="detail-value">{{ currentRecord.batch?.batchCode }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">工序名称：</span>
          <span class="detail-value">{{ currentRecord.processName }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">设备：</span>
          <span class="detail-value">{{ currentRecord.equipmentCode }} {{ currentRecord.equipmentName }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">操作人员：</span>
          <span class="detail-value">{{ currentRecord.operator }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">开始时间：</span>
          <span class="detail-value">{{ formatDate(currentRecord.startTime) }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">结束时间：</span>
          <span class="detail-value">{{ formatDate(currentRecord.endTime) }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">投入数量：</span>
          <span class="detail-value">{{ currentRecord.inputQuantity }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">产出数量：</span>
          <span class="detail-value">{{ currentRecord.outputQuantity }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">不良数量：</span>
          <span class="detail-value">{{ currentRecord.defectiveQuantity }}</span>
        </div>
        <div class="detail-row" v-if="currentRecord.parameters">
          <span class="detail-label">工艺参数：</span>
          <span class="detail-value">{{ JSON.stringify(currentRecord.parameters) }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">备注：</span>
          <span class="detail-value">{{ currentRecord.remarks || '-' }}</span>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { processApi } from '@/api';
import dayjs from 'dayjs';

const activeTab = ref('definition');
const processList = ref<any[]>([]);
const processRecords = ref<any[]>([]);
const loading = ref(false);
const processDialogVisible = ref(false);
const recordDetailVisible = ref(false);
const editingProcess = ref<any>(null);
const currentRecord = ref<any>(null);

const filters = ref({
  batchId: '',
});

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0,
});

const processForm = ref({
  processCode: '',
  processName: '',
  description: '',
  department: '',
  sequence: 0,
});

const loadProcesses = async () => {
  try {
    const data: any = await processApi.getProcesses();
    processList.value = data;
  } catch (error) {
    console.error('加载工序列表失败:', error);
  }
};

const loadProcessRecords = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      batchId: filters.value.batchId || undefined,
    };
    const result: any = await processApi.getProcessRecords(params);
    processRecords.value = result.data || [];
    pagination.value.total = result.total || 0;
  } catch (error) {
    console.error('加载工序记录失败:', error);
  } finally {
    loading.value = false;
  }
};

const resetFilters = () => {
  filters.value.batchId = '';
  pagination.value.page = 1;
  loadProcessRecords();
};

const openProcessDialog = (row?: any) => {
  if (row) {
    editingProcess.value = row;
    processForm.value = { ...row };
  } else {
    editingProcess.value = null;
    processForm.value = {
      processCode: '',
      processName: '',
      description: '',
      department: '',
      sequence: 0,
    };
  }
  processDialogVisible.value = true;
};

const editProcess = (row: any) => {
  openProcessDialog(row);
};

const saveProcess = async () => {
  try {
    if (editingProcess.value) {
      await processApi.updateProcess(editingProcess.value.id, processForm.value);
      ElMessage.success('更新成功');
    } else {
      await processApi.createProcess(processForm.value);
      ElMessage.success('创建成功');
    }
    processDialogVisible.value = false;
    loadProcesses();
  } catch (error) {
    console.error('保存工序失败:', error);
  }
};

const deleteProcess = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该工序吗？', '提示', {
      type: 'warning',
    });
    await processApi.deleteProcess(row.id);
    ElMessage.success('删除成功');
    loadProcesses();
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除工序失败:', error);
    }
  }
};

const viewRecord = (row: any) => {
  currentRecord.value = row;
  recordDetailVisible.value = true;
};

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    completed: 'success',
    in_progress: 'warning',
    pending: 'info',
  };
  return typeMap[status] || 'info';
};

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    completed: '已完成',
    in_progress: '进行中',
    pending: '待处理',
  };
  return textMap[status] || status;
};

const formatDate = (date: string) => {
  return date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : '-';
};

onMounted(() => {
  loadProcesses();
  loadProcessRecords();
});
</script>

<style scoped>
.detail-content {
  padding: 10px 0;
}
</style>
