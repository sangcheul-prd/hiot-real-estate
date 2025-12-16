import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    let message: string | string[] = exception.message;
    let error = 'Bad Request';

    if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
      const responseObj = exceptionResponse as any;
      
      if (responseObj.message) {
        message = responseObj.message;
      }
      
      if (responseObj.error) {
        error = responseObj.error;
      }
    }

    // ValidationPipe 오류 메시지를 한국어로 변환
    const translateMessage = (msg: string): string => {
      // "property X should not exist" 형식의 메시지 변환
      if (msg.includes('should not exist')) {
        const propertyName = msg.match(/property (\w+) should not exist/i)?.[1];
        if (propertyName) {
          // 속성명을 한국어로 변환
          const propertyMap: Record<string, string> = {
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
      
      // 기타 영어 메시지 변환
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
    } else if (typeof message === 'string') {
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
}

