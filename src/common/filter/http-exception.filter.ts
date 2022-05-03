import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
	catch(exception: HttpException, host: ArgumentsHost) {
		const ctx = host.switchToHttp();
		const response = ctx.getResponse<Response>();
		const request = ctx.getRequest<Request>();
		const statusCode = exception.getStatus();

		request['exception'] = exception;

		const responseBody = {
			statusCode,
			message: exception.message,
			messages: [exception.message],
			error: exception.message,
			data: {},
			method: request.method,
			path: request.baseUrl,
			timestamp: new Date().toISOString()
		};

		response.status(statusCode).json(responseBody);
	}
}
