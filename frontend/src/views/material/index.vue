<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">物料溯源</h2>
      <el-button type="primary" @click="openMaterialDialog">
        <el-icon><Plus /></el-icon>
        新增物料
      </el-button>
    </div>

    <el-card class="card-container">
      <div class="filter-bar">
        <el-input
          v-model="filters.search"
          placeholder="搜索物料编码/名称"
          clearable
          style="width: 250px"
        />
        <el-select v-model="filters.materialType" placeholder="物料类型" clearable style="width: 150px">
          <el-option label="原材料" value="raw" />
          <el-option label="半成品" value="semi" />
          <el-option label="成品" value="finished" />
          <el-option label="辅料" value="auxiliary" />
        </el-select>
        <el-select v-model="filters.status" placeholder="状态" clearable style="width: 120px">
          <el-option label="可用" value="available" />
          <el-option label="锁定" value="locked" />
          <el-option label="耗尽" value="exhausted" />
        </el-select>
        <el-button type="primary" @click="loadMaterials">
          <el-icon><Search /></el-icon>
          搜索
        </el-button>
        <el-button @click="resetFilters">重置</el-button>
      </div>

      <el-table :data="materialList" border stripe v-loading="loading">
        <el-table-column prop="materialCode" label="物料编码" width="140" fixed />
        <el-table-column prop="materialName" label="物料名称" width="150" />
        <el-table-column prop="materialType" label="类型" width="100">
          <template #default="{ row }">
            {{ getTypeText(row.materialType) }}
          </template>
        </el-table-column>
        <el-table-column prop="specification" label="规格型号" width="150" />
        <el-table-column prop="quantity" label="库存数量" width="100" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="supplier" label="供应商" width="150" />
        <el-table-column prop="batchNo" label="来料批次" width="140" />
        <el-table-column prop="productionDate" label="生产日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.productionDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewTraceability(row)">溯源</el-button>
            <el-button type="success" link size="small" @click="editMaterial(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="deleteMaterial(row)">删除</el-button>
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
        @size-change="loadMaterials"
        @current-change="loadMaterials"
      />
    </el-card>

    <el-dialog
      v-model="materialDialogVisible"
      :title="editingMaterial ? '编辑物料' : '新增物料'"
      width="600px"
    >
      <el-form :model="materialForm" label-width="100px">
        <el-form-item label="物料编码" prop="materialCode">
          <el-input v-model="materialForm.materialCode" />
        </el-form-item>
        <el-form-item label="物料名称" prop="materialName">
          <el-input v-model="materialForm.materialName" />
        </el-form-item>
        <el-form-item label="物料类型" prop="materialType">
          <el-select v-model="materialForm.materialType" style="width: 100%">
            <el-option label="原材料" value="raw" />
            <el-option label="半成品" value="semi" />
            <el-option label="成品" value="finished" />
            <el-option label="辅料" value="auxiliary" />
          </el-select>
        </el-form-item>
        <el-form-item label="规格型号" prop="specification">
          <el-input v-model="materialForm.specification" />
        </el-form-item>
        <el-form-item label="库存数量" prop="quantity">
          <el-input-number v-model="materialForm.quantity" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="单位" prop="unit">
          <el-input v-model="materialForm.unit" placeholder="如：件、个、kg" />
        </el-form-item>
        <el-form-item label="供应商" prop="supplier">
          <el-input v-model="materialForm.supplier" />
        </el-form-item>
        <el-form-item label="来料批次" prop="batchNo">
          <el-input v-model="materialForm.batchNo" />
        </el-form-item>
        <el-form-item label="生产日期" prop="productionDate">
          <el-date-picker
            v-model="materialForm.productionDate"
            type="date"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="materialDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveMaterial">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="traceabilityVisible" title="物料追溯" width="900px">
      <div v-if="traceabilityData">
        <el-descriptions :column="3" border style="margin-bottom: 20px">
          <el-descriptions-item label="物料编码">{{ traceabilityData.material?.materialCode }}</el-descriptions-item>
          <el-descriptions-item label="物料名称">{{ traceabilityData.material?.materialName }}</el-descriptions-item>
          <el-descriptions-item label="规格型号">{{ traceabilityData.material?.specification }}</el-descriptions-item>
          <el-descriptions-item label="供应商">{{ traceabilityData.material?.supplier }}</el-descriptions-item>
          <el-descriptions-item label="来料批次">{{ traceabilityData.material?.batchNo }}</el-descriptions-item>
          <el-descriptions-item label="库存数量">{{ traceabilityData.material?.quantity }}</el-descriptions-item>
        </el-descriptions>

        <h4 style="margin-bottom: 15px">使用该物料的生产批次</h4>
        <el-table :data="traceabilityData.usedInBatches || []" border stripe size="small">
          <el-table-column prop="batchCode" label="批次编号" width="160" />
          <el-table-column prop="productName" label="产品名称" width="150" />
          <el-table-column prop="quantity" label="生产数量" width="100" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getBatchStatusType(row.status)" size="small">
                {{ getBatchStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="startTime" label="开始时间" width="160">
            <template #default="{ row }">
              {{ formatDate(row.startTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="processCount" label="工序数" width="80" />
          <el-table-column prop="qualityCount" label="质检数" width="80" />
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="goToBatch(row.id)">查看</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { materialApi } from '@/api';
import dayjs from 'dayjs';

const router = useRouter();
const materialList = ref<any[]>([]);
const loading = ref(false);
const materialDialogVisible = ref(false);
const traceabilityVisible = ref(false);
const editingMaterial = ref<any>(null);
const traceabilityData = ref<any>(null);

const filters = ref({
  search: '',
  materialType: '',
  status: '',
});

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0,
});

const materialForm = ref({
  materialCode: '',
  materialName: '',
  materialType: 'raw',
  specification: '',
  quantity: 0,
  unit: '',
  supplier: '',
  batchNo: '',
  productionDate: '',
});

const loadMaterials = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      materialType: filters.value.materialType || undefined,
      status: filters.value.status || undefined,
      search: filters.value.search || undefined,
    };
    const result: any = await materialApi.getMaterials(params);
    materialList.value = result.data || [];
    pagination.value.total = result.total || 0;
  } catch (error) {
    console.error('加载物料列表失败:', error);
  } finally {
    loading.value = false;
  }
};

