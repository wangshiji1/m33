# MES 管控平台

基于 NestJS + PostgreSQL + Vue3 的制造执行系统管控平台，支持全链路批次追溯。

## 项目结构

```
m33/
├── backend/                 # NestJS 后端
│   ├── src/
│   │   ├── entities/        # 数据库实体
│   │   ├── process/         # 工序采集模块
│   │   ├── batch/           # 批次管理模块
│   │   ├── material/        # 物料追溯模块
│   │   ├── quality/         # 质检校验模块
│   │   ├── report/          # 报表生成模块
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── package.json
│   └── .env
└── frontend/                # Vue3 前端
    ├── src/
    │   ├── views/           # 页面组件
    │   ├── layout/          # 布局组件
    │   ├── api/             # API 接口
    │   ├── utils/           # 工具函数
    │   ├── router/          # 路由配置
    │   └── main.ts
    └── package.json
```

## 功能模块

### 后端模块

1. **工序采集模块** (`/backend/src/process/`)
   - 工序定义管理
   - 工序记录采集
   - 设备、操作人员数据绑定

2. **批次管理模块** (`/backend/src/batch/`)
   - 批次创建与状态管理
   - 批次流转跟踪
   - 批次全链路追溯

3. **物料追溯模块** (`/backend/src/material/`)
   - 物料入库管理
   - 物料库存管理
   - 物料使用追溯

4. **质检校验模块** (`/backend/src/quality/`)
   - 质检记录管理
   - 检验项目配置
   - 不良品记录

5. **报表生成模块** (`/backend/src/report/`)
   - 生产报表导出（Excel）
   - 批次追溯报告导出
   - 支持自定义时间范围

### 前端页面

1. **首页概览** (`Dashboard.vue`)
   - 生产数据统计
   - 批次状态分布
   - 最近工序记录

2. **工序台账** (`/views/process/`)
   - 工序定义管理
   - 工序记录查询
   - 工艺参数查看

3. **批次流转** (`/views/batch/`)
   - 批次列表管理
   - 批次详情查看
   - 工序流程可视化
   - 批次追溯功能

4. **物料溯源** (`/views/material/`)
   - 物料列表管理
   - 物料信息维护
   - 物料使用追溯

5. **质检结果** (`/views/quality/`)
   - 质检记录查询
   - 质检详情查看
   - 质量统计分析

6. **报表生成** (`/views/report/`)
   - 生产报表生成
   - 批次追溯报告
   - 快捷报表（今日/本周/本月）

## 数据库实体

- **MaterialEntity** - 物料表
- **BatchEntity** - 批次表
- **ProcessEntity** - 工序定义表
- **ProcessRecordEntity** - 工序记录表
- **QualityInspectionEntity** - 质检记录表

## 快速开始

### 前置要求

- Node.js >= 16
- PostgreSQL >= 13
- npm 或 yarn

### 后端启动

1. 安装依赖
```bash
cd backend
npm install
```

2. 配置数据库连接
编辑 `.env` 文件：
```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=mes_platform
PORT=3000
```

3. 创建数据库
```sql
CREATE DATABASE mes_platform;
```

4. 启动服务
```bash
npm run start:dev
```

后端服务运行在 `http://localhost:3000`

### 前端启动

1. 安装依赖
```bash
cd frontend
npm install
```

2. 启动开发服务器
```bash
npm run dev
```

前端服务运行在 `http://localhost:5173`

## API 接口

### 工序接口
- `GET /api/processes` - 获取工序列表
- `POST /api/processes` - 创建工序
- `GET /api/processes/records/list` - 获取工序记录
- `POST /api/processes/records` - 创工工序记录

### 批次接口
- `GET /api/batches` - 获取批次列表
- `POST /api/batches` - 创建批次
- `GET /api/batches/:id/traceability` - 获取批次追溯信息

### 物料接口
- `GET /api/materials` - 获取物料列表
- `POST /api/materials` - 创建物料
- `GET /api/materials/:id/traceability` - 获取物料追溯信息

### 质检接口
- `GET /api/quality/inspections` - 获取质检记录
- `POST /api/quality/inspections` - 创建质检记录

### 报表接口
- `GET /api/reports/production` - 导出生产报表
- `GET /api/reports/batch/:batchId` - 导出批次追溯报告

## 追溯链路

```
原材料入库 → 批次创建 → 工序1 → 工序2 → ... → 质检 → 成品出库
    ↓          ↓          ↓        ↓          ↓
  供应商     操作人员    设备      设备      检验员
  批次号     时间       参数      参数      检验项目
```

## 技术栈

### 后端
- NestJS 10.x
- TypeORM 0.3.x
- PostgreSQL
- ExcelJS (报表导出)

### 前端
- Vue 3.x
- Vue Router 4.x
- Element Plus
- Pinia
- Axios
- Day.js

## 许可证

MIT
