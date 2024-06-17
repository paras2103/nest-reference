import { Injectable } from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

@Injectable()
export class S3Service {
	private AWS_S3_BUCKET = process.env.AWS_S3_BUCKET_NAME;
	private AWS_REGION = process.env.AWS_DEFAULT_REGION;
	private s3 = new S3Client({
		region: this.AWS_REGION,
		credentials: {
			accessKeyId: process.env.S3_AWS_ACCESS_KEY_ID,
			secretAccessKey: process.env.S3_AWS_SECRET_ACCESS_KEY
		}
	});

	async uploadFile(file, userId) {
		const { originalname } = file;

		return await this._s3_upload(file.buffer, userId, this.AWS_S3_BUCKET, originalname, file.mimetype);
	}

	private async _s3_upload(file, key, bucket, name, mimetype) {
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
			await this.s3.send(params);
			return this._getFileUrl(key);
		} catch (e) {
			console.log(e);
		}
	}
	/**
	 * Private method to generate a URL for the uploaded file.
	 * @param key - The unique identifier of the file in S3 bucket.
	 * @param folderPath (Optional) - If provided, it will be appended as the directory path where the file will be located. Note: starting and trailing slash not needed
	 */
	private async _getFileUrl(key: string, folderPath?: string): Promise<{ url: string }> {
		return {
			url: `https://${this.AWS_S3_BUCKET}.s3.${this.AWS_REGION}.amazonaws.com/${folderPath ? `${folderPath}/` : ''}${key}?id=${
				Math.floor(Math.random() * 999) + 1
			}`
		};
	}
}
