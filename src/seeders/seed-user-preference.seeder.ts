let preferences = [
	{
		name: 'Team',
		key: 'team',
		description: 'Team',
		dataType: 'enum',
		allowedValues: ['early', 'growth'],
		defaultValue: 'early'
	},
	{
		name: 'Reminder Email Notification',
		key: 'reminders_emails_enabled',
		description: 'Enable or disable reminder emails',
		dataType: 'boolean',
		defaultValue: 'true'
	},
	{
		name: 'Reminder Slack Notification',
		key: 'reminders_slack_enabled',
		description: 'Enable or disable reminder Slack messages',
		dataType: 'boolean',
		defaultValue: 'true'
	}
];

const seeder = async (db) => {
	const preferenceRepo = db.manager.getRepository('preferences');
	const existingPreferences = await preferenceRepo.find();
	const existingKeys = new Set(existingPreferences.map((pref) => pref.key.toLowerCase()));
	const filteredPreferences = preferences.filter((preference) => !existingKeys.has(preference.key.toLowerCase()));
	if (filteredPreferences.length > 0) {
		await preferenceRepo.save(filteredPreferences.map((preference) => preferenceRepo.create(preference)));
		console.log(`✅ Seeded ${filteredPreferences.length} new preferences`);
	} else {
		console.log(`✅ No new preferences to seed`);
	}
};

export { seeder };
