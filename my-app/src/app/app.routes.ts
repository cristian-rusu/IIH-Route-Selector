import { Routes } from '@angular/router';

export const routes: Routes = [
	{
		path: 'route-selector',
		loadComponent: () => import('./features/route-selector/pages/route-selector-page.component').then((m) => m.RouteSelectorPageComponent)
	},
	{
		path: 'dashboard',
		loadComponent: () => import('./features/dashboard/pages/dashboard-page.component').then((m) => m.DashboardPageComponent)
	},
	{
		path: 'settings',
		loadComponent: () => import('./features/settings/pages/settings-page.component').then((m) => m.SettingsPageComponent)
	},
	{
		path: '',
		pathMatch: 'full',
		redirectTo: 'route-selector'
	},
	{
		path: '**',
		redirectTo: 'route-selector'
	}
];
