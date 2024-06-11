export const maskApiKey = (apiKey, numberOfCharToShowFromEnd = 4) => {
	const convertedKey = Buffer.from(apiKey, 'base64').toString('ascii');
	const maskedText = `${convertedKey.slice(0, -numberOfCharToShowFromEnd).replace(/./g, '*')}${convertedKey.slice(
		-numberOfCharToShowFromEnd
	)}`;

	return maskedText;
};
