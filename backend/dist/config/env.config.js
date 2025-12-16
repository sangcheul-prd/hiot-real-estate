"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerConfig = exports.logConfig = exports.corsConfig = exports.jwtConfig = exports.databaseConfig = exports.serverConfig = void 0;
exports.validateEnv = validateEnv;
const dotenv_1 = require("dotenv");
const path_1 = require("path");
const envFile = process.env.NODE_ENV === 'production'
    ? '.env.production'
    : '.env.development';
(0, dotenv_1.config)({ path: (0, path_1.join)(process.cwd(), envFile) });
exports.serverConfig = {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
    host: process.env.HOST || '0.0.0.0',
    apiPrefix: process.env.API_PREFIX || 'api',
};
exports.databaseConfig = {
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '3306', 10),
    username: process.env.DATABASE_USERNAME || 'hiot_user',
    password: process.env.DATABASE_PASSWORD || 'hiot_password',
    name: process.env.DATABASE_NAME || 'hiot_realty',
};
exports.jwtConfig = {
    secret: process.env.JWT_SECRET || 'dev-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
};
exports.corsConfig = {
    origins: process.env.CORS_ORIGIN
        ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
        : ['http://localhost:3001'],
};
exports.logConfig = {
    level: process.env.LOG_LEVEL || (exports.serverConfig.nodeEnv === 'production' ? 'info' : 'debug'),
};
exports.swaggerConfig = {
    enabled: process.env.SWAGGER_ENABLED === 'true' || exports.serverConfig.nodeEnv !== 'production',
};
function validateEnv() {
    const required = [
        'DATABASE_HOST',
        'DATABASE_USERNAME',
        'DATABASE_PASSWORD',
        'DATABASE_NAME',
        'JWT_SECRET',
        'JWT_REFRESH_SECRET',
    ];
    const missing = required.filter(key => !process.env[key]);
    if (missing.length > 0) {
        console.warn('⚠️ Missing environment variables:', missing.join(', '));
        if (exports.serverConfig.nodeEnv === 'production') {
            throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
        }
    }
}
validateEnv();
//# sourceMappingURL=env.config.js.map