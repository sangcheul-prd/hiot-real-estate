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
exports.VerifyPasswordResetDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class VerifyPasswordResetDto {
}
exports.VerifyPasswordResetDto = VerifyPasswordResetDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'user@realty.com' }),
    (0, class_validator_1.IsEmail)({}, { message: '올바른 이메일 형식이 아닙니다.' }),
    (0, class_validator_1.IsNotEmpty)({ message: '이메일을 입력해주세요.' }),
    __metadata("design:type", String)
], VerifyPasswordResetDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '홍길동' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: '이름을 입력해주세요.' }),
    __metadata("design:type", String)
], VerifyPasswordResetDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '010-1234-5678' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: '전화번호를 입력해주세요.' }),
    __metadata("design:type", String)
], VerifyPasswordResetDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '123456', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: '인증번호를 입력해주세요.' }),
    __metadata("design:type", String)
], VerifyPasswordResetDto.prototype, "verificationCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'newpassword123' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(8, { message: '비밀번호는 최소 8자 이상이어야 합니다.' }),
    (0, class_validator_1.Matches)(/^(?=.*[a-zA-Z])(?=.*\d)/, {
        message: '비밀번호는 영문과 숫자를 포함해야 합니다.',
    }),
    __metadata("design:type", String)
], VerifyPasswordResetDto.prototype, "newPassword", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'newpassword123' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: '비밀번호 확인을 입력해주세요.' }),
    __metadata("design:type", String)
], VerifyPasswordResetDto.prototype, "newPasswordConfirm", void 0);
//# sourceMappingURL=verify-password-reset.dto.js.map