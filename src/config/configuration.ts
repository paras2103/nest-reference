export default () => ({
	app: {
		env: process.env.NODE_ENV,
		name: process.env.APP_NAME,
		port: parseInt(process.env.APP_PORT, 10) || 3000,
		apiKey: process.env.API_KEY
	},
	jwt: {
		accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
		accessTokenExpiration: process.env.ACCESS_TOKEN_EXPIRATION,
		refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET,
		refreshTokenExpiration: process.env.REFRESH_TOKEN_EXPIRATION
	},
	database: {
		type: process.env.DB_TYPE,
		host: process.env.DB_HOST,
		port: process.env.DB_PORT,
		username: process.env.DB_USERNAME,
		password: process.env.DB_PASSWORD,
		database: process.env.DB_DATABSE
	},
	redis: {
		host: process.env.REDIS_HOST,
		port: process.env.REDIS_PORT,
		ttl: process.env.CACHE_TTL
	},
	aws: {
		bucket: process.env.AWS_S3_BUCKET_NAME,
		accessKeyId: process.env.AWS_ACCESS_KEY_ID,
		secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
	},
	google: {
		clientId: process.env.GOOGLE_CLIENT_ID,
		androidClientId: process.env.ANDROID_GOOGLE_CLIENT_ID,
		iosClientId: process.env.IOS_GOOGLE_CLIENT_ID,
		clientSecret: process.env.GOOGLE_SECRET,
		callbackUrl: process.env.GOOGLE_CALLBACK_URL
	},
	salesforce: {
		clientId: process.env.SALESFORCE_CLIENT_ID,
		clientSecret: process.env.SALESFORCE_CLIENT_SECRET,
		callbackUrl: process.env.SALESFORCE_CALLBACK_URL,
		authTokenUrl: process.env.SALESFORCE_AUTH_TOKEN_URL
	},
	slack: {
		webhookUrl: process.env.SLACK_WEBHOOK_URL
	}
});
