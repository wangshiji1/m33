<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">报表生成</h2>
    </div>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="card-container">
          <template #header>
            <span style="font-weight: 600; font-size: 16px">生产报表</span>
          </template>
          <el-form label-width="100px">
            <el-form-item label="开始日期">
              <el-date-picker
                v-model="productionReport.startDate"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
                placeholder="选择开始日期"
              />
            </el-form-item>
            <el-form-item label="结束日期">
              <el-date-picker
                v-model="productionReport.endDate"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
                placeholder="选择结束日期"
              />
            </el-form-item>
            <el-form-item label="报表格式">
              <el-radio-group v-model="productionReport.format">
                <el-radio value="excel">Excel</el-radio>
                <el-radio value="pdf" disabled>PDF</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="generateProductionReport">
                <el-icon><Download /></el-icon>
                生成并下载报表
              </el-button>
            </el-form-item>
          </el-form>

          <el-alert
            title="报表内容说明"
            type="info"
            :closable="false"
            style="margin-top: 20px"
          >
            <ul style="margin: 10px 0; padding-left: 20px">
              <li>报表概览：批次数量、工序记录数、质检次数、合格率等</li>
              <li>批次明细：所有生产批次的详细信息</li>
              <li>工序明细：每道工序的执行记录</li>
              <li>质检明细：所有质检结果记录</li>
            </ul>
          </el-alert>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="card-container">
          <template #header>
            <span style="font-weight: 600; font-size: 16px">批次追溯报告</span>
          </template>
          <el-form label-width="100px">
            <el-form-item label="批次编号">
              <el-input
                v-model="batchReport.batchCode"
                placeholder="输入批次编号"
                clearable
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="searchBatch">
                <el-icon><Search /></el-icon>
                查询批次
              </el-button>
            </el-form-item>
          </el-form>

          <div v-if="batchInfo" class="batch-result">
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item label="批次编号">{{ batchInfo.batchCode }}</el-descriptions-item>
              <el-descriptions-item label="产品名称">{{ batchInfo.productName }}</el-descriptions-item>
              <el-descriptions-item label="生产数量">{{ batchInfo.quantity }} {{ batchInfo.unit }}</el-descriptions-item>
              <el-descriptions-item label="批次状态">
                <el-tag :type="getBatchStatusType(batchInfo.status)">
                  {{ getBatchStatusText(batchInfo.status) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="开始时间">{{ formatDate(batchInfo.startTime) }}</el-descriptions-item>
            </el-descriptions>
            <el-button
              type="success"
              style="width: 100%; margin-top: 15px"
              @click="generateBatchReport"
            >
              <el-icon><Download /></el-icon>
              下载该批次追溯报告
            </el-button>
          </div>

          <el-alert
            title="报告内容说明"
            type="success"
            :closable="false"
            style="margin-top: 20px"
          >
            <ul style="margin: 10px 0; padding-left: 20px">
              <li>批次基本信息</li>
              <li>原材料信息及供应商</li>
              <li>工序流程明细（设备、操作人员、时间、参数）</li>
              <li>质检记录及检验项目</li>
              <li>完整的追溯链路</li>
            </ul>
          </el-alert>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card class="card-container">
          <template #header>
            <span style="font-weight: 600; font-size: 16px">快捷操作</span>
          </template>
          <el-row :gutter="20">
            <el-col :span="6">
              <el-card class="shortcut-card" hoverable @click="setTodayReport">
                <el-icon class="shortcut-icon"><Sunny /></el-icon>
                <div class="shortcut-title">今日报表</div>
                <div class="shortcut-desc">生成今日生产数据</div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card class="shortcut-card" hoverable @click="setWeekReport">
                <el-icon class="shortcut-icon"><Calendar /></el-icon>
                <div class="shortcut-title">本周报表</div>
                <div class="shortcut-desc">生成本周生产数据</div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card class="shortcut-card" hoverable @click="setMonthReport">
                <el-icon class="shortcut-icon"><Date /></el-icon>
                <div class="shortcut-title">本月报表</div>
                <div class="shortcut-desc">生成本月生产数据</div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card class="shortcut-card" hoverable @click="goToBatch">
                <el-icon class="shortcut-icon"><Tickets /></el-icon>
                <div class="shortcut-title">批次管理</div>
                <div class="shortcut-desc">查看所有批次列表</div>
              </el-card>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { reportApi, batchApi } from '@/api';
import dayjs from 'dayjs';

const router = useRouter();

const productionReport = ref({
  startDate: '',
  endDate: '',
  format: 'excel' as 'excel' | 'pdf',
});

const batchReport = ref({
  batchCode: '',
});

const batchInfo = ref<any>(null);

const generateProductionReport = () => {
  if (!productionReport.value.startDate || !productionReport.value.endDate) {
    ElMessage.warning('请选择开始日期和结束日期');
    return;
  }

  reportApi.generateProductionReport({
    startDate: productionReport.value.startDate,
    endDate: productionReport.value.endDate,
    format: productionReport.value.format,
  });
  
  ElMessage.success('报表生成中，即将开始下载...');
};

const searchBatch = async () => {
  if (!batchReport.value.batchCode) {
    ElMessage.warning('请输入批次编号');
    return;
  }

  try {
    const data: any = await batchApi.getBatchByCode(batchReport.value.batchCode);
    batchInfo.value = data;
    ElMessage.success('查询成功');
  } catch (error) {
    ElMessage.error('未找到该批次');
    batchInfo.value = null;
  }
};

const generateBatchReport = () => {
  if (!batchInfo.value) {
    ElMessage.warning('请先查询批次');
    return;
  }

  reportApi.generateBatchReport(batchInfo.value.id);
  ElMessage.success('批次追溯报告生成中，即将开始下载...');
};

const setTodayReport = () => {
  const today = dayjs().format('YYYY-MM-DD');
  productionReport.value.startDate = today;
  productionReport.value.endDate = today;
};

const setWeekReport = () => {
  const weekStart = dayjs().startOf('week').format('YYYY-MM-DD');
  const weekEnd = dayjs().endOf('week').format('YYYY-MM-DD');
  productionReport.value.startDate = weekStart;
  productionReport.value.endDate = weekEnd;
};

const setMonthReport = () => {
  const monthStart = dayjs().startOf('month').format('YYYY-MM-DD');
  const monthEnd = dayjs().endOf('month').format('YYYY-MM-DD');
  productionReport.value.startDate = monthStart;
  productionReport.value.endDate = monthEnd;
};

const goToBatch = () => {
  router.push('/batch');
};

const getBatchStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    created: 'info',
    in_progress: 'warning',
    quality_check: 'primary',
    completed: 'success',
    shipped: 'success',
  };
  return typeMap[status] || 'info';
};

const getBatchStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    created: '已创建',
    in_progress: '生产中',
    quality_check: '质检中',
    completed: '已完成',
    shipped: '已出库',
  };
  return textMap[status] || status;
};

const formatDate = (date: string) => {
  return date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-';
};
</script>

<style scoped>
.batch-result {
  margin-top: 20px;
}

.shortcut-card {
  cursor: pointer;
  text-align: center;
  transition: all 0.3s;
}

.shortcut-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.shortcut-icon {
  font-size: 40px;
  color: #409eff;
  margin-bottom: 10px;
}

.shortcut-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 5px;
}

.shortcut-desc {
  font-size: 12px;
  color: #909399;
}
</style>
