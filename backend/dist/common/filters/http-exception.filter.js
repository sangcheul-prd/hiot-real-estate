"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
let HttpExceptionFilter = class HttpExceptionFilter {
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const status = exception.getStatus();
        const exceptionResponse = exception.getResponse();
        let message = exception.message;
        let error = 'Bad Request';
        if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
            const responseObj = exceptionResponse;
            if (responseObj.message) {
                message = responseObj.message;
            }
            if (responseObj.error) {
                error = responseObj.error;
            }
        }
        const translateMessage = (msg) => {
            if (msg.includes('should not exist')) {
                const propertyName = msg.match(/property (\w+) should not exist/i)?.[1];
                if (propertyName) {
                    const propertyMap = {
                        businessName: '사업자명',
                        tenantPhone: '소속 전화번호',
                        address: '주소',
                        addressDetail: '상세 주소',
                        tenantName: '소속명',
                    };
                    const koreanName = propertyMap[propertyName] || propertyName;
                    return `${koreanName} 필드는 허용되지 않습니다.`;
                }
                return msg.replace(/property (\w+) should not exist/i, '$1 필드는 허용되지 않습니다.');
            }
            return msg
                .replace(/must be a string/i, '문자열이어야 합니다')
                .replace(/must be an email/i, '이메일 형식이어야 합니다')
                .replace(/should not be empty/i, '비어있을 수 없습니다')
                .replace(/must be longer than or equal to/i, '최소')
                .replace(/characters/i, '자 이상이어야 합니다');
        };
        if (Array.isArray(message)) {
            message = message.map((msg) => {
                if (typeof msg === 'string') {
                    return translateMessage(msg);
                }
                return msg;
            });
        }
        else if (typeof message === 'string') {
            message = translateMessage(message);
        }
        response.status(status).json({
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
            error: error,
            message: message,
        });
    }
};
exports.HttpExceptionFilter = HttpExceptionFilter;
exports.HttpExceptionFilter = HttpExceptionFilter = __decorate([
    (0, common_1.Catch)(common_1.HttpException)
], HttpExceptionFilter);
//# sourceMappingURL=http-exception.filter.js.map