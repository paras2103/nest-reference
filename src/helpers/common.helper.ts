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
