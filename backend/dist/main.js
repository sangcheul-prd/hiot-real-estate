"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const path_1 = require("path");
const app_module_1 = require("./app.module");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
const env_config_1 = require("./config/env.config");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.useStaticAssets((0, path_1.join)(process.cwd(), 'uploads'), {
        prefix: '/uploads',
    });
    const corsOriginFunction = (origin, callback) => {
        if (!origin) {
            callback(null, true);
            return;
        }
        if (env_config_1.corsConfig.origins.includes(origin)) {
            callback(null, true);
            return;
        }
        if (env_config_1.serverConfig.nodeEnv !== 'production') {
            const ngrokPatterns = [
                /^https:\/\/.*\.ngrok-free\.dev$/,
                /^https:\/\/.*\.ngrok\.io$/,
                /^https:\/\/.*\.ngrok\.app$/,
            ];
            if (ngrokPatterns.some(pattern => pattern.test(origin))) {
                callback(null, true);
                return;
            }
        }
        callback(null, false);
    };
    app.enableCors({
        origin: corsOriginFunction,
        credentials: true,
    });
    app.setGlobalPrefix(env_config_1.serverConfig.apiPrefix);
    app.useGlobalFilters(new http_exception_filter_1.HttpExceptionFilter());
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
        exceptionFactory: (errors) => {
            const propertyMap = {
                businessName: '사업자명',
                tenantPhone: '소속 전화번호',
                address: '주소',
                addressDetail: '상세 주소',
                tenantName: '소속명',
            };
            const messages = [];
            errors.forEach((error) => {
                if (error.property && (!error.constraints || Object.keys(error.constraints).length === 0)) {
                    const koreanName = propertyMap[error.property] || error.property;
                    messages.push(`${koreanName} 필드는 허용되지 않습니다.`);
                    return;
                }
                if (error.constraints) {
                    Object.values(error.constraints).forEach((msg) => {
                        if (typeof msg === 'string') {
                            if (msg.includes('should not exist')) {
                                const propertyName = error.property || msg.match(/property (\w+) should not exist/i)?.[1];
                                if (propertyName) {
                                    const koreanName = propertyMap[propertyName] || propertyName;
                                    messages.push(`${koreanName} 필드는 허용되지 않습니다.`);
                                }
                                else {
                                    messages.push(msg.replace(/property (\w+) should not exist/i, '$1 필드는 허용되지 않습니다.'));
                                }
                            }
                            else {
                                messages.push(msg);
                            }
                        }
                    });
                }
            });
            return new common_1.HttpException({
                statusCode: 400,
                message: messages,
                error: 'Bad Request',
            }, 400);
        },
    }));
    if (env_config_1.swaggerConfig.enabled) {
        const config = new swagger_1.DocumentBuilder()
            .setTitle('부동산 디지털 정보 디스플레이 시스템')
            .setDescription('부동산 정보 디스플레이 시스템 API 문서')
            .setVersion('1.0')
            .addBearerAuth()
            .build();
        const document = swagger_1.SwaggerModule.createDocument(app, config);
        swagger_1.SwaggerModule.setup('api-docs', app, document);
    }
    await app.listen(env_config_1.serverConfig.port, env_config_1.serverConfig.host);
    const protocol = env_config_1.serverConfig.nodeEnv === 'production' ? 'https' : 'http';
    const baseUrl = `${protocol}://${env_config_1.serverConfig.host === '0.0.0.0' ? 'localhost' : env_config_1.serverConfig.host}:${env_config_1.serverConfig.port}`;
    console.log(`🚀 Application is running on: ${baseUrl}/${env_config_1.serverConfig.apiPrefix}`);
    if (env_config_1.swaggerConfig.enabled) {
        console.log(`📚 Swagger documentation: ${baseUrl}/api-docs`);
    }
    console.log(`📊 Environment: ${env_config_1.serverConfig.nodeEnv}`);
    console.log(`📊 Log Level: ${env_config_1.logConfig.level}`);
}
bootstrap();
//# sourceMappingURL=main.js.map