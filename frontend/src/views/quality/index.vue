<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">质检结果</h2>
      <el-button type="primary" @click="openInspectionDialog">
        <el-icon><Plus /></el-icon>
        新增质检
      </el-button>
    </div>

    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-label">总检次数</div>
            <div class="stat-value">{{ stats.total }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-label">合格</div>
            <div class="stat-value success">{{ stats.qualified }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-label">不合格</div>
            <div class="stat-value danger">{{ stats.unqualified }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-label">一次合格率</div>
            <div class="stat-value primary">{{ fpy }}%</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="card-container">
      <div class="filter-bar">
        <el-input
          v-model="filters.batchId"
          placeholder="批次ID"
          clearable
          style="width: 200px"
        />
        <el-select v-model="filters.result" placeholder="检验结果" clearable style="width: 150px">
          <el-option label="待检验" value="pending" />
          <el-option label="合格" value="qualified" />
          <el-option label="不合格" value="unqualified" />
          <el-option label="返工" value="rework" />
        </el-select>
        <el-select v-model="filters.inspectionType" placeholder="质检类型" clearable style="width: 150px">
          <el-option label="来料检验" value="incoming" />
          <el-option label="首件检验" value="first" />
          <el-option label="巡检" value="patrol" />
          <el-option label="成品检验" value="final" />
          <el-option label="出库检验" value="outgoing" />
        </el-select>
        <el-button type="primary" @click="loadInspections">
          <el-icon><Search /></el-icon>
          搜索
        </el-button>
        <el-button @click="resetFilters">重置</el-button>
      </div>

      <el-table :data="inspectionList" border stripe v-loading="loading">
        <el-table-column prop="batch.batchCode" label="批次编号" width="140">
          <template #default="{ row }">
            {{ row.batch?.batchCode }}
          </template>
        </el-table-column>
        <el-table-column prop="processName" label="所属工序" width="120" />
        <el-table-column prop="inspectionType" label="质检类型" width="120">
          <template #default="{ row }">
            {{ getTypeText(row.inspectionType) }}
          </template>
        </el-table-column>
        <el-table-column prop="inspector" label="检验员" width="100" />
        <el-table-column prop="inspectionTime" label="检验时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.inspectionTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="inspectedQuantity" label="检验数" width="80" />
        <el-table-column prop="qualifiedQuantity" label="合格数" width="80" />
        <el-table-column prop="defectiveQuantity" label="不良数" width="80" />
        <el-table-column prop="result" label="结果" width="100">
          <template #default="{ row }">
            <el-tag :type="getResultType(row.result)" size="small">
              {{ getResultText(row.result) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewDetail(row)">详情</el-button>
            <el-button type="success" link size="small" @click="editInspection(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="deleteInspection(row)">删除</el-button>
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
        @size-change="loadInspections"
        @current-change="loadInspections"
      />
    </el-card>

    <el-dialog
      v-model="inspectionDialogVisible"
      :title="editingInspection ? '编辑质检' : '新增质检'"
      width="700px"
    >
      <el-form :model="inspectionForm" label-width="100px">
        <el-form-item label="批次ID" prop="batchId">
          <el-input v-model="inspectionForm.batchId" />
        </el-form-item>
        <el-form-item label="所属工序" prop="processName">
          <el-input v-model="inspectionForm.processName" />
        </el-form-item>
        <el-form-item label="质检类型" prop="inspectionType">
          <el-select v-model="inspectionForm.inspectionType" style="width: 100%">
            <el-option label="来料检验" value="incoming" />
            <el-option label="首件检验" value="first" />
            <el-option label="巡检" value="patrol" />
            <el-option label="成品检验" value="final" />
            <el-option label="出库检验" value="outgoing" />
          </el-select>
        </el-form-item>
        <el-form-item label="检验员" prop="inspector">
          <el-input v-model="inspectionForm.inspector" />
        </el-form-item>
        <el-form-item label="检验时间" prop="inspectionTime">
          <el-date-picker
            v-model="inspectionForm.inspectionTime"
            type="datetime"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="抽检数">
              <el-input-number v-model="inspectionForm.sampleQuantity" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="检验数">
              <el-input-number v-model="inspectionForm.inspectedQuantity" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="合格数">
              <el-input-number v-model="inspectionForm.qualifiedQuantity" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="不良数量" prop="defectiveQuantity">
          <el-input-number v-model="inspectionForm.defectiveQuantity" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="检验结果" prop="result">
          <el-select v-model="inspectionForm.result" style="width: 100%">
            <el-option label="待检验" value="pending" />
            <el-option label="合格" value="qualified" />
            <el-option label="不合格" value="unqualified" />
            <el-option label="返工" value="rework" />
            <el-option label="报废" value="scrap" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input v-model="inspectionForm.remarks" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="inspectionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveInspection">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="质检详情" width="800px">
      <div v-if="currentInspection">
        <el-descriptions :column="3" border style="margin-bottom: 20px">
          <el-descriptions-item label="批次编号">{{ currentInspection.batch?.batchCode }}</el-descriptions-item>
          <el-descriptions-item label="所属工序">{{ currentInspection.processName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="质检类型">{{ getTypeText(currentInspection.inspectionType) }}</el-descriptions-item>
          <el-descriptions-item label="检验员">{{ currentInspection.inspector }}</el-descriptions-item>
          <el-descriptions-item label="检验时间">{{ formatDate(currentInspection.inspectionTime) }}</el-descriptions-item>
          <el-descriptions-item label="检验结果">
            <el-tag :type="getResultType(currentInspection.result)">
              {{ getResultText(currentInspection.result) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="抽检数量">{{ currentInspection.sampleQuantity }}</el-descriptions-item>
          <el-descriptions-item label="检验数量">{{ currentInspection.inspectedQuantity }}</el-descriptions-item>
          <el-descriptions-item label="合格数量">{{ currentInspection.qualifiedQuantity }}</el-descriptions-item>
          <el-descriptions-item label="不良数量">{{ currentInspection.defectiveQuantity }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="currentInspection.inspectionItems?.length">
          <h4 style="margin-bottom: 15px">检验项目</h4>
          <el-table :data="currentInspection.inspectionItems" border stripe size="small">
            <el-table-column prop="name" label="项目名称" width="200" />
            <el-table-column prop="standard" label="标准值" />
            <el-table-column prop="actual" label="实际值" />
            <el-table-column prop="result" label="结果" width="100">
              <template #default="{ row }">
                <el-tag :type="row.result === 'pass' ? 'success' : 'danger'" size="small">
                  {{ row.result === 'pass' ? '合格' : '不合格' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div v-if="currentInspection.defects?.length" style="margin-top: 20px">
          <h4 style="margin-bottom: 15px">不良记录</h4>
          <el-table :data="currentInspection.defects" border stripe size="small">
            <el-table-column prop="type" label="不良类型" width="150" />
            <el-table-column prop="description" label="描述" />
            <el-table-column prop="quantity" label="数量" width="100" />
          </el-table>
        </div>

        <div v-if="currentInspection.remarks" style="margin-top: 20px">
          <h4 style="margin-bottom: 10px">备注</h4>
          <p>{{ currentInspection.remarks }}</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { qualityApi } from '@/api';
import dayjs from 'dayjs';

const inspectionList = ref<any[]>([]);
const loading = ref(false);
const inspectionDialogVisible = ref(false);
const detailVisible = ref(false);
const editingInspection = ref<any>(null);
const currentInspection = ref<any>(null);

const stats = ref({
  total: 0,
  qualified: 0,
  unqualified: 0,
});
const fpy = ref(0);

const filters = ref({
  batchId: '',
  result: '',
  inspectionType: '',
});

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0,
});

const inspectionForm = ref({
  batchId: '',
  processName: '',
  inspectionType: 'final',
  inspector: '',
  inspectionTime: '',
  sampleQuantity: 0,
  inspectedQuantity: 0,
  qualifiedQuantity: 0,
  defectiveQuantity: 0,
  result: 'pending',
  remarks: '',
});

const loadStats = async () => {
  try {
    const data: any = await qualityApi.getStatistics();
    stats.value = {
      total: Object.values(data).reduce((a: number, b: number) => a + b, 0) as number,
      qualified: data.qualified || 0,
      unqualified: data.unqualified || 0,
    };
    
    const fpyValue: any = await qualityApi.getFPY();
    fpy.value = fpyValue || 0;
  } catch (error) {
    console.error('加载统计数据失败:', error);
  }
};

const loadInspections = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      batchId: filters.value.batchId || undefined,
      result: filters.value.result || undefined,
      inspectionType: filters.value.inspectionType || undefined,
    };
    const result: any = await qualityApi.getInspections(params);
    inspectionList.value = result.data || [];
    pagination.value.total = result.total || 0;
  } catch (error) {
    console.error('加载质检列表失败:', error);
  } finally {
    loading.value = false;
  }
};

const resetFilters = () => {
  filters.value.batchId = '';
  filters.value.result = '';
  filters.value.inspectionType = '';
  pagination.value.page = 1;
  loadInspections();
};

const openInspectionDialog = (row?: any) => {
  if (row) {
    editingInspection.value = row;
    inspectionForm.value = { ...row };
  } else {
    editingInspection.value = null;
    inspectionForm.value = {
      batchId: '',
      processName: '',
      inspectionType: 'final',
      inspector: '',
      inspectionTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      sampleQuantity: 0,
      inspectedQuantity: 0,
      qualifiedQuantity: 0,
      defectiveQuantity: 0,
      result: 'pending',
      remarks: '',
    };
  }
  inspectionDialogVisible.value = true;
};

const editInspection = (row: any) => {
  openInspectionDialog(row);
};

const saveInspection = async () => {
  try {
    if (editingInspection.value) {
      await qualityApi.updateInspection(editingInspection.value.id, inspectionForm.value);
      ElMessage.success('更新成功');
    } else {
      await qualityApi.createInspection(inspectionForm.value);
      ElMessage.success('创建成功');
    }
    inspectionDialogVisible.value = false;
    loadInspections();
    loadStats();
  } catch (error) {
    console.error('保存质检失败:', error);
  }
};

const deleteInspection = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该质检记录吗？', '提示', {
      type: 'warning',
    });
    await qualityApi.deleteInspection(row.id);
    ElMessage.success('删除成功');
    loadInspections();
    loadStats();
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除质检失败:', error);
    }
  }
};

const viewDetail = (row: any) => {
  currentInspection.value = row;
  detailVisible.value = true;
};

const getTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    incoming: '来料检验',
    first: '首件检验',
    patrol: '巡检',
    final: '成品检验',
    outgoing: '出库检验',
  };
  return typeMap[type] || type;
};

const getResultType = (result: string) => {
  const typeMap: Record<string, string> = {
    qualified: 'success',
    unqualified: 'danger',
    pending: 'warning',
    rework: 'warning',
    scrap: 'danger',
  };
  return typeMap[result] || 'info';
};

const getResultText = (result: string) => {
  const textMap: Record<string, string> = {
    qualified: '合格',
    unqualified: '不合格',
    pending: '待检验',
    rework: '返工',
    scrap: '报废',
  };
  return textMap[result] || result;
};

const formatDate = (date: string) => {
  return date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : '-';
};

onMounted(() => {
  loadStats();
  loadInspections();
});
</script>

<style scoped>
.stat-item {
  text-align: center;
}

.stat-label {
  color: #909399;
  font-size: 14px;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}

.stat-value.success {
  color: #67c23a;
}

.stat-value.danger {
  color: #f56c6c;
}

.stat-value.primary {
  color: #409eff;
}
</style>
