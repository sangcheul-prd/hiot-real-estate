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
exports.Listing = exports.MediaType = exports.TransactionType = exports.PropertyType = void 0;
const typeorm_1 = require("typeorm");
const tenant_entity_1 = require("./tenant.entity");
var PropertyType;
(function (PropertyType) {
    PropertyType["APARTMENT"] = "APARTMENT";
    PropertyType["OFFICETEL"] = "OFFICETEL";
    PropertyType["VILLA"] = "VILLA";
    PropertyType["ONE_ROOM"] = "ONE_ROOM";
    PropertyType["TWO_ROOM"] = "TWO_ROOM";
    PropertyType["HOUSE"] = "HOUSE";
    PropertyType["COMMERCIAL"] = "COMMERCIAL";
    PropertyType["OFFICE"] = "OFFICE";
    PropertyType["LAND"] = "LAND";
    PropertyType["FACTORY"] = "FACTORY";
})(PropertyType || (exports.PropertyType = PropertyType = {}));
var TransactionType;
(function (TransactionType) {
    TransactionType["SALE"] = "SALE";
    TransactionType["JEONSE"] = "JEONSE";
    TransactionType["MONTHLY_RENT"] = "MONTHLY_RENT";
    TransactionType["SHORT_RENT"] = "SHORT_RENT";
})(TransactionType || (exports.TransactionType = TransactionType = {}));
var MediaType;
(function (MediaType) {
    MediaType["IMAGE"] = "IMAGE";
    MediaType["VIDEO"] = "VIDEO";
})(MediaType || (exports.MediaType = MediaType = {}));
let Listing = class Listing {
    calculateAreaPyeong() {
        if (this.areaSqm) {
            this.areaPyeong = Number((this.areaSqm / 3.3058).toFixed(2));
        }
    }
};
exports.Listing = Listing;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Listing.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tenant_id' }),
    __metadata("design:type", String)
], Listing.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], Listing.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Listing.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'property_type', type: 'enum', enum: PropertyType }),
    __metadata("design:type", String)
], Listing.prototype, "propertyType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'transaction_type', type: 'enum', enum: TransactionType }),
    __metadata("design:type", String)
], Listing.prototype, "transactionType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sale_price', type: 'bigint', nullable: true }),
    __metadata("design:type", Number)
], Listing.prototype, "salePrice", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'bigint', nullable: true }),
    __metadata("design:type", Number)
], Listing.prototype, "deposit", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'monthly_rent', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], Listing.prototype, "monthlyRent", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'maintenance_fee', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], Listing.prototype, "maintenanceFee", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'area_sqm', type: 'decimal', precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], Listing.prototype, "areaSqm", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'area_pyeong', type: 'decimal', precision: 10, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], Listing.prototype, "areaPyeong", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'supply_area_sqm', type: 'decimal', precision: 10, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], Listing.prototype, "supplyAreaSqm", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], Listing.prototype, "floor", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_floors', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], Listing.prototype, "totalFloors", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 500 }),
    __metadata("design:type", String)
], Listing.prototype, "address", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'address_detail', length: 200, nullable: true }),
    __metadata("design:type", String)
], Listing.prototype, "addressDetail", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 8, nullable: true }),
    __metadata("design:type", Number)
], Listing.prototype, "latitude", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 11, scale: 8, nullable: true }),
    __metadata("design:type", Number)
], Listing.prototype, "longitude", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'media_type', type: 'enum', enum: MediaType, default: MediaType.IMAGE }),
    __metadata("design:type", String)
], Listing.prototype, "mediaType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'media_url', length: 500, nullable: true }),
    __metadata("design:type", String)
], Listing.prototype, "mediaUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'thumbnail_url', length: 500, nullable: true }),
    __metadata("design:type", String)
], Listing.prototype, "thumbnailUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'additional_images', type: 'json', nullable: true }),
    __metadata("design:type", Array)
], Listing.prototype, "additionalImages", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], Listing.prototype, "options", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], Listing.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Listing.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Listing.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => tenant_entity_1.Tenant, (tenant) => tenant.listings, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'tenant_id' }),
    __metadata("design:type", tenant_entity_1.Tenant)
], Listing.prototype, "tenant", void 0);
__decorate([
    (0, typeorm_1.BeforeInsert)(),
    (0, typeorm_1.BeforeUpdate)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], Listing.prototype, "calculateAreaPyeong", null);
exports.Listing = Listing = __decorate([
    (0, typeorm_1.Entity)('listings')
], Listing);
//# sourceMappingURL=listing.entity.js.map