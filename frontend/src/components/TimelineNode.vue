<template>
  <div 
    v-if="node.isGroupHeader"
    class="timeline-group-header"
    @click="$emit('toggle-group')"
  >
    <el-icon class="collapse-icon">
      <CaretRight v-if="isCollapsed" />
      <CaretBottom v-else />
    </el-icon>
    <span class="group-date">{{ node.groupTitle }}</span>
    <el-tag size="small" type="info">{{ node.groupCount }} 个工序</el-tag>
  </div>

  <div v-else class="timeline-node" :class="{ 'expanded': showDetail }">
    <div class="node-header" @click="$emit('toggle')">
      <div class="node-status" :class="statusClass">
        <el-icon v-if="node.status === 'completed'"><CircleCheck /></el-icon>
        <el-icon v-else-if="node.status === 'in_progress'"><Loading /></el-icon>
        <el-icon v-else><Clock /></el-icon>
      </div>
      <div class="node-main">
        <div class="node-title">
          <span class="process-name">{{ node.processName }}</span>
          <el-tag :type="statusTagType" size="small" style="margin-left: 8px">
            {{ statusText }}
          </el-tag>
        </div>
        <div class="node-meta">
          <span class="meta-item">
            <el-icon><User /></el-icon>
            {{ node.operator }}
          </span>
          <span class="meta-item" v-if="node.equipmentName">
            <el-icon><Setting /></el-icon>
            {{ node.equipmentName }}
          </span>
          <span class="meta-item">
            <el-icon><Timer /></el-icon>
            {{ formatTime(node.startTime) }}
          </span>
        </div>
      </div>
      <div class="node-stats" v-if="node.outputQuantity !== undefined">
        <span class="stat-item">
          <span class="stat-label">投入</span>
          <span class="stat-value">{{ node.inputQuantity || 0 }}</span>
        </span>
        <span class="stat-item">
          <span class="stat-label">产出</span>
          <span class="stat-value success">{{ node.outputQuantity || 0 }}</span>
        </span>
        <span class="stat-item" v-if="node.defectiveQuantity">
          <span class="stat-label">不良</span>
          <span class="stat-value danger">{{ node.defectiveQuantity }}</span>
        </span>
      </div>
      <el-icon class="expand-icon">
        <CaretRight v-if="!showDetail" />
        <CaretBottom v-else />
      </el-icon>
    </div>

    <div v-show="showDetail" class="node-detail">
      <el-descriptions :column="2" size="small" border>
        <el-descriptions-item label="设备编码">
          {{ node.equipmentCode || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="结束时间">
          {{ formatTime(node.endTime) || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="持续时长" v-if="node.endTime">
          {{ calculateDuration(node.startTime, node.endTime) }}
        </el-descriptions-item>
        <el-descriptions-item label="不良率" v-if="node.outputQuantity">
          {{ calculateDefectRate(node.outputQuantity, node.defectiveQuantity) }}%
        </el-descriptions-item>
      </el-descriptions>

      <div v-if="node.parameters && Object.keys(node.parameters).length > 0" class="parameters-section">
        <h4 class="section-title">工艺参数</h4>
        <div class="parameters-grid">
          <div 
            v-for="(value, key) in node.parameters" 
            :key="key" 
            class="parameter-item"
          >
            <span class="param-key">{{ key }}</span>
            <span class="param-value">{{ value }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { 
  CaretRight, CaretBottom, CircleCheck, Loading, Clock, 
  User, Setting, Timer 
} from '@element-plus/icons-vue';
import dayjs from 'dayjs';

interface ProcessNode {
  id: string;
  processName: string;
  equipmentCode?: string;
  equipmentName?: string;
  operator: string;
  startTime: string;
  endTime?: string;
  inputQuantity?: number;
  outputQuantity?: number;
  defectiveQuantity?: number;
  status: string;
  parameters?: Record<string, any>;
  groupKey?: string;
  groupTitle?: string;
  isGroupHeader?: boolean;
  groupCount?: number;
}

const props = defineProps<{
  node: ProcessNode;
  isCollapsed: boolean;
  showDetail: boolean;
}>();

defineEmits<{
  (e: 'toggle'): void;
  (e: 'toggle-group'): void;
}>();

const statusClass = computed(() => {
  const map: Record<string, string> = {
    completed: 'status-completed',
    in_progress: 'status-in-progress',
    pending: 'status-pending',
  };
  return map[props.node.status] || 'status-pending';
});

const statusTagType = computed(() => {
  const map: Record<string, string> = {
    completed: 'success',
    in_progress: 'warning',
    pending: 'info',
  };
  return map[props.node.status] || 'info';
});

const statusText = computed(() => {
  const map: Record<string, string> = {
    completed: '已完成',
    in_progress: '进行中',
    pending: '待处理',
  };
  return map[props.node.status] || props.node.status;
});

const formatTime = (time: string | undefined) => {
  if (!time) return '';
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss');
};

const calculateDuration = (start: string, end: string) => {
  const duration = dayjs(end).diff(dayjs(start), 'minute');
  if (duration < 60) return `${duration} 分钟`;
  const hours = Math.floor(duration / 60);
  const minutes = duration % 60;
  return `${hours} 小时 ${minutes} 分钟`;
};

const calculateDefectRate = (output: number, defective?: number) => {
  if (!output || !defective) return '0.00';
  return ((defective / output) * 100).toFixed(2);
};
</script>

<style scoped>
.timeline-group-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: linear-gradient(90deg, #f0f2f5 0%, #ffffff 100%);
  border-radius: 6px;
  cursor: pointer;
  margin-bottom: 8px;
  border-left: 4px solid #409eff;
  transition: all 0.2s ease;
}

.timeline-group-header:hover {
  background: linear-gradient(90deg, #e6f7ff 0%, #ffffff 100%);
}

.collapse-icon {
  color: #909399;
  font-size: 16px;
  transition: transform 0.2s ease;
}

.group-date {
  font-weight: 600;
  color: #303133;
  font-size: 14px;
}

.timeline-node {
  background: #ffffff;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  margin-bottom: 8px;
  transition: all 0.2s ease;
  overflow: hidden;
}

.timeline-node:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-color: #dcdfe6;
}

.timeline-node.expanded {
  border-color: #409eff;
}

.node-header {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  cursor: pointer;
  gap: 12px;
}

.node-status {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 16px;
}

.status-completed {
  background: #f0f9eb;
  color: #67c23a;
}

.status-in-progress {
  background: #fdf6ec;
  color: #e6a23c;
}

.status-pending {
  background: #f4f4f5;
  color: #909399;
}

.node-main {
  flex: 1;
  min-width: 0;
}

.node-title {
  display: flex;
  align-items: center;
  margin-bottom: 4px;
}

.process-name {
  font-weight: 600;
  color: #303133;
  font-size: 14px;
}

.node-meta {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #909399;
  font-size: 12px;
}

.meta-item .el-icon {
  font-size: 12px;
}

.node-stats {
  display: flex;
  gap: 16px;
  align-items: center;
}

.stat-item {
  text-align: center;
}

.stat-label {
  display: block;
  font-size: 11px;
  color: #909399;
}

.stat-value {
  font-weight: 600;
  font-size: 14px;
  color: #303133;
}

.stat-value.success {
  color: #67c23a;
}

.stat-value.danger {
  color: #f56c6c;
}

.expand-icon {
  color: #c0c4cc;
  font-size: 16px;
  flex-shrink: 0;
}

.node-detail {
  padding: 0 16px 16px;
  border-top: 1px solid #f0f2f5;
  background: #fafafa;
}

.section-title {
  margin: 16px 0 8px;
  font-size: 13px;
  font-weight: 600;
  color: #606266;
}

.parameters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 8px;
}

.parameter-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  background: #ffffff;
  border-radius: 4px;
  border: 1px solid #ebeef5;
}

.param-key {
  color: #909399;
  font-size: 12px;
}

.param-value {
  color: #303133;
  font-size: 12px;
  font-weight: 500;
}
</style>
