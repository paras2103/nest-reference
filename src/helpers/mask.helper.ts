/**
 * This function takes an API key and an optional number of characters to show from the end. It first converts the API key from base64 to ascii, then masks all but the last 'numberOfCharToShowFromEnd' characters with asterisks.
 * @param {string} apiKey - The API key to be masked.
 * @param {number} [numberOfCharToShowFromEnd=4] - The number of characters from the end to show unmasked. Defaults to 4.
 * @returns {string} - The masked API key.
 */
export const maskApiKey = (apiKey: string, numberOfCharToShowFromEnd = 4): string => {
	const convertedKey = Buffer.from(apiKey, 'base64').toString('ascii');
	const maskedText = `${convertedKey.slice(0, -numberOfCharToShowFromEnd).replace(/./g, '*')}${convertedKey.slice(
		-numberOfCharToShowFromEnd
	)}`;

	return maskedText;
};
