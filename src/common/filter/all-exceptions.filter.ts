import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
	catch(exception: unknown, host: ArgumentsHost): void {
		const ctx = host.switchToHttp();
		const response = ctx.getResponse<Response>();
		const request = ctx.getRequest<Request>();
		const httpStatus = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

		let responseBody;
		if (exception instanceof HttpException) {
			responseBody = {
				statusCode: httpStatus,
				message: exception.message,
				messages: [exception.message],
				error: exception.message,
				data: {},
				method: request.method,
				path: request.path,
				timestamp: new Date().toISOString()
			};

			// Class validator error message
			if (typeof exception['response'] == 'object') {
				const exceptionResponse: any = exception['response'];
				if (Array.isArray(exceptionResponse.message)) {
					responseBody.message = exceptionResponse.message[0];
					responseBody.messages = exceptionResponse.message;
					responseBody.error = exceptionResponse.error;
				} else {
					responseBody.message = exceptionResponse.message || exceptionResponse.error;
					responseBody.messages = [exceptionResponse.message || exceptionResponse.error];
					responseBody.error = exceptionResponse.error || exceptionResponse.error;
				}
			}
		} else {
			responseBody = {
				statusCode: httpStatus,
				message: 'Internal server error',
				messages: ['Internal server error'],
				error: 'Internal server error',
				data: {},
				method: request.method,
				path: request.path,
				timestamp: new Date().toISOString()
			};
		}

		request['exception'] = exception;
		response.status(httpStatus).json(responseBody);
	}
}
