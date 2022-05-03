import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
	private logger = new Logger('HTTP');

	private stringify(value): string {
		if (typeof value === 'object') {
			return JSON.stringify(value);
		}
		return String(value);
	}

	use(request: Request, response: Response, next: NextFunction): void {
		const { ip, method, originalUrl, baseUrl, headers, httpVersion, hostname } = request;

		const userAgent = request.get('user-agent') || '';
		const query = this.stringify(request.query || '');
		const params = this.stringify(request.params || '');
		const body = this.stringify(request.body || '');

		// Error levels: info, warn, error

		const props = {
			startTime: process.hrtime(),
			hostname: hostname,
			userAgent: userAgent,
			req: {
				method: method,
				ip: ip,
				url: originalUrl,
				baseUrl: baseUrl,
				body: body,
				headers: headers,
				httpVersion: httpVersion,
				query: query,
				params: params
			},
			message: `${method} ${originalUrl}`,
			time: new Date(),
			level: 'info'
		};

		props['x-request-id'] = uuidv4();

		// this.logger.log(`${method} ${baseUrl} ${userAgent} ${ip}`);
		// this.logger.log(this.stringify(props));

		response.on('finish', () => {
			const { statusCode } = response;
			const contentLength = response.get('content-length');

			const diff = process.hrtime(props.startTime);
			const responseTime = diff[0] * 1e3 + diff[1] * 1e-6;

			props['responseTime'] = responseTime;
			props['contentLength'] = contentLength;
			props['statusCode'] = statusCode;

			if (request['exception']) {
				props['message'] = request['exception']['stack'];
			}

			if (statusCode >= 500) {
				props['level'] = 'error';
				// this.logger.error(`${method} ${baseUrl} ${userAgent} ${ip} ${statusCode} ${responseTime}`);
				return this.logger.error(this.stringify(props));
			}

			if (statusCode >= 400) {
				props['level'] = 'warn';
				// this.logger.warn(`${method} ${baseUrl} ${userAgent} ${ip} ${statusCode} ${responseTime}`);
				return this.logger.warn(this.stringify(props));
			}

			return this.logger.log(this.stringify(props));
		});

		next();
	}
}
