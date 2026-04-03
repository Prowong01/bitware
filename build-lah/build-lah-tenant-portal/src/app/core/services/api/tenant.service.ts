import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import {
	CompanyProfileResponseModel,
	DocumentPrefixSettingsResponseModel,
	TenantDropdownModel,
	UpdateCompanyProfileRequestModel,
	UpdateDocumentPrefixSettingsRequestModel,
} from '../../models/tenant/tenant-model';
import { StandardResponseModel } from '../../models/base.model';

@Injectable({
	providedIn: 'root',
})
export class TenantService {
	private route = environment.apiServer;

	constructor(private http: HttpClient) {}

	getTenantDropdown(): Observable<TenantDropdownModel[]> {
		return this.http
			.get<StandardResponseModel<TenantDropdownModel[]>>(`${this.route}/dropdown`)
			.pipe(map((response) => response.result));
	}

	getAllUsers(): Observable<TenantDropdownModel[]> {
		return this.http
			.get<StandardResponseModel<TenantDropdownModel[]>>(`${this.route}/users/all`)
			.pipe(map((response) => response.result));
	}

	getCompanyProfile(): Observable<CompanyProfileResponseModel> {
		return this.http
			.get<StandardResponseModel<CompanyProfileResponseModel>>(`${this.route}/company-profile`)
			.pipe(map((response) => response.result));
	}

	updateCompanyProfile(
		model: UpdateCompanyProfileRequestModel
	): Observable<CompanyProfileResponseModel> {
		return this.http
			.put<StandardResponseModel<CompanyProfileResponseModel>>(
				`${this.route}/company-profile`,
				model
			)
			.pipe(map((response) => response.result));
	}
}
