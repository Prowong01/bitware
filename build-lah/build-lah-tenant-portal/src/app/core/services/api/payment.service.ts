import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import {
	ClientInvoiceResponseModel,
	ClientPaymentResponseModel,
	CreateClientPaymentRequestModel,
	CreatePaymentTermRequestModel,
	CreateVendorInvoiceRequestModel,
	CreateVendorPaymentRequestModel,
	GetClientCollectionsRequestModel,
	GetClientInvoicesRequestModel,
	GetClientPaymentsRequestModel,
	GetVendorInvoicesRequestModel,
	GetVendorPaymentsListingRequestModel,
	VendorPaymentListingResponseModel,
	PaymentTermListingResponseModel,
	PaymentTermResponseModel,
	PortfolioDashboardResponseModel,
	ProfitMarginDetailResponseModel,
	ProjectPaymentDashboardResponseModel,
	StatementOfAccountResponseModel,
	UpdateClientInvoiceRequestModel,
	UpdateCostEstimateRequestModel,
	UpdatePaymentTermRequestModel,
	UpdateVendorInvoiceRequestModel,
	UpdateVendorPaymentRequestModel,
	VendorInvoiceResponseModel,
	VendorPaymentResponseModel,
	VoidInvoiceRequestModel,
	CreateClientInvoiceRequestModel,
	ClientInvoiceListingResponseModel,
	ClientPaymentListingResponseModel,
	VendorInvoiceListingResponseModel,
	ClientCollectionListingResponseModel,
	GetPortfolioVendorPaymentsRequestModel,
	PortfolioVendorPaymentListingResponseModel,
	NextInvoiceStageResponseModel,
	VoidPaymentRequestModel,
	GetVendorInvoicesByVendorIdRequestModel,
} from '../../models/payment/payment-model';
import { map, Observable } from 'rxjs';
import { ListingModel, StandardResponseModel } from '../../models/base.model';
import { convertModelToFormData, convertModelToHttpParams } from '../../utils/params-util';

@Injectable({
	providedIn: 'root',
})
export class PaymentService {
	private route = environment.apiServer + '/payment';

	constructor(private http: HttpClient) {}

	getPaymentTerms(): Observable<PaymentTermListingResponseModel[]> {
		return this.http
			.get<StandardResponseModel<PaymentTermListingResponseModel[]>>(this.route + '/terms')
			.pipe(map((response) => response.result));
	}

	createPaymentTerm(model: CreatePaymentTermRequestModel): Observable<PaymentTermResponseModel> {
		return this.http
			.post<StandardResponseModel<PaymentTermResponseModel>>(this.route + '/terms', model)
			.pipe(map((response) => response.result));
	}

	updatePaymentTerm(
		id: string,
		model: UpdatePaymentTermRequestModel
	): Observable<PaymentTermResponseModel> {
		return this.http
			.put<StandardResponseModel<PaymentTermResponseModel>>(this.route + '/terms/' + id, model)
			.pipe(map((response) => response.result));
	}

	getPaymentTermById(id: string): Observable<PaymentTermResponseModel> {
		return this.http
			.get<StandardResponseModel<PaymentTermResponseModel>>(this.route + '/terms/' + id)
			.pipe(map((response) => response.result));
	}

	deletePaymentTerm(id: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(this.route + '/terms/' + id)
			.pipe(map((response) => response.result));
	}

	duplicatePaymentTerm(id: string): Observable<PaymentTermResponseModel> {
		return this.http
			.post<StandardResponseModel<PaymentTermResponseModel>>(
				this.route + '/terms/' + id + '/duplicate',
				{}
			)
			.pipe(map((response) => response.result));
	}

	getNextInvoiceStage(projectId: string): Observable<NextInvoiceStageResponseModel> {
		return this.http
			.get<StandardResponseModel<NextInvoiceStageResponseModel>>(
				`${this.route}/projects/${projectId}/next-invoice-stage`
			)
			.pipe(map((response) => response.result));
	}

	createClientInvoice(
		projectId: string,
		model: CreateClientInvoiceRequestModel
	): Observable<ClientInvoiceResponseModel> {
		return this.http
			.post<StandardResponseModel<ClientInvoiceResponseModel>>(
				`${this.route}/projects/${projectId}/invoices`,
				model
			)
			.pipe(map((response) => response.result));
	}

