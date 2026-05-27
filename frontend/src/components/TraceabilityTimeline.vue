<template>
  <div class="traceability-timeline">
    <div class="timeline-toolbar">
      <div class="toolbar-left">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索工序名称/操作人员"
          clearable
          size="small"
          style="width: 200px"
          @input="filterNodes"
        />
        <el-select v-model="statusFilter" placeholder="状态筛选" clearable size="small" style="width: 120px; margin-left: 10px">
          <el-option label="已完成" value="completed" />
          <el-option label="进行中" value="in_progress" />
          <el-option label="待处理" value="pending" />
        </el-select>
      </div>
      <div class="toolbar-right">
        <el-button size="small" @click="expandAll">全部展开</el-button>
        <el-button size="small" @click="collapseAll">全部折叠</el-button>
        <el-button size="small" :type="showVirtualScroll ? 'primary' : 'default'" @click="toggleVirtualScroll">
          {{ showVirtualScroll ? '虚拟滚动开' : '虚拟滚动关' }}
        </el-button>
      </div>
    </div>

    <div class="timeline-stats">
      <span>共 {{ totalNodes }} 个节点，显示 {{ visibleNodes.length }} 个</span>
      <span v-if="collapsedGroups.size > 0">已折叠 {{ collapsedGroups.size }} 组</span>
    </div>

    <div v-if="showVirtualScroll" class="virtual-scroll-container" ref="scrollContainer" @scroll="handleScroll">
      <div class="virtual-scroll-spacer" :style="{ height: totalHeight + 'px' }">
        <div 
          class="virtual-scroll-content" 
          :style="{ transform: `translateY(${scrollOffset}px)` }"
        >
          <div
            v-for="(node, index) in visibleNodes"
            :key="node.id || index"
            class="timeline-node-wrapper"
            :style="{ height: itemHeight + 'px' }"
          >
            <TimelineNode
              :node="node"
              :is-collapsed="collapsedGroups.has(node.groupKey)"
              :show-detail="expandedNodes.has(node.id)"
              @toggle="toggleNode(node)"
              @toggle-group="toggleGroup(node.groupKey)"
            />
          </div>
        </div>
      </div>
    </div>

    <div v-else class="normal-scroll-container">
      <div
        v-for="(node, index) in visibleNodes"
        :key="node.id || index"
        class="timeline-node-wrapper"
      >
        <TimelineNode
          :node="node"
          :is-collapsed="collapsedGroups.has(node.groupKey)"
          :show-detail="expandedNodes.has(node.id)"
          @toggle="toggleNode(node)"
          @toggle-group="toggleGroup(node.groupKey)"
        />
      </div>
    </div>

    <div v-if="visibleNodes.length === 0" class="empty-state">
      <el-empty description="暂无数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue';
import TimelineNode from './TimelineNode.vue';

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
  nodes: ProcessNode[];
  pageSize?: number;
}>();

const emit = defineEmits<{
  (e: 'node-click', node: ProcessNode): void;
}>();

const searchKeyword = ref('');
const statusFilter = ref('');
const showVirtualScroll = ref(true);
const expandedNodes = ref<Set<string>>(new Set());
const collapsedGroups = ref<Set<string>>(new Set());
const scrollContainer = ref<HTMLElement | null>(null);
const scrollTop = ref(0);
const itemHeight = ref(120);
const visibleCount = ref(10);

const groupedNodes = computed(() => {
  const groups: ProcessNode[] = [];
  const dateMap = new Map<string, ProcessNode[]>();

  props.nodes.forEach(node => {
    const date = node.startTime ? node.startTime.split('T')[0] : '未知日期';
    if (!dateMap.has(date)) {
      dateMap.set(date, []);
    }
    dateMap.get(date)!.push(node);
  });

  dateMap.forEach((nodes, date) => {
    groups.push({
      id: `group-${date}`,
      processName: '',
      operator: '',
      startTime: date,
      status: 'group',
      groupKey: date,
      groupTitle: date,
      isGroupHeader: true,
      groupCount: nodes.length,
    });
    nodes.forEach(node => {
      groups.push({
        ...node,
        groupKey: date,
      });
    });
  });

  return groups;
});

