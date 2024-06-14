/**
 * Masks a string by replacing all characters except the last `numberOfCharToShowFromEnd` with asterisks.
 * If the input is not a string or is empty, it returns the original value.
 *
 * @param {string} value - The string to be masked.
 * @param {number} numberOfCharToShowFromEnd - The number of characters from the end of the string to show unmasked. Defaults to 4.
 * @returns {string} - The masked string or the original value if it's not a string or is empty.
 */
export const maskString = (value: string, numberOfCharToShowFromEnd = 4): string => {
	if (typeof value !== 'string' || !value) {
		return value;
	}
	return `${value.slice(0, -numberOfCharToShowFromEnd).replace(/./g, '*')}${value.slice(-numberOfCharToShowFromEnd)}`;
};
