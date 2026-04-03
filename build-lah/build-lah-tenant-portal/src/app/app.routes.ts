import { importProvidersFrom } from '@angular/core';
import { provideRouter, Routes, withComponentInputBinding } from '@angular/router';
import { loginGuard } from './core/guards/login-guard';
import { Layout } from './layouts/layout/layout';
import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { roleGuard } from './core/guards/role-guard';
import { authGuard } from './core/guards/auth-guard';
import { saveWarningGuard } from './core/guards/save-warning-guard';

export const routes: Routes = [
	{
		path: '',
		redirectTo: 'dashboard',
		pathMatch: 'full',
	},
	{
		path: '',
		component: Layout,
		children: [
			{
				path: 'dashboard',
				loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
			},
			{
				path: 'calendar',
				loadComponent: () => import('./pages/calendar/calendar').then((m) => m.Calendar),
			},
			{
				path: 'leads-quotations',
				loadComponent: () =>
					import('./pages/leads-and-quotations/leads-and-quotations').then(
						(m) => m.LeadsAndQuotations
					),
			},
			{
				path: 'leads-quotations/add-quotation',
				canDeactivate: [saveWarningGuard],
				loadComponent: () =>
					import('./pages/leads-and-quotations/add-quotation/add-quotation').then(
						(m) => m.AddQuotation
					),
			},
			{
				path: 'leads-quotations/:id',
				loadComponent: () =>
					import('./pages/leads-and-quotations/lead-details/lead-details').then(
						(m) => m.LeadDetails
					),
			},
			{
				path: 'leads-quotations/:id/add-quotation',
				canDeactivate: [saveWarningGuard],
				loadComponent: () =>
					import('./pages/leads-and-quotations/add-quotation/add-quotation').then(
						(m) => m.AddQuotation
					),
			},
			{
				path: 'leads-quotations/:id/add-quotation/:quotationId',
				canDeactivate: [saveWarningGuard],
				loadComponent: () =>
					import('./pages/leads-and-quotations/add-quotation/add-quotation').then(
						(m) => m.AddQuotation
					),
			},
			{
				path: 'projects',
				loadComponent: () => import('./pages/projects/projects').then((m) => m.Projects),
			},
			{
				path: 'projects/:id',
				loadComponent: () =>
					import('./pages/projects/project-details/project-details').then((m) => m.ProjectDetails),
			},
			{
				path: 'projects/:id/tasks',
				loadComponent: () =>
					import('./pages/projects/project-details/project-details').then((m) => m.ProjectDetails),
			},
			{
				path: 'projects/:id/client-management',
				loadComponent: () =>
					import('./pages/projects/project-details/project-details').then((m) => m.ProjectDetails),
			},
			{
				path: 'projects/:id/files',
				loadComponent: () =>
					import('./pages/projects/project-details/project-details').then((m) => m.ProjectDetails),
			},
			{
				path: 'projects/:id/edit-project',
				loadComponent: () =>
					import('./pages/projects/edit-project/edit-project').then((m) => m.EditProject),
			},
			{
				path: 'projects/:id/edit-project/payment-timeline',
				loadComponent: () =>
					import('./pages/projects/edit-project/edit-project').then((m) => m.EditProject),
			},
			{
				path: 'projects/:id/construction-progress',
				loadComponent: () =>
					import('./pages/projects/construction-progress/construction-progress').then(
						(m) => m.ConstructionProgress
					),
			},
			{
				path: 'projects/:id/add-handover-form',
				loadComponent: () =>
					import('./pages/projects/add-handover/add-handover').then((m) => m.AddHandover),
			},
			{
				path: 'projects/:id/handover-form/:handoverFormId',
				loadComponent: () =>
					import('./pages/projects/handover-details/handover-details').then(
						(m) => m.HandoverDetails
					),
			},
			{
				path: 'projects/:id/add-warranty-form',
				loadComponent: () =>
					import('./pages/projects/add-warranty/add-warranty').then((m) => m.AddWarranty),
			},
			{
				path: 'projects/:id/warranty-form/:warrantyFormId',
				loadComponent: () =>
					import('./pages/projects/warranty-details/warranty-details').then(
						(m) => m.WarrantyDetails
					),
			},
			{
				path: 'projects/:id/add-site-update-form',
				loadComponent: () =>
					import('./pages/projects/add-site-update/add-site-update').then((m) => m.AddSiteUpdate),
			},
			{
				path: 'projects/:id/site-update-form/:siteUpdateFormId',
				loadComponent: () =>
					import('./pages/projects/site-update-details/site-update-details').then(
						(m) => m.SiteUpdateDetails
					),
			},
			{
				path: 'projects/:id/add-defect-checklist',
				loadComponent: () =>
					import('./pages/projects/add-defect-checklist/add-defect-checklist').then(
						(m) => m.AddDefectChecklist
					),
			},
			{
				path: 'projects/:id/add-defect-checklist/:defectChecklistFormId',
				loadComponent: () =>
					import('./pages/projects/add-defect-checklist/add-defect-checklist').then(
						(m) => m.AddDefectChecklist
					),
			},
			{
				path: 'projects/:id/defect-checklist/:defectChecklistFormId',
				loadComponent: () =>
					import('./pages/projects/defect-checklist-details/defect-checklist-details').then(
						(m) => m.DefectChecklistDetails
					),
			},
			{
				path: 'payments',
				loadComponent: () => import('./pages/payment/payment').then((m) => m.Payment),
			},
			{
				path: 'payments/client-collections',
				loadComponent: () => import('./pages/payment/payment').then((m) => m.Payment),
			},
			{
				path: 'payments/vendor-payments',
				loadComponent: () => import('./pages/payment/payment').then((m) => m.Payment),
			},
			{
				path: 'payments/create-client-payment',
				loadComponent: () =>
					import('./pages/payment/create-client-payment/create-client-payment').then(
						(m) => m.CreateClientPayment
					),
			},
			{
				path: 'payments/create-vendor-payment',
				loadComponent: () =>
					import('./pages/payment/create-vendor-payment/create-vendor-payment').then(
						(m) => m.CreateVendorPayment
					),
			},
			{
				path: 'payments/create-client-invoice',
				loadComponent: () =>
					import('./pages/payment/create-client-invoice/create-client-invoice').then(
						(m) => m.CreateClientInvoice
					),
			},
			{
				path: 'payments/create-vendor-invoice',
				loadComponent: () =>
					import('./pages/payment/create-vendor-invoice/create-vendor-invoice').then(
						(m) => m.CreateVendorInvoice
					),
			},
			{
				path: 'payments/:projectId',
				loadComponent: () =>
					import('./pages/payment/payment-details/payment-details').then((m) => m.PaymentDetails),
			},
			{
				path: 'payments/:projectId/quotation',
				loadComponent: () =>
					import('./pages/payment/payment-details/payment-details').then((m) => m.PaymentDetails),
			},
			{
				path: 'payments/:projectId/variance-orders',
				loadComponent: () =>
					import('./pages/payment/payment-details/payment-details').then((m) => m.PaymentDetails),
			},
			{
				path: 'payments/:projectId/client-invoices',
				loadComponent: () =>
					import('./pages/payment/payment-details/payment-details').then((m) => m.PaymentDetails),
			},
			{
				path: 'payments/:projectId/vendor-invoices',
				loadComponent: () =>
					import('./pages/payment/payment-details/payment-details').then((m) => m.PaymentDetails),
			},
			{
				path: 'payments/:projectId/create-client-payment',
				loadComponent: () =>
					import('./pages/payment/create-client-payment/create-client-payment').then(
						(m) => m.CreateClientPayment
					),
			},
			{
				path: 'payments/:projectId/create-vendor-payment',
				loadComponent: () =>
					import('./pages/payment/create-vendor-payment/create-vendor-payment').then(
						(m) => m.CreateVendorPayment
					),
			},
			{
				path: 'payments/:projectId/create-client-invoice',
				loadComponent: () =>
					import('./pages/payment/create-client-invoice/create-client-invoice').then(
						(m) => m.CreateClientInvoice
					),
			},
			{
				path: 'payments/:projectId/create-client-invoice/:invoiceId',
				loadComponent: () =>
					import('./pages/payment/create-client-invoice/create-client-invoice').then(
						(m) => m.CreateClientInvoice
					),
			},
			{
				path: 'payments/:projectId/create-vendor-invoice',
				loadComponent: () =>
					import('./pages/payment/create-vendor-invoice/create-vendor-invoice').then(
						(m) => m.CreateVendorInvoice
					),
			},
			{
				path: 'payments/:projectId/create-vendor-invoice/:invoiceId',
				loadComponent: () =>
					import('./pages/payment/create-vendor-invoice/create-vendor-invoice').then(
						(m) => m.CreateVendorInvoice
					),
			},
			{
				path: 'payments/:projectId/client-invoices/:invoiceId',
				loadComponent: () =>
					import('./pages/payment/client-invoice-details/client-invoice-details').then(
						(m) => m.ClientInvoiceDetails
					),
			},
			{
				path: 'payments/:projectId/client-invoices/:invoiceId/create-client-payment',
				loadComponent: () =>
					import('./pages/payment/create-client-payment/create-client-payment').then(
						(m) => m.CreateClientPayment
					),
			},
			{
				path: 'payments/:projectId/vendor-invoices/:invoiceId',
				loadComponent: () =>
					import('./pages/payment/vendor-invoice-details/vendor-invoice-details').then(
						(m) => m.VendorInvoiceDetails
					),
			},
			{
				path: 'payments/:projectId/vendor-invoices/:invoiceId/create-vendor-payment',
				loadComponent: () =>
					import('./pages/payment/create-vendor-payment/create-vendor-payment').then(
						(m) => m.CreateVendorPayment
					),
			},
			{
				path: 'payments/:projectId/add-variance-order',
				loadComponent: () =>
					import('./pages/payment/add-variance-order/add-variance-order').then(
						(m) => m.AddVarianceOrder
					),
			},
			{
				path: 'payments/:projectId/add-variance-order/:varianceOrderId',
				loadComponent: () =>
					import('./pages/payment/add-variance-order/add-variance-order').then(
						(m) => m.AddVarianceOrder
					),
			},
			{
				path: 'payments/:projectId/variance-orders/:varianceOrderId',
				loadComponent: () =>
					import('./pages/payment/variance-order-details/variance-order-details').then(
						(m) => m.VarianceOrderDetails
					),
			},
			{
				path: 'payments/:projectId/profit-margin-summary',
				loadComponent: () =>
					import('./pages/payment/profit-margin-summary/profit-margin-summary').then(
						(m) => m.ProfitMarginSummary
					),
			},
			{
				path: 'payments/:projectId/statement-of-accounts',
				loadComponent: () =>
					import('./pages/payment/statement-of-accounts/statement-of-accounts').then(
						(m) => m.StatementOfAccounts
					),
			},
			{
				path: 'vendors',
				loadComponent: () => import('./pages/vendor/vendor').then((m) => m.Vendor),
			},
			{
				path: 'vendors/:id',
				loadComponent: () =>
					import('./pages/vendor/vendor-details/vendor-details').then((m) => m.VendorDetails),
			},
			{
				path: 'inventory',
				loadComponent: () => import('./pages/inventory/inventory').then((m) => m.Inventory),
			},
			{
				path: 'user-settings',
				loadComponent: () =>
					import('./pages/user-settings/user-settings').then((m) => m.UserSettings),
			},
			{
				path: 'admin',
				children: [
					{
						path: '',
						redirectTo: 'company-profile',
						pathMatch: 'full',
					},
					{
						path: 'company-profile',
						loadComponent: () =>
							import('./pages/admin/company-profile/company-profile').then((m) => m.CompanyProfile),
					},
					{
						path: 'company-bank',
						loadComponent: () =>
							import('./pages/admin/company-bank/company-bank').then((m) => m.CompanyBank),
					},
					{
						path: 'payment-terms',
						loadComponent: () =>
							import('./pages/admin/payment-terms/payment-terms').then((m) => m.PaymentTerms),
					},
					{
						path: 'admin-settings',
						loadComponent: () =>
							import('./pages/admin/admin-settings/admin-settings').then((m) => m.AdminSettings),
					},
				],
				canActivate: [roleGuard],
			},
		],
		canActivate: [authGuard],
	},
	{
		path: '',
		component: AuthLayout,
		children: [
			{
				path: 'login',
				loadComponent: () => import('./pages/auth/login/login').then((m) => m.Login),
			},
			{
				path: 'forgot-password',
				loadComponent: () =>
					import('./pages/auth/forgot-password/forgot-password').then((m) => m.ForgotPassword),
			},
			{
				path: 'sign-up',
				loadComponent: () => import('./pages/auth/sign-up/sign-up').then((m) => m.SignUp),
			},
			{
				path: 'complete-registration',
				loadComponent: () =>
					import('./pages/auth/complete-registration/complete-registration').then(
						(m) => m.CompleteRegistration
					),
			},
			{
				path: 'account-setup',
				loadComponent: () =>
					import('./pages/auth/account-setup/account-setup').then((m) => m.AccountSetup),
			},
		],
		canActivate: [loginGuard],
	},
	{
		path: '**',
		redirectTo: 'login',
	},
];
