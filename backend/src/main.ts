import { NestFactory } from '@nestjs/core';
import { ValidationPipe, HttpException } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import {
  serverConfig,
  corsConfig,
  swaggerConfig,
  logConfig,
} from './config/env.config';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // 정적 파일 서빙 (업로드된 파일)
  app.useStaticAssets(join(process.cwd(), 'uploads'), {
    prefix: '/uploads',
  });

  // CORS 설정
  // 개발 환경에서 ngrok URL 자동 허용
  const corsOriginFunction = (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    // origin이 없으면 (같은 origin 요청) 허용
    if (!origin) {
      callback(null, true);
      return;
    }
    
    // 설정된 origin 목록에 있으면 허용
    if (corsConfig.origins.includes(origin)) {
      callback(null, true);
      return;
    }
    
    // 개발 환경에서 ngrok 도메인 자동 허용
    if (serverConfig.nodeEnv !== 'production') {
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

  // Global Prefix
  app.setGlobalPrefix(serverConfig.apiPrefix);

  // Global Exception Filter (한국어 오류 메시지 변환)
  app.useGlobalFilters(new HttpExceptionFilter());

  // Validation Pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      exceptionFactory: (errors) => {
        const propertyMap: Record<string, string> = {
          businessName: '사업자명',
          tenantPhone: '소속 전화번호',
          address: '주소',
          addressDetail: '상세 주소',
          tenantName: '소속명',
        };

        const messages: string[] = [];
        
        errors.forEach((error) => {
          // forbidNonWhitelisted 오류 처리 - property만 있는 경우가 가장 먼저 확인
          if (error.property && (!error.constraints || Object.keys(error.constraints).length === 0)) {
            const koreanName = propertyMap[error.property] || error.property;
            messages.push(`${koreanName} 필드는 허용되지 않습니다.`);
            return;
          }
          
          // constraints가 있는 경우
          if (error.constraints) {
            Object.values(error.constraints).forEach((msg) => {
              if (typeof msg === 'string') {
                // "property X should not exist" 형식의 메시지 변환
                if (msg.includes('should not exist')) {
                  const propertyName = error.property || msg.match(/property (\w+) should not exist/i)?.[1];
                  if (propertyName) {
                    const koreanName = propertyMap[propertyName] || propertyName;
                    messages.push(`${koreanName} 필드는 허용되지 않습니다.`);
                  } else {
                    messages.push(msg.replace(/property (\w+) should not exist/i, '$1 필드는 허용되지 않습니다.'));
                  }
                } else {
                  messages.push(msg);
                }
              }
            });
          }
        });

        return new HttpException(
          {
            statusCode: 400,
            message: messages,
            error: 'Bad Request',
          },
          400,
        );
      },
    }),
  );

  // Swagger 문서 설정 (운영 환경에서는 비활성화)
  if (swaggerConfig.enabled) {
    const config = new DocumentBuilder()
      .setTitle('부동산 디지털 정보 디스플레이 시스템')
      .setDescription('부동산 정보 디스플레이 시스템 API 문서')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api-docs', app, document);
  }

  await app.listen(serverConfig.port, serverConfig.host);

  const protocol = serverConfig.nodeEnv === 'production' ? 'https' : 'http';
  const baseUrl = `${protocol}://${serverConfig.host === '0.0.0.0' ? 'localhost' : serverConfig.host}:${serverConfig.port}`;
  
  console.log(`🚀 Application is running on: ${baseUrl}/${serverConfig.apiPrefix}`);
  if (swaggerConfig.enabled) {
    console.log(`📚 Swagger documentation: ${baseUrl}/api-docs`);
  }
  console.log(`📊 Environment: ${serverConfig.nodeEnv}`);
  console.log(`📊 Log Level: ${logConfig.level}`);
}

bootstrap();