const filteredNodes = computed(() => {
  let result = [...groupedNodes.value];

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase();
    result = result.filter(node => 
      node.isGroupHeader ||
      node.processName.toLowerCase().includes(keyword) ||
      node.operator.toLowerCase().includes(keyword) ||
      node.equipmentName?.toLowerCase().includes(keyword)
    );
  }

  if (statusFilter.value) {
    result = result.filter(node => 
      node.isGroupHeader || node.status === statusFilter.value
    );
  }

  return result;
});

const visibleNodes = computed(() => {
  if (!showVirtualScroll.value) {
    return filteredNodes.value.filter(node => {
      if (node.isGroupHeader) return true;
      return !collapsedGroups.value.has(node.groupKey!);
    });
  }

  const start = Math.floor(scrollTop.value / itemHeight.value);
  const end = start + visibleCount.value + 5;
  
  return filteredNodes.value
    .filter((node, index) => {
      if (node.isGroupHeader) return true;
      return !collapsedGroups.value.has(node.groupKey!);
    })
    .slice(start, end);
});

const totalNodes = computed(() => props.nodes.length);

const totalHeight = computed(() => {
  const visibleCount = filteredNodes.value.filter(node => {
    if (node.isGroupHeader) return true;
    return !collapsedGroups.value.has(node.groupKey!);
  }).length;
  return visibleCount * itemHeight.value;
});

const scrollOffset = computed(() => {
  return Math.floor(scrollTop.value / itemHeight.value) * itemHeight.value;
});

const handleScroll = (e: Event) => {
  const target = e.target as HTMLElement;
  scrollTop.value = target.scrollTop;
};

const toggleNode = (node: ProcessNode) => {
  if (expandedNodes.value.has(node.id)) {
    expandedNodes.value.delete(node.id);
  } else {
    expandedNodes.value.add(node.id);
  }
};

const toggleGroup = (groupKey: string) => {
  if (collapsedGroups.value.has(groupKey)) {
    collapsedGroups.value.delete(groupKey);
  } else {
    collapsedGroups.value.add(groupKey);
  }
};

const expandAll = () => {
  collapsedGroups.value.clear();
  filteredNodes.value.forEach(node => {
    if (!node.isGroupHeader) {
      expandedNodes.value.add(node.id);
    }
  });
};

const collapseAll = () => {
  filteredNodes.value.forEach(node => {
    if (node.isGroupHeader) {
      collapsedGroups.value.add(node.groupKey!);
    }
  });
  expandedNodes.value.clear();
};

const toggleVirtualScroll = () => {
  showVirtualScroll.value = !showVirtualScroll.value;
};

const filterNodes = () => {
  collapsedGroups.value.clear();
};

const updateVisibleCount = () => {
  if (scrollContainer.value) {
    const containerHeight = scrollContainer.value.clientHeight;
    visibleCount.value = Math.ceil(containerHeight / itemHeight.value) + 5;
  }
};

onMounted(() => {
  nextTick(() => {
    updateVisibleCount();
    window.addEventListener('resize', updateVisibleCount);
  });
});
</script>

<style scoped>
.traceability-timeline {
  width: 100%;
}

.timeline-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
}

.timeline-stats {
  display: flex;
  gap: 20px;
  margin-bottom: 12px;
  color: #909399;
  font-size: 13px;
}

.virtual-scroll-container {
  height: 600px;
  overflow-y: auto;
  position: relative;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.virtual-scroll-spacer {
  position: relative;
  width: 100%;
}

.virtual-scroll-content {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
}

.normal-scroll-container {
  max-height: 600px;
  overflow-y: auto;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 8px;
}

.timeline-node-wrapper {
  padding: 8px;
  box-sizing: border-box;
}

.empty-state {
  padding: 40px;
  text-align: center;
}
</style>
