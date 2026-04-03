module.exports = {
	async manualSync(ctx) {
		try {
			strapi.log.info("Manual sync triggered by API call");

			const result = await strapi
				.service("api::menu-item.external-sync")
				.syncData();

			ctx.body = {
				success: true,
				message: "Sync completed successfully",
				data: result,
				timestamp: new Date().toISOString(),
			};
		} catch (error) {
			strapi.log.error("Manual sync failed:", error);
			ctx.throw(500, {
				success: false,
				message: "Sync failed",
				error: error.message,
			});
		}
	},
};
