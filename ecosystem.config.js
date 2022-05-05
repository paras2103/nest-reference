module.exports = {
	apps: [
		{
			name: 'jarvis-authentication-ms',
			script: 'dist/src/main.js',
			// Options reference: https://pm2.keymetrics.io/docs/usage/application-declaration/
			args: 'one two',
			instances: 1,
			autorestart: true,
			watch: false,
			max_memory_restart: '1G'
		}
	]
};
