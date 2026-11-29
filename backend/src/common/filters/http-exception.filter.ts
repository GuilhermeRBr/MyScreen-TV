import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ErrorResponse {
  statusCode: number;
  message: string;
  // Presente apenas em erros de validação (400 do ValidationPipe):
  // array de strings no formato "campo: mensagem" para o frontend mapear por campo.
  errors?: string[];
  error: string;
  timestamp: string;
  path: string;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Ocorreu um erro interno. Tente novamente mais tarde.';
    let error = 'Internal Server Error';
    let errors: string[] | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null
      ) {
        const exObj = exceptionResponse as Record<string, unknown>;

        if (Array.isArray(exObj['message'])) {
          // Erros de validação do ValidationPipe — preserva o array para o frontend
          errors = exObj['message'] as string[];
          message = errors.join(', ');
        } else {
          message =
            typeof exObj['message'] === 'string' ? exObj['message'] : message;
        }

        error = typeof exObj['error'] === 'string' ? exObj['error'] : error;
      }
    }

    // 4xx são erros do cliente (token expirado, não autorizado, recurso não encontrado,
    // validação, etc.) — logados como warn para não poluir alertas de produção.
    // 5xx são falhas reais do servidor — logados como error com stack trace.
    const logMessage = `${request.method} ${request.path} → ${status}`;
    if (status >= 500) {
      this.logger.error(
        logMessage,
        exception instanceof Error ? exception.stack : String(exception),
      );
    } else {
      this.logger.warn(logMessage);
    }

    const body: ErrorResponse = {
      statusCode: status,
      message,
      ...(errors ? { errors } : {}),
      error,
      timestamp: new Date().toISOString(),
      path: request.path,
    };

    response.status(status).json(body);
  }
}
