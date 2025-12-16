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
exports.DisplaySetting = exports.ThemeType = void 0;
const typeorm_1 = require("typeorm");
const tenant_entity_1 = require("./tenant.entity");
var ThemeType;
(function (ThemeType) {
    ThemeType["LIGHT"] = "LIGHT";
    ThemeType["DARK"] = "DARK";
    ThemeType["AUTO"] = "AUTO";
})(ThemeType || (exports.ThemeType = ThemeType = {}));
let DisplaySetting = class DisplaySetting {
};
exports.DisplaySetting = DisplaySetting;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], DisplaySetting.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tenant_id', unique: true }),
    __metadata("design:type", String)
], DisplaySetting.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'grid_cols', type: 'int', default: 4 }),
    __metadata("design:type", Number)
], DisplaySetting.prototype, "gridCols", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'grid_rows', type: 'int', default: 2 }),
    __metadata("design:type", Number)
], DisplaySetting.prototype, "gridRows", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'fullscreen_mode', default: false }),
    __metadata("design:type", Boolean)
], DisplaySetting.prototype, "fullscreenMode", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ThemeType, default: ThemeType.LIGHT }),
    __metadata("design:type", String)
], DisplaySetting.prototype, "theme", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'primary_color', length: 7, default: '#3B82F6' }),
    __metadata("design:type", String)
], DisplaySetting.prototype, "primaryColor", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'background_color', length: 7, default: '#FFFFFF' }),
    __metadata("design:type", String)
], DisplaySetting.prototype, "backgroundColor", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'card_style', length: 20, default: 'MODERN' }),
    __metadata("design:type", String)
], DisplaySetting.prototype, "cardStyle", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'auto_rotate_interval', type: 'int', default: 30 }),
    __metadata("design:type", Number)
], DisplaySetting.prototype, "autoRotateInterval", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'video_priority', default: true }),
    __metadata("design:type", Boolean)
], DisplaySetting.prototype, "videoPriority", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'animation_enabled', default: true }),
    __metadata("design:type", Boolean)
], DisplaySetting.prototype, "animationEnabled", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'show_price', default: true }),
    __metadata("design:type", Boolean)
], DisplaySetting.prototype, "showPrice", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'show_area', default: true }),
    __metadata("design:type", Boolean)
], DisplaySetting.prototype, "showArea", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'show_floor', default: true }),
    __metadata("design:type", Boolean)
], DisplaySetting.prototype, "showFloor", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'show_address', default: true }),
    __metadata("design:type", Boolean)
], DisplaySetting.prototype, "showAddress", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'show_options', default: true }),
    __metadata("design:type", Boolean)
], DisplaySetting.prototype, "showOptions", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'header_text', length: 200, nullable: true }),
    __metadata("design:type", String)
], DisplaySetting.prototype, "headerText", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'contact_phone', length: 20, nullable: true }),
    __metadata("design:type", String)
], DisplaySetting.prototype, "contactPhone", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], DisplaySetting.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], DisplaySetting.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => tenant_entity_1.Tenant, (tenant) => tenant.displaySetting, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'tenant_id' }),
    __metadata("design:type", tenant_entity_1.Tenant)
], DisplaySetting.prototype, "tenant", void 0);
exports.DisplaySetting = DisplaySetting = __decorate([
    (0, typeorm_1.Entity)('display_settings')
], DisplaySetting);
//# sourceMappingURL=display-setting.entity.js.map