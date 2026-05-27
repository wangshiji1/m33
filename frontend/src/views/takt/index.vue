<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">生产节拍分析</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 300px"
        />
        <el-button type="primary" @click="loadAnalysis">
          <el-icon><Search /></el-icon>
          查询
        </el-button>
        <el-button @click="exportAnalysis">
          <el-icon><Download /></el-icon>
          导出
        </el-button>
      </div>
    </div>

    <el-row :gutter="20" v-if="analysisData">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon blue">
              <el-icon><Timer /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ analysisData.totalProcessRecords }}</div>
              <div class="stat-label">工序记录数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon green">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ analysisData.averageDuration || 0 }}</div>
              <div class="stat-label">平均耗时 (分钟)</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon orange">
              <el-icon><Operation /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ analysisData.processCount || 0 }}</div>
              <div class="stat-label">工序数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" v-if="analysisData.bottleneckProcess">
          <div class="stat-content">
            <div class="stat-icon red">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value bottleneck">{{ analysisData.bottleneckProcess.processName }}</div>
              <div class="stat-label">瓶颈工序 ({{ analysisData.bottleneckProcess.avgDuration }}分钟)</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card class="card-container">
          <template #header>
            <div style="display: flex; justify-content: space-between; align-items: center">
              <span style="font-weight: 600">各工序耗时分析</span>
              <el-select v-model="chartType" size="small" style="width: 120px">
                <el-option label="柱状图" value="bar" />
                <el-option label="折线图" value="line" />
              </el-select>
            </div>
          </template>
          <div class="chart-container" ref="chartContainer">
            <canvas ref="chartCanvas"></canvas>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card class="card-container">
          <template #header>
            <span style="font-weight: 600">工序详细数据</span>
          </template>
          <el-table :data="analysisData?.processAnalysis || []" border stripe v-loading="loading">
            <el-table-column prop="sequence" label="序号" width="80" />
            <el-table-column prop="processName" label="工序名称" width="150" />
            <el-table-column prop="recordCount" label="执行次数" width="100" />
            <el-table-column prop="totalDuration" label="总耗时(分钟)" width="120" />
            <el-table-column prop="avgDuration" label="平均耗时(分钟)" width="120">
              <template #default="{ row }">
                <span :class="{ 'text-red': row.avgDuration === analysisData?.bottleneckProcess?.avgDuration }">
                  {{ row.avgDuration }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="minDuration" label="最短耗时(分钟)" width="120" />
            <el-table-column prop="maxDuration" label="最长耗时(分钟)" width="120" />
            <el-table-column label="标准耗时" width="120">
              <template #default="{ row }">
                {{ row.standardTime?.standard || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="效率" width="100">
              <template #default="{ row }">
                <el-tag v-if="row.standardTime?.standard" :type="getEfficiencyType(row)">
                  {{ calculateEfficiency(row) }}%
                </el-tag>
                <span v-else>-</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from 'vue';
import { ElMessage } from 'element-plus';
import { reportApi } from '@/api';
import dayjs from 'dayjs';
import {
  Chart,
  registerables,
} from 'chart.js';

Chart.register(...registerables);

const dateRange = ref([
  dayjs().subtract(7, 'day').format('YYYY-MM-DD'),
  dayjs().format('YYYY-MM-DD'),
]);
const analysisData = ref<any>(null);
const loading = ref(false);
const chartType = ref('bar');
const chartCanvas = ref<HTMLCanvasElement | null>(null);
let chartInstance: Chart | null = null;

const loadAnalysis = async () => {
  if (!dateRange.value?.[0] || !dateRange.value?.[1]) {
    ElMessage.warning('请选择日期范围');
    return;
  }

  loading.value = true;
  try {
    analysisData.value = await reportApi.getProductionTaktAnalysis({
      startDate: dateRange.value[0],
      endDate: dateRange.value[1],
    });
    await nextTick();
    renderChart();
  } catch (error) {
    console.error('加载分析数据失败:', error);
    ElMessage.error('加载分析数据失败');
  } finally {
    loading.value = false;
  }
};

const renderChart = () => {
  if (!chartCanvas.value || !analysisData.value?.processAnalysis) return;

  if (chartInstance) {
    chartInstance.destroy();
  }

  const ctx = chartCanvas.value.getContext('2d');
  if (!ctx) return;

  const labels = analysisData.value.processAnalysis.map((item: any) => item.processName);
  const avgData = analysisData.value.processAnalysis.map((item: any) => item.avgDuration);
  const maxData = analysisData.value.processAnalysis.map((item: any) => item.maxDuration);
  const minData = analysisData.value.processAnalysis.map((item: any) => item.minDuration);

  chartInstance = new Chart(ctx, {
    type: chartType.value as any,
    data: {
      labels,
      datasets: [
        {
          label: '平均耗时',
          data: avgData,
          backgroundColor: 'rgba(64, 158, 255, 0.7)',
          borderColor: 'rgb(64, 158, 255)',
          borderWidth: 2,
        },
        {
          label: '最长耗时',
          data: maxData,
          backgroundColor: 'rgba(245, 108, 108, 0.7)',
          borderColor: 'rgb(245, 108, 108)',
          borderWidth: 2,
        },
        {
          label: '最短耗时',
          data: minData,
          backgroundColor: 'rgba(103, 194, 58, 0.7)',
          borderColor: 'rgb(103, 194, 58)',
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
        },
        title: {
          display: true,
          text: '工序耗时对比 (单位: 分钟)',
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: '耗时 (分钟)',
          },
        },
      },
    },
  });
};

const getEfficiencyType = (row: any) => {
  if (!row.standardTime?.standard) return 'info';
  const efficiency = calculateEfficiency(row);
  if (efficiency >= 100) return 'success';
  if (efficiency >= 80) return 'warning';
  return 'danger';
};

const calculateEfficiency = (row: any) => {
  if (!row.standardTime?.standard || !row.avgDuration) return 0;
  return Math.round((row.standardTime.standard / row.avgDuration) * 100);
};

const exportAnalysis = () => {
  if (!analysisData.value) {
    ElMessage.warning('暂无数据可导出');
    return;
  }
  ElMessage.success('导出功能开发中');
};

watch(chartType, () => {
  if (analysisData.value) {
    nextTick(() => renderChart());
  }
});

onMounted(() => {
  loadAnalysis();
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
  align-items: center;
}

.stat-card {
  border-radius: 8px;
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

.stat-icon.red {
  background: linear-gradient(135deg, #eb3349 0%, #f45c43 100%);
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-value.bottleneck {
  font-size: 16px;
  color: #f56c6c;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}

.chart-container {
  height: 400px;
  width: 100%;
}

.text-red {
  color: #f56c6c;
  font-weight: 600;
}
</style>
