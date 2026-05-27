<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">批次流转</h2>
      <el-button type="primary" @click="openBatchDialog">
        <el-icon><Plus /></el-icon>
        新建批次
      </el-button>
    </div>

    <el-card class="card-container">
      <div class="filter-bar">
        <el-input
          v-model="filters.search"
          placeholder="搜索批次编号/产品名称"
          clearable
          style="width: 250px"
        />
        <el-select v-model="filters.status" placeholder="状态" clearable style="width: 150px">
          <el-option label="已创建" value="created" />
          <el-option label="生产中" value="in_progress" />
          <el-option label="已完成" value="completed" />
          <el-option label="已出库" value="shipped" />
        </el-select>
        <el-button type="primary" @click="loadBatches">
          <el-icon><Search /></el-icon>
          搜索
        </el-button>
        <el-button @click="resetFilters">重置</el-button>
      </div>

      <el-table :data="batchList" border stripe v-loading="loading">
        <el-table-column prop="batchCode" label="批次编号" width="160" fixed />
        <el-table-column prop="productName" label="产品名称" width="180" />
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column prop="material.materialName" label="原材料" width="150">
          <template #default="{ row }">
            {{ row.material?.materialName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="operator" label="负责人" width="100" />
        <el-table-column prop="startTime" label="开始时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.startTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="endTime" label="完成时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.endTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewDetail(row)">详情</el-button>
            <el-button type="success" link size="small" @click="viewTraceability(row)">追溯</el-button>
            <el-button type="info" link size="small" @click="exportReport(row)">导出</el-button>
            <el-button type="warning" link size="small" @click="changeStatus(row)">状态</el-button>
            <el-button type="danger" link size="small" @click="deleteBatch(row)">删除</el-button>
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
        @size-change="loadBatches"
        @current-change="loadBatches"
      />
    </el-card>

    <el-dialog
      v-model="batchDialogVisible"
      :title="editingBatch ? '编辑批次' : '新建批次'"
      width="600px"
    >
      <el-form :model="batchForm" label-width="100px">
        <el-form-item label="批次编号" prop="batchCode">
          <el-input v-model="batchForm.batchCode" />
        </el-form-item>
        <el-form-item label="产品名称" prop="productName">
          <el-input v-model="batchForm.productName" />
        </el-form-item>
        <el-form-item label="数量" prop="quantity">
          <el-input-number v-model="batchForm.quantity" :min="0" />
        </el-form-item>
        <el-form-item label="单位" prop="unit">
          <el-input v-model="batchForm.unit" placeholder="如：件、个、kg" />
        </el-form-item>
        <el-form-item label="负责人" prop="operator">
          <el-input v-model="batchForm.operator" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveBatch">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="statusDialogVisible" title="变更状态" width="400px">
      <el-form label-width="100px">
        <el-form-item label="当前状态">
          <el-tag :type="getStatusType(currentBatch?.status)">
            {{ getStatusText(currentBatch?.status) }}
          </el-tag>
        </el-form-item>
        <el-form-item label="目标状态">
          <el-select v-model="targetStatus" style="width: 100%">
            <el-option label="生产中" value="in_progress" />
            <el-option label="质检中" value="quality_check" />
            <el-option label="已完成" value="completed" />
            <el-option label="已出库" value="shipped" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="statusDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmStatusChange">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { batchApi, reportApi } from '@/api';
import dayjs from 'dayjs';

const router = useRouter();
const batchList = ref<any[]>([]);
const loading = ref(false);
const batchDialogVisible = ref(false);
const statusDialogVisible = ref(false);
const editingBatch = ref<any>(null);
const currentBatch = ref<any>(null);
const targetStatus = ref('');

const filters = ref({
  search: '',
  status: '',
});

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0,
});

const batchForm = ref({
  batchCode: '',
  productName: '',
  quantity: 0,
  unit: '',
  operator: '',
});

const loadBatches = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      status: filters.value.status || undefined,
      search: filters.value.search || undefined,
    };
    const result: any = await batchApi.getBatches(params);
    batchList.value = result.data || [];
    pagination.value.total = result.total || 0;
  } catch (error) {
    console.error('加载批次列表失败:', error);
  } finally {
    loading.value = false;
  }
};

const resetFilters = () => {
  filters.value.search = '';
  filters.value.status = '';
  pagination.value.page = 1;
  loadBatches();
};

const openBatchDialog = (row?: any) => {
  if (row) {
    editingBatch.value = row;
    batchForm.value = { ...row };
  } else {
    editingBatch.value = null;
    batchForm.value = {
      batchCode: `BATCH${dayjs().format('YYYYMMDDHHmmss')}`,
      productName: '',
      quantity: 0,
      unit: '件',
      operator: '',
    };
  }
  batchDialogVisible.value = true;
};

const saveBatch = async () => {
  try {
    if (editingBatch.value) {
      await batchApi.updateBatch(editingBatch.value.id, batchForm.value);
      ElMessage.success('更新成功');
    } else {
      await batchApi.createBatch(batchForm.value);
      ElMessage.success('创建成功');
    }
    batchDialogVisible.value = false;
    loadBatches();
  } catch (error) {
    console.error('保存批次失败:', error);
  }
};

const deleteBatch = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该批次吗？', '提示', {
      type: 'warning',
    });
    await batchApi.deleteBatch(row.id);
    ElMessage.success('删除成功');
    loadBatches();
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除批次失败:', error);
    }
  }
};

const viewDetail = (row: any) => {
  router.push(`/batch/${row.id}`);
};

const viewTraceability = (row: any) => {
  router.push(`/batch/${row.id}?tab=traceability`);
};

const changeStatus = (row: any) => {
  currentBatch.value = row;
  targetStatus.value = '';
  statusDialogVisible.value = true;
};

const confirmStatusChange = async () => {
  if (!targetStatus.value) {
    ElMessage.warning('请选择目标状态');
    return;
  }
  try {
    await batchApi.updateBatchStatus(currentBatch.value.id, targetStatus.value);
    ElMessage.success('状态变更成功');
    statusDialogVisible.value = false;
    loadBatches();
  } catch (error) {
    console.error('状态变更失败:', error);
  }
};

const exportReport = (row: any) => {
  reportApi.generateBatchReport(row.id);
};

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    created: 'info',
    in_progress: 'warning',
    quality_check: 'primary',
    completed: 'success',
    shipped: 'success',
    cancelled: 'danger',
  };
  return typeMap[status] || 'info';
};

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    created: '已创建',
    in_progress: '生产中',
    quality_check: '质检中',
    completed: '已完成',
    shipped: '已出库',
    cancelled: '已取消',
  };
  return textMap[status] || status;
};

const formatDate = (date: string) => {
  return date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-';
};
</script>