	getClientInvoiceById(
		projectId: string,
		invoiceId: string
	): Observable<ClientInvoiceResponseModel> {
		return this.http
			.get<StandardResponseModel<ClientInvoiceResponseModel>>(
				`${this.route}/projects/${projectId}/invoices/${invoiceId}`
			)
			.pipe(map((response) => response.result));
	}

	getClientInvoiceListingByProject(
		projectId: string,
		model: GetClientInvoicesRequestModel
	): Observable<ListingModel<ClientInvoiceListingResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<ClientInvoiceListingResponseModel>>>(
				`${this.route}/projects/${projectId}/invoices`,
				{ params }
			)
			.pipe(map((response) => response.result));
	}

	updateDraftInvoice(
		projectId: string,
		invoiceId: string,
		model: UpdateClientInvoiceRequestModel
	): Observable<ClientInvoiceResponseModel> {
		return this.http
			.put<StandardResponseModel<ClientInvoiceResponseModel>>(
				`${this.route}/projects/${projectId}/invoices/${invoiceId}`,
				model
			)
			.pipe(map((response) => response.result));
	}

	issueInvoice(projectId: string, invoiceId: string): Observable<ClientInvoiceResponseModel> {
		return this.http
			.post<StandardResponseModel<ClientInvoiceResponseModel>>(
				`${this.route}/projects/${projectId}/invoices/${invoiceId}/issue`,
				{}
			)
			.pipe(map((response) => response.result));
	}

	voidClientInvoice(
		projectId: string,
		invoiceId: string,
		model: VoidInvoiceRequestModel
	): Observable<ClientInvoiceResponseModel> {
		return this.http
			.post<StandardResponseModel<ClientInvoiceResponseModel>>(
				`${this.route}/projects/${projectId}/invoices/${invoiceId}/void`,
				model
			)
			.pipe(map((response) => response.result));
	}

	createClientPayment(
		projectId: string,
		invoiceId: string,
		model: CreateClientPaymentRequestModel
	): Observable<ClientPaymentResponseModel> {
		const formData = convertModelToFormData(model);

		return this.http
			.post<StandardResponseModel<ClientPaymentResponseModel>>(
				`${this.route}/projects/${projectId}/invoices/${invoiceId}/payments`,
				formData
			)
			.pipe(map((response) => response.result));
	}

	getClientPaymentById(
		projectId: string,
		invoiceId: string,
		paymentId: string
	): Observable<ClientPaymentResponseModel> {
		return this.http
			.get<StandardResponseModel<ClientPaymentResponseModel>>(
				`${this.route}/projects/${projectId}/invoices/${invoiceId}/payments/${paymentId}`
			)
			.pipe(map((response) => response.result));
	}

	getClientPaymentListingByInvoiceId(
		projectId: string,
		invoiceId: string,
		model: GetClientPaymentsRequestModel
	): Observable<ListingModel<ClientPaymentListingResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<ClientPaymentListingResponseModel>>>(
				`${this.route}/projects/${projectId}/invoices/${invoiceId}/payments`,
				{ params }
			)
			.pipe(map((response) => response.result));
	}

	voidClientPayment(
		projectId: string,
		invoiceId: string,
		paymentId: string,
		model: VoidPaymentRequestModel
	): Observable<ClientPaymentResponseModel> {
		return this.http
			.post<StandardResponseModel<ClientPaymentResponseModel>>(
				`${this.route}/projects/${projectId}/invoices/${invoiceId}/payments/${paymentId}/void`,
				model
			)
			.pipe(map((response) => response.result));
	}

	getStatementOfAccount(projectId: string): Observable<StatementOfAccountResponseModel> {
		return this.http
			.get<StandardResponseModel<StatementOfAccountResponseModel>>(
				`${this.route}/projects/${projectId}/soa`
			)
			.pipe(map((response) => response.result));
	}

	exportStatementOfAccountPdf(projectId: string): Observable<File> {
		return this.http
			.get(`${this.route}/projects/${projectId}/soa/pdf`, {
				responseType: 'blob',
			})
			.pipe(map((response) => response as File));
	}

	createVendorInvoice(
		projectId: string,
		model: CreateVendorInvoiceRequestModel
	): Observable<VendorInvoiceResponseModel> {
		const formData = convertModelToFormData(model);

		return this.http
			.post<StandardResponseModel<VendorInvoiceResponseModel>>(
				`${this.route}/projects/${projectId}/vendor-invoices`,
				formData
			)
			.pipe(map((response) => response.result));
	}

	getVendorInvoiceById(
		projectId: string,
		invoiceId: string
	): Observable<VendorInvoiceResponseModel> {
		return this.http
			.get<StandardResponseModel<VendorInvoiceResponseModel>>(
				`${this.route}/projects/${projectId}/vendor-invoices/${invoiceId}`
			)
			.pipe(map((response) => response.result));
	}

	getAllVendorInvoices(
		projectId: string,
		model: GetVendorInvoicesRequestModel
	): Observable<ListingModel<VendorInvoiceListingResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<VendorInvoiceListingResponseModel>>>(
				`${this.route}/projects/${projectId}/vendor-invoices`,
				{ params }
			)
			.pipe(map((response) => response.result));
	}

	getVendorInvoicesByVendorId(model: GetVendorInvoicesByVendorIdRequestModel): Observable<ListingModel<VendorInvoiceListingResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<VendorInvoiceListingResponseModel>>>(
				`${this.route}/vendor-invoices`,
				{ params }
			)
			.pipe(map((response) => response.result));
	}

	updateVendorInvoice(
		projectId: string,
		invoiceId: string,
		model: UpdateVendorInvoiceRequestModel
	): Observable<VendorInvoiceResponseModel> {
		const formData = convertModelToFormData(model);

		return this.http
			.put<StandardResponseModel<VendorInvoiceResponseModel>>(
				`${this.route}/projects/${projectId}/vendor-invoices/${invoiceId}`,
				formData
			)
			.pipe(map((response) => response.result));
	}

	issueVendorInvoice(projectId: string, invoiceId: string): Observable<VendorInvoiceResponseModel> {
		return this.http
			.post<StandardResponseModel<VendorInvoiceResponseModel>>(
				`${this.route}/projects/${projectId}/vendor-invoices/${invoiceId}/issue`,
				{}
			)
			.pipe(map((response) => response.result));
	}

	voidVendorInvoice(
		projectId: string,
		invoiceId: string,
		model: VoidInvoiceRequestModel
	): Observable<VendorInvoiceResponseModel> {
		return this.http
			.post<StandardResponseModel<VendorInvoiceResponseModel>>(
				`${this.route}/projects/${projectId}/vendor-invoices/${invoiceId}/void`,
				model
			)
			.pipe(map((response) => response.result));
	}

	createVendorPayment(
		projectId: string,
		invoiceId: string,
		model: CreateVendorPaymentRequestModel
	): Observable<VendorPaymentResponseModel> {
		const formData = convertModelToFormData(model);
		return this.http
			.post<StandardResponseModel<VendorPaymentResponseModel>>(
				`${this.route}/projects/${projectId}/vendor-invoices/${invoiceId}/payments`,
				formData
			)
			.pipe(map((response) => response.result));
	}

	getVendorPaymentById(
		projectId: string,
		invoiceId: string,
		paymentId: string
	): Observable<VendorPaymentResponseModel> {
		return this.http
			.get<StandardResponseModel<VendorPaymentResponseModel>>(
				`${this.route}/projects/${projectId}/vendor-invoices/${invoiceId}/payments/${paymentId}`
			)
			.pipe(map((response) => response.result));
	}

	getAllVendorPayments(
		projectId: string,
		invoiceId: string,
		model: GetVendorPaymentsListingRequestModel
	): Observable<ListingModel<VendorPaymentListingResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<VendorPaymentListingResponseModel>>>(
				`${this.route}/projects/${projectId}/vendor-invoices/${invoiceId}/payments`,
				{ params }
			)
			.pipe(map((response) => response.result));
	}

	voidVendorPayment(
		projectId: string,
		invoiceId: string,
		paymentId: string,
		model: VoidPaymentRequestModel
	): Observable<VendorPaymentResponseModel> {
		return this.http
			.post<StandardResponseModel<VendorPaymentResponseModel>>(
				`${this.route}/projects/${projectId}/vendor-invoices/${invoiceId}/payments/${paymentId}/void`,
				model
			)
			.pipe(map((response) => response.result));
	}

	getPortfolioDashboard(): Observable<PortfolioDashboardResponseModel> {
		return this.http
			.get<StandardResponseModel<PortfolioDashboardResponseModel>>(`${this.route}/portfolio`)
			.pipe(map((response) => response.result));
	}

	getPortfolioDashboardForUser(userId: string): Observable<PortfolioDashboardResponseModel> {
		return this.http
			.get<StandardResponseModel<PortfolioDashboardResponseModel>>(
				`${this.route}/portfolio/user/${userId}`
			)
			.pipe(map((response) => response.result));
	}

	getProjectPaymentDashboard(projectId: string): Observable<ProjectPaymentDashboardResponseModel> {
		return this.http
			.get<StandardResponseModel<ProjectPaymentDashboardResponseModel>>(
				`${this.route}/projects/${projectId}/dashboard`
			)
			.pipe(map((response) => response.result));
	}

	getProjectPaymentDashboardForUser(
		projectId: string,
		userId: string
	): Observable<ProjectPaymentDashboardResponseModel> {
		return this.http
			.get<StandardResponseModel<ProjectPaymentDashboardResponseModel>>(
				`${this.route}/projects/${projectId}/dashboard/user/${userId}`
			)
			.pipe(map((response) => response.result));
	}

	getProfitMarginDetails(projectId: string): Observable<ProfitMarginDetailResponseModel> {
		return this.http
			.get<StandardResponseModel<ProfitMarginDetailResponseModel>>(
				`${this.route}/projects/${projectId}/profit-margin`
			)
			.pipe(map((response) => response.result));
	}

	updateCategoryCostEstimate(
		projectId: string,
		categoryId: string,
		model: UpdateCostEstimateRequestModel
	): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(
				`${this.route}/projects/${projectId}/categories/${categoryId}/cost-estimate`,
				model
			)
			.pipe(map((response) => response.result));
	}

	getClientCollectionListing(
		model: GetClientCollectionsRequestModel
	): Observable<ListingModel<ClientCollectionListingResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<ClientCollectionListingResponseModel>>>(
				`${this.route}/portfolio/client-collections`,
				{ params }
			)
			.pipe(map((response) => response.result));
	}

	getPortfolioVendorPaymentListing(
		model: GetPortfolioVendorPaymentsRequestModel
	): Observable<ListingModel<PortfolioVendorPaymentListingResponseModel>> {
		const params = convertModelToHttpParams(model);
		return this.http
			.get<StandardResponseModel<ListingModel<PortfolioVendorPaymentListingResponseModel>>>(
				`${this.route}/portfolio/vendor-payments`,
				{ params }
			)
			.pipe(map((response) => response.result));
	}

	exportClientCollectionListing(model: GetClientCollectionsRequestModel): Observable<File> {
		const params = convertModelToHttpParams(model);
		return this.http
			.get(`${this.route}/portfolio/client-collections/export`, {
				params,
				responseType: 'blob',
			})
			.pipe(map((response) => response as File));
	}

	exportVendorPaymentListing(model: GetVendorPaymentsListingRequestModel): Observable<File> {
		const params = convertModelToHttpParams(model);
		return this.http
			.get(`${this.route}/portfolio/vendor-payments/export`, {
				params,
				responseType: 'blob',
			})
			.pipe(map((response) => response as File));
	}

	exportPortfolioDashboard(): Observable<File> {
		return this.http
			.get(`${this.route}/portfolio/export`, {
				responseType: 'blob',
			})
			.pipe(map((response) => response as File));
	}

	exportProjectPaymentDashboard(projectId: string): Observable<File> {
		return this.http
			.get(`${this.route}/projects/${projectId}/export`, {
				responseType: 'blob',
			})
			.pipe(map((response) => response as File));
	}

	getCurrentActiveClientInvoice(projectId: string): Observable<ClientInvoiceResponseModel> {
		return this.http
			.get<StandardResponseModel<ClientInvoiceResponseModel>>(
				`${this.route}/projects/${projectId}/invoices/current`,
				{}
			)
			.pipe(map((response) => response.result));
	}

	getCurrentActiveVendorInvoice(projectId: string): Observable<VendorInvoiceResponseModel> {
		return this.http
			.get<StandardResponseModel<VendorInvoiceResponseModel>>(
				`${this.route}/projects/${projectId}/vendor-invoices/current`,
				{}
			)
			.pipe(map((response) => response.result));
	}
}
