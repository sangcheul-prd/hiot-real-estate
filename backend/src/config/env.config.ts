/**
 * 환경 변수 설정
 * 모든 환경 변수는 이 파일을 통해 접근하여 타입 안정성과 중앙 관리를 제공합니다.
 */

import { config } from 'dotenv';
import { join } from 'path';

// 환경에 따라 적절한 .env 파일 로드
const envFile = process.env.NODE_ENV === 'production' 
  ? '.env.production' 
  : '.env.development';

config({ path: join(process.cwd(), envFile) });

/**
 * 서버 설정
 */
export const serverConfig = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  host: process.env.HOST || '0.0.0.0',
  apiPrefix: process.env.API_PREFIX || 'api',
};

/**
 * 데이터베이스 설정
 */
export const databaseConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '3306', 10),
  username: process.env.DATABASE_USERNAME || 'hiot_user',
  password: process.env.DATABASE_PASSWORD || 'hiot_password',
  name: process.env.DATABASE_NAME || 'hiot_realty',
};

/**
 * JWT 설정
 */
export const jwtConfig = {
  secret: process.env.JWT_SECRET || 'dev-secret',
  expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
};

/**
 * CORS 설정
 */
export const corsConfig = {
  origins: process.env.CORS_ORIGIN 
    ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
    : ['http://localhost:3001'],
};

/**
 * 로그 설정
 */
export const logConfig = {
  level: process.env.LOG_LEVEL || (serverConfig.nodeEnv === 'production' ? 'info' : 'debug'),
};

/**
 * Swagger 설정
 */
export const swaggerConfig = {
  enabled: process.env.SWAGGER_ENABLED === 'true' || serverConfig.nodeEnv !== 'production',
};

/**
 * 환경 변수 검증
 */
export function validateEnv() {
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
    
    if (serverConfig.nodeEnv === 'production') {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }
}

// 애플리케이션 시작 시 환경 변수 검증
validateEnv();

