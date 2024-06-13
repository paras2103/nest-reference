export function transformDataArray(dataArray: unknown[], keySelectValue: string, valueExtractor: string) {
	const transformed = {};
	if (dataArray.length > 0) {
		dataArray?.map((el) => {
			transformed[el[keySelectValue]] = el[valueExtractor];
		});
	}
	return transformed;
}
