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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErpDataDto = exports.TriggerSyncDto = exports.ErpSyncConfigDto = exports.ErpSystem = exports.EntityType = exports.SyncType = exports.SyncDirection = void 0;
const class_validator_1 = require("class-validator");
var SyncDirection;
(function (SyncDirection) {
    SyncDirection["TO_ERP"] = "to_erp";
    SyncDirection["FROM_ERP"] = "from_erp";
})(SyncDirection || (exports.SyncDirection = SyncDirection = {}));
var SyncType;
(function (SyncType) {
    SyncType["FULL"] = "full";
    SyncType["INCREMENTAL"] = "incremental";
})(SyncType || (exports.SyncType = SyncType = {}));
var EntityType;
(function (EntityType) {
    EntityType["MATERIAL"] = "material";
    EntityType["BATCH"] = "batch";
    EntityType["PROCESS_RECORD"] = "process_record";
    EntityType["QUALITY_INSPECTION"] = "quality_inspection";
})(EntityType || (exports.EntityType = EntityType = {}));
var ErpSystem;
(function (ErpSystem) {
    ErpSystem["SAP"] = "sap";
    ErpSystem["ORACLE"] = "oracle";
    ErpSystem["UFIDA"] = "ufida";
    ErpSystem["KINGDEE"] = "kingdee";
    ErpSystem["CUSTOM"] = "custom";
})(ErpSystem || (exports.ErpSystem = ErpSystem = {}));
class ErpSyncConfigDto {
}
exports.ErpSyncConfigDto = ErpSyncConfigDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsEnum)(ErpSystem),
    __metadata("design:type", String)
], ErpSyncConfigDto.prototype, "erpSystem", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ErpSyncConfigDto.prototype, "apiUrl", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ErpSyncConfigDto.prototype, "apiKey", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ErpSyncConfigDto.prototype, "username", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ErpSyncConfigDto.prototype, "password", void 0);
__decorate([
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], ErpSyncConfigDto.prototype, "additionalConfig", void 0);
class TriggerSyncDto {
}
exports.TriggerSyncDto = TriggerSyncDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsEnum)(SyncDirection),
    __metadata("design:type", String)
], TriggerSyncDto.prototype, "direction", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsEnum)(SyncType),
    __metadata("design:type", String)
], TriggerSyncDto.prototype, "syncType", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsEnum)(EntityType),
    __metadata("design:type", String)
], TriggerSyncDto.prototype, "entityType", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], TriggerSyncDto.prototype, "recordIds", void 0);
__decorate([
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], TriggerSyncDto.prototype, "filters", void 0);
class ErpDataDto {
}
exports.ErpDataDto = ErpDataDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ErpDataDto.prototype, "entityType", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], ErpDataDto.prototype, "records", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ErpDataDto.prototype, "syncToken", void 0);
//# sourceMappingURL=erp.dto.js.map