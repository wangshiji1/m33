"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProcessService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../entities");
let ProcessService = class ProcessService {
    constructor(processRepository, processRecordRepository, dataSource) {
        this.processRepository = processRepository;
        this.processRecordRepository = processRecordRepository;
        this.dataSource = dataSource;
    }
    async createProcess(dto) {
        const process = this.processRepository.create({
            ...dto,
            status: 'active',
        });
        return this.processRepository.save(process);
    }
    async getAllProcesses() {
        return this.processRepository.find({
            order: { sequence: 'ASC', createdAt: 'DESC' },
        });
    }
    async getProcessById(id) {
        const process = await this.processRepository.findOne({ where: { id } });
        if (!process) {
            throw new common_1.NotFoundException('工序不存在');
        }
        return process;
    }
    async updateProcess(id, dto) {
        await this.processRepository.update(id, dto);
        return this.getProcessById(id);
    }
    async deleteProcess(id) {
        const result = await this.processRepository.delete(id);
        if (result.affected === 0) {
            throw new common_1.NotFoundException('工序不存在');
        }
    }
    async createProcessRecord(dto) {
        const process = await this.getProcessById(dto.processId);
        const record = this.processRecordRepository.create({
            ...dto,
            processName: process.processName,
            startTime: new Date(dto.startTime),
            endTime: dto.endTime ? new Date(dto.endTime) : null,
            status: dto.status || 'in_progress',
        });
        return this.processRecordRepository.save(record);
    }
    async getProcessRecords(page = 1, pageSize = 20, batchId, processId) {
        const query = this.processRecordRepository.createQueryBuilder('record')
            .leftJoinAndSelect('record.batch', 'batch')
            .leftJoinAndSelect('record.process', 'process')
            .orderBy('record.createdAt', 'DESC');
        if (batchId) {
            query.andWhere('record.batchId = :batchId', { batchId });
        }
        if (processId) {
            query.andWhere('record.processId = :processId', { processId });
        }
        const [data, total] = await query
            .skip((page - 1) * pageSize)
            .take(pageSize)
            .getManyAndCount();
        return { data, total };
    }
    async getProcessRecordById(id) {
        const record = await this.processRecordRepository.findOne({
            where: { id },
            relations: ['batch', 'process'],
        });
        if (!record) {
            throw new common_1.NotFoundException('工序记录不存在');
        }
        return record;
    }
    async updateProcessRecord(id, dto) {
        const updateData = { ...dto };
        if (dto.startTime)
            updateData.startTime = new Date(dto.startTime);
        if (dto.endTime)
            updateData.endTime = new Date(dto.endTime);
        await this.processRecordRepository.update(id, updateData);
        return this.getProcessRecordById(id);
    }
    async syncOfflineRecords(dto) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        const result = {
            successCount: 0,
            conflictCount: 0,
            errorCount: 0,
            conflicts: [],
            errors: [],
        };
        try {
            const sortedRecords = [...dto.records].sort((a, b) => new Date(a.clientTimestamp).getTime() - new Date(b.clientTimestamp).getTime());
            for (const record of sortedRecords) {
                try {
                    const existingRecord = await queryRunner.manager.findOne(entities_1.ProcessRecordEntity, {
                        where: { id: record.id },
                    });
                    if (!existingRecord) {
                        const newRecord = queryRunner.manager.create(entities_1.ProcessRecordEntity, {
                            ...record,
                            startTime: new Date(record.startTime),
                            endTime: record.endTime ? new Date(record.endTime) : null,
                            clientTimestamp: new Date(record.clientTimestamp),
                            isFromOffline: true,
                            version: record.version,
                        });
                        await queryRunner.manager.save(newRecord);
                        result.successCount++;
                    }
                    else {
                        if (record.version > existingRecord.version) {
                            const updateData = {
                                ...record,
                                startTime: new Date(record.startTime),
                                endTime: record.endTime ? new Date(record.endTime) : null,
                                clientTimestamp: new Date(record.clientTimestamp),
                                isFromOffline: true,
                                version: record.version,
                            };
                            delete updateData.id;
                            await queryRunner.manager.update(entities_1.ProcessRecordEntity, existingRecord.id, updateData);
                            result.successCount++;
                        }
                        else if (record.version === existingRecord.version) {
                            const clientTime = new Date(record.clientTimestamp).getTime();
                            const serverTime = existingRecord.clientTimestamp
                                ? new Date(existingRecord.clientTimestamp).getTime()
                                : new Date(existingRecord.createdAt).getTime();
                            if (clientTime > serverTime) {
                                const updateData = {
                                    ...record,
                                    startTime: new Date(record.startTime),
                                    endTime: record.endTime ? new Date(record.endTime) : null,
                                    clientTimestamp: new Date(record.clientTimestamp),
                                    isFromOffline: true,
                                    version: record.version + 1,
                                };
                                delete updateData.id;
                                await queryRunner.manager.update(entities_1.ProcessRecordEntity, existingRecord.id, updateData);
                                result.successCount++;
                            }
                            else {
                                result.conflictCount++;
                                result.conflicts.push({
                                    recordId: record.id,
                                    reason: '服务器版本较新',
                                    serverVersion: existingRecord.version,
                                    clientVersion: record.version,
                                });
                            }
                        }
                        else {
                            result.conflictCount++;
                            result.conflicts.push({
                                recordId: record.id,
                                reason: '客户端版本过低',
                                serverVersion: existingRecord.version,
                                clientVersion: record.version,
                            });
                        }
                    }
                }
                catch (error) {
                    result.errorCount++;
                    result.errors.push({
                        recordId: record.id,
                        message: error instanceof Error ? error.message : '未知错误',
                    });
                }
            }
            await queryRunner.commitTransaction();
            return result;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async getProcessRecordsByBatchId(batchId) {
        return this.processRecordRepository.find({
            where: { batchId },
            order: { startTime: 'ASC', version: 'ASC' },
        });
    }
};
exports.ProcessService = ProcessService;
exports.ProcessService = ProcessService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.ProcessEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.ProcessRecordEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], ProcessService);
//# sourceMappingURL=process.service.js.map