const resetFilters = () => {
  filters.value.search = '';
  filters.value.materialType = '';
  filters.value.status = '';
  pagination.value.page = 1;
  loadMaterials();
};

const openMaterialDialog = (row?: any) => {
  if (row) {
    editingMaterial.value = row;
    materialForm.value = { ...row };
  } else {
    editingMaterial.value = null;
    materialForm.value = {
      materialCode: `MAT${dayjs().format('YYYYMMDDHHmmss')}`,
      materialName: '',
      materialType: 'raw',
      specification: '',
      quantity: 0,
      unit: '件',
      supplier: '',
      batchNo: '',
      productionDate: '',
    };
  }
  materialDialogVisible.value = true;
};

const editMaterial = (row: any) => {
  openMaterialDialog(row);
};

const saveMaterial = async () => {
  try {
    if (editingMaterial.value) {
      await materialApi.updateMaterial(editingMaterial.value.id, materialForm.value);
      ElMessage.success('更新成功');
    } else {
      await materialApi.createMaterial(materialForm.value);
      ElMessage.success('创建成功');
    }
    materialDialogVisible.value = false;
    loadMaterials();
  } catch (error) {
    console.error('保存物料失败:', error);
  }
};

const deleteMaterial = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该物料吗？', '提示', {
      type: 'warning',
    });
    await materialApi.deleteMaterial(row.id);
    ElMessage.success('删除成功');
    loadMaterials();
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除物料失败:', error);
    }
  }
};

const viewTraceability = async (row: any) => {
  try {
    const data: any = await materialApi.getMaterialTraceability(row.id);
    traceabilityData.value = data;
    traceabilityVisible.value = true;
  } catch (error) {
    console.error('加载追溯数据失败:', error);
  }
};

const goToBatch = (batchId: string) => {
  traceabilityVisible.value = false;
  router.push(`/batch/${batchId}`);
};

const getTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    raw: '原材料',
    semi: '半成品',
    finished: '成品',
    auxiliary: '辅料',
  };
  return typeMap[type] || type;
};

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    available: 'success',
    locked: 'warning',
    exhausted: 'info',
  };
  return typeMap[status] || 'info';
};

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    available: '可用',
    locked: '锁定',
    exhausted: '耗尽',
  };
  return textMap[status] || status;
};

const getBatchStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    created: 'info',
    in_progress: 'warning',
    completed: 'success',
    shipped: 'success',
  };
  return typeMap[status] || 'info';
};

const getBatchStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    created: '已创建',
    in_progress: '生产中',
    completed: '已完成',
    shipped: '已出库',
  };
  return textMap[status] || status;
};

const formatDate = (date: string) => {
  return date ? dayjs(date).format('YYYY-MM-DD') : '-';
};

loadMaterials();
</script>
