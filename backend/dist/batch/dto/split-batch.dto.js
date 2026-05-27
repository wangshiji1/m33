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
exports.MergeBatchDto = exports.SplitBatchDto = exports.SplitBatchItemDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class SplitBatchItemDto {
}
exports.SplitBatchItemDto = SplitBatchItemDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SplitBatchItemDto.prototype, "batchCode", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], SplitBatchItemDto.prototype, "quantity", void 0);
class SplitBatchDto {
}
exports.SplitBatchDto = SplitBatchDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SplitBatchDto.prototype, "sourceBatchId", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => SplitBatchItemDto),
    __metadata("design:type", Array)
], SplitBatchDto.prototype, "targetBatches", void 0);
class MergeBatchDto {
}
exports.MergeBatchDto = MergeBatchDto;
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], MergeBatchDto.prototype, "sourceBatchIds", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MergeBatchDto.prototype, "targetBatchCode", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MergeBatchDto.prototype, "productName", void 0);
//# sourceMappingURL=split-batch.dto.js.map