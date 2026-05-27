<template>
  <div class="page-container">
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon primary">
              <el-icon><Tickets /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalBatches }}</div>
              <div class="stat-label">生产批次</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon success">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.completedBatches }}</div>
              <div class="stat-label">已完成</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon warning">
              <el-icon><Loading /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.inProgressBatches }}</div>
              <div class="stat-label">生产中</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon info">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.fpy }}%</div>
              <div class="stat-label">一次合格率</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span class="card-title">批次状态分布</span>
          </template>
          <div class="chart-placeholder">
            <el-empty description="图表区域" />
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span class="card-title">最近工序记录</span>
          </template>
          <el-table :data="recentRecords" size="small">
            <el-table-column prop="batchCode" label="批次编号" width="120" />
            <el-table-column prop="processName" label="工序名称" width="120" />
            <el-table-column prop="operator" label="操作人员" width="100" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)" size="small">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="时间" width="160">
              <template #default="{ row }">
                {{ formatDate(row.createdAt) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { batchApi, processApi, qualityApi } from '@/api';
import dayjs from 'dayjs';

const stats = ref({
  totalBatches: 0,
  completedBatches: 0,
  inProgressBatches: 0,
  fpy: 0,
});

const recentRecords = ref<any[]>([]);

const loadStats = async () => {
  try {
    const batchStats: any = await batchApi.getBatchStatistics();
    const fpy = await qualityApi.getFPY();
    
    stats.value = {
      totalBatches: Object.values(batchStats).reduce((a: number, b: number) => a + b, 0) as number,
      completedBatches: batchStats.completed || 0,
      inProgressBatches: batchStats.in_progress || 0,
      fpy: fpy as number,
    };
  } catch (error) {
    console.error('加载统计数据失败:', error);
  }
};

const loadRecentRecords = async () => {
  try {
    const result: any = await processApi.getProcessRecords({ page: 1, pageSize: 10 });
    recentRecords.value = result.data?.map((item: any) => ({
      ...item,
      batchCode: item.batch?.batchCode,
    })) || [];
  } catch (error) {
    console.error('加载最近记录失败:', error);
  }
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
  return dayjs(date).format('YYYY-MM-DD HH:mm');
};

onMounted(() => {
  loadStats();
  loadRecentRecords();
});
</script>

<style scoped>
.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  border: none;
}

.stat-content {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  font-size: 28px;
  color: #fff;
}

.stat-icon.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.success {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.stat-icon.warning {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.info {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.card-title {
  font-weight: 600;
  font-size: 16px;
}

.chart-placeholder {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
