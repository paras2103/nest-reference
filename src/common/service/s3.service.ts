import { Injectable } from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

@Injectable()
export class S3Service {
	AWS_S3_BUCKET = process.env.AWS_S3_BUCKET_NAME;
	AWS_REGION = process.env.AWS_DEFAULT_REGION;
	s3 = new S3Client({
		region: this.AWS_REGION,
		credentials: {
			accessKeyId: process.env.S3_AWS_ACCESS_KEY_ID,
			secretAccessKey: process.env.S3_AWS_SECRET_ACCESS_KEY
		}
	});

	async uploadFile(file, userId) {
		const { originalname } = file;

		return await this.s3_upload(file.buffer, userId, this.AWS_S3_BUCKET, originalname, file.mimetype);
	}

	async s3_upload(file, key, bucket, name, mimetype) {
		const params = new PutObjectCommand({
			Bucket: bucket,
			Key: key,
			Body: file,
			ContentType: mimetype,
			ContentDisposition: 'inline',
			Metadata: {
				originalName: name
			}
		});

		console.log(params);

		try {
			const s3Response = await this.s3.send(params);
			return this.getFileUrl(key);
			console.log({ s3Response });
		} catch (e) {
			console.log(e);
		}
	}
	async getFileUrl(key: string) {
		return {
			url: `https://${this.AWS_S3_BUCKET}.s3.${this.AWS_REGION}.amazonaws.com/${key}?id=${Math.floor(Math.random() * 999) + 1}`
		};
	}
}
