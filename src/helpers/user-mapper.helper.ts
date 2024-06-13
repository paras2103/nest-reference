export function handleUserPreferences(preferenceArray) {
	const formattedPreferences = {};
	if (preferenceArray.length > 0) {
		preferenceArray?.map((el) => {
			formattedPreferences[el.preference?.key] = el.preferenceValue;
		});
	}
	return formattedPreferences;
}
