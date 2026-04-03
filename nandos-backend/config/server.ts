export default ({ env }) => ({
	host: env("HOST", "0.0.0.0"),
	port: env.int("PORT", 1337),
	app: {
		keys: env.array("APP_KEYS"),
	},
	cron: {
		enabled: true,
		tasks: {
			// Daily at midnight
			"0 0 * * *": async ({ strapi }) => {
				strapi.log.info("Running daily data synchronization task");
				await strapi.service("api::menu-item.external-sync").syncData();
			},
			// Every 10seconds for testing purposes
			// {
			// "*/10 * * * * *": async ({ strapi }) => {
			// 	strapi.log.info("Running frequent data synchronization task");
			// 	await strapi.service("api::menu-item.external-sync").syncData();
			// },
		},
	},
});
