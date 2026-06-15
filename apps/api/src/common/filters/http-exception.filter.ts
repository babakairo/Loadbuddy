import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: string[] | undefined = undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (exceptionResponse !== null && typeof exceptionResponse === 'object') {
        const res = exceptionResponse as { message?: string | string[] };
        if (Array.isArray(res.message)) {
          errors = res.message;
          message = 'Validation failed';
        } else if (typeof res.message === 'string') {
          message = res.message;
        }
      }
    }
    // Non-HttpException errors keep status 500 and a generic message — never
    // surface internal details (Prisma codes, constraint names) to the client.

    if (status === HttpStatus.INTERNAL_SERVER_ERROR) {
      if (!(exception instanceof HttpException)) {
        message = 'An unexpected error occurred. Please try again.';
      }
      // Full detail is logged server-side only.
      this.logger.error(
        `${request.method} ${request.url} - ${exception instanceof Error ? exception.message : String(exception)}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      message,
      errors,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
