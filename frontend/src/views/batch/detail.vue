<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <el-button @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
        <span class="page-title" style="margin-left: 10px">批次详情 - {{ batchInfo?.batchCode }}</span>
      </div>
      <el-button type="primary" @click="exportReport">
        <el-icon><Download /></el-icon>
        导出追溯报告
      </el-button>
    </div>

    <el-row :gutter="20">
      <el-col :span="24">
        <el-card class="card-container">
          <template #header>
            <span style="font-weight: 600">基本信息</span>
          </template>
          <el-descriptions :column="4" border>
            <el-descriptions-item label="批次编号">{{ batchInfo?.batchCode }}</el-descriptions-item>
            <el-descriptions-item label="产品名称">{{ batchInfo?.productName }}</el-descriptions-item>
            <el-descriptions-item label="生产数量">{{ batchInfo?.quantity }} {{ batchInfo?.unit }}</el-descriptions-item>
            <el-descriptions-item label="批次状态">
              <el-tag :type="getStatusType(batchInfo?.status)">
                {{ getStatusText(batchInfo?.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="原材料">{{ batchInfo?.material?.materialName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="供应商">{{ batchInfo?.material?.supplier || '-' }}</el-descriptions-item>
            <el-descriptions-item label="开始时间">{{ formatDate(batchInfo?.startTime) }}</el-descriptions-item>
            <el-descriptions-item label="完成时间">{{ formatDate(batchInfo?.endTime) }}</el-descriptions-item>
            <el-descriptions-item label="负责人">{{ batchInfo?.operator || '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card class="card-container">
          <template #header>
            <span style="font-weight: 600">工序流程</span>
          </template>
          <TraceabilityTimeline :nodes="processFlow" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card class="card-container">
          <template #header>
            <span style="font-weight: 600">质检记录</span>
          </template>
          <el-table :data="qualityRecords" border stripe>
            <el-table-column prop="inspectionType" label="质检类型" width="120" />
            <el-table-column prop="processName" label="所属工序" width="120" />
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
            <el-table-column label="操作" width="100">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="viewInspectionDetail(row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="inspectionDetailVisible" title="质检详情" width="700px">
      <div v-if="currentInspection" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="质检类型">{{ currentInspection.inspectionType }}</el-descriptions-item>
          <el-descriptions-item label="检验结果">
            <el-tag :type="getResultType(currentInspection.result)">
              {{ getResultText(currentInspection.result) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="检验员">{{ currentInspection.inspector }}</el-descriptions-item>
          <el-descriptions-item label="检验时间">{{ formatDate(currentInspection.inspectionTime) }}</el-descriptions-item>
          <el-descriptions-item label="抽检数量">{{ currentInspection.sampleQuantity }}</el-descriptions-item>
          <el-descriptions-item label="检验数量">{{ currentInspection.inspectedQuantity }}</el-descriptions-item>
          <el-descriptions-item label="合格数量">{{ currentInspection.qualifiedQuantity }}</el-descriptions-item>
          <el-descriptions-item label="不良数量">{{ currentInspection.defectiveQuantity }}</el-descriptions-item>
        </el-descriptions>
        <div style="margin-top: 20px" v-if="currentInspection.inspectionItems?.length">
          <h4>检验项目</h4>
          <el-table :data="currentInspection.inspectionItems" size="small" border>
            <el-table-column prop="name" label="项目名称" />
            <el-table-column prop="standard" label="标准值" />
            <el-table-column prop="actual" label="实际值" />
            <el-table-column prop="result" label="结果">
              <template #default="{ row }">
                <el-tag :type="row.result === 'pass' ? 'success' : 'danger'" size="small">
                  {{ row.result === 'pass' ? '合格' : '不合格' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div style="margin-top: 20px" v-if="currentInspection.defects?.length">
          <h4>不良记录</h4>
          <el-table :data="currentInspection.defects" size="small" border>
            <el-table-column prop="type" label="不良类型" />
            <el-table-column prop="description" label="描述" />
            <el-table-column prop="quantity" label="数量" />
          </el-table>
        </div>
        <div style="margin-top: 20px" v-if="currentInspection.remarks">
          <h4>备注</h4>
          <p>{{ currentInspection.remarks }}</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { batchApi, reportApi, qualityApi } from '@/api';
import dayjs from 'dayjs';
import TraceabilityTimeline from '@/components/TraceabilityTimeline.vue';

const route = useRoute();
const router = useRouter();
const batchId = route.params.id as string;

const batchInfo = ref<any>(null);
const processFlow = ref<any[]>([]);
const qualityRecords = ref<any[]>([]);
const inspectionDetailVisible = ref(false);
const currentInspection = ref<any>(null);

const loadBatchDetail = async () => {
  try {
    const traceability: any = await batchApi.getBatchTraceability(batchId);
    batchInfo.value = traceability.batch;
    batchInfo.value.material = traceability.material;
    processFlow.value = traceability.processFlow;

    const inspections: any = await qualityApi.getBatchInspections(batchId);
    qualityRecords.value = inspections || [];
  } catch (error) {
    console.error('加载批次详情失败:', error);
  }
};

const goBack = () => {
  router.push('/batch');
};

const exportReport = () => {
  reportApi.generateBatchReport(batchId);
};

const viewInspectionDetail = (row: any) => {
  currentInspection.value = row;
  inspectionDetailVisible.value = true;
};

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    created: 'info',
    in_progress: 'warning',
    quality_check: 'primary',
    completed: 'success',
    shipped: 'success',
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
  };
  return textMap[status] || status;
};

const getResultType = (result: string) => {
  const typeMap: Record<string, string> = {
    qualified: 'success',
    unqualified: 'danger',
    pending: 'warning',
    rework: 'warning',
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
  loadBatchDetail();
});
</script>

<style scoped>
</style>
