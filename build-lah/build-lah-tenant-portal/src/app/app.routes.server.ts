import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
	{
		path: '**',
		renderMode: RenderMode.Client,
	},
	{
		path: 'vendors/:id',
		renderMode: RenderMode.Client,
	},
];
