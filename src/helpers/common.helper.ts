/**
 * keyBy function takes an array of data and a keyField (required) and an optional valueField.
 * It returns a dictionary where the keys are the values from the provided keyField, and the values are either the values from the provided valueField if it is given, or the entire object itself.
 *
 * @param dataArray - An array of data to be grouped by keyField.
 * @param keyField - The field in each data object that will serve as a key for the resulting dictionary. Required.
 * @param valueField - The field in each data object whose value should serve as the value for the corresponding key in the resulting dictionary, if provided. Default is undefined.
 * @returns A dictionary (object) where keys are values from keyField and values are either values from valueField or entire objects themselves.
 *
 * Example:
 * const myData = [ { id: 1, name: 'John', age: 30 }, { id: 2, name: 'Jane', age: 25 } ];
 * const keyedData = keyBy(myData, 'id'); // { 1: { id: 1, name: 'John', age: 30 }, 2: { id: 2, name: 'Jane', age: 25 } }
 */
export function keyBy(dataArray: unknown[], keyField: string, valueField?: string): Record<string, any> {
	if (valueField) {
		const transformed = {};
		if (dataArray.length > 0) {
			dataArray?.map((el) => {
				transformed[el[keyField]] = el[valueField];
			});
		}
		return transformed;
	} else {
		return dataArray.reduce((result, value) => {
			if (keyField == null) {
				return result;
			}
			result[value[keyField]] = value;
			return result;
		}, {});
	}
}

export const getValidPersonLinkedinUrl = function (str: string): {
	isValid: boolean;
	url: string;
} {
	let url;

	if (!str) {
		return {
			isValid: false,
			url: str
		};
	}

	const isValidLinkedinUrl =
		/(http(s)?:\/\/|www+\.|in+\.|)linkedin\.com\/(in\/[A-z0-9_-]+\/?|pub\/[A-z0-9_-]+\/[A-z0-9_-]+\/[A-z0-9_-]+\/[A-z0-9_-]+\/?)/g.test(
			str
		);

	if (!isValidLinkedinUrl) {
		return {
			isValid: false,
			url: str
		};
	}

	if (!str.endsWith('/')) {
		str += '/';
	}

	if (str.includes('linkedin.com/in/')) {
		[, str] = str.split('/in/');
		const index = str.indexOf('/');
		const uniqueIndentifier = str.substring(0, index);
		url = `https://www.linkedin.com/in/${uniqueIndentifier}/`;
	} else if (str.includes('linkedin.com/pub/')) {
		[, str] = str.split('/pub/');
		const [uniqueIndentifier, id1, id2, id3] = str.split('/');
		url = `https://www.linkedin.com/pub/${uniqueIndentifier}/${id1}/${id2}/${id3}/`;
	}

	return {
		isValid: true,
		url
	};
};
