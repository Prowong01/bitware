module.exports = {
	routes: [
		{
			method: "POST",
			path: "/menu-items/sync",
			handler: "sync.manualSync",
			config: {
				policies: [],
				middlewares: [],
			},
		},
	],
};
