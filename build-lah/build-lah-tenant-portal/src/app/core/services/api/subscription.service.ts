import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { StandardResponseModel } from '../../models/base.model';

@Injectable({
	providedIn: 'root',
})
export class SubscriptionService {
	private route = environment.apiServer + '/subscription';

	constructor(private http: HttpClient) {}

	deactivateSubscription(): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(this.route + '/deactivate', {})
			.pipe(map((response) => response.result));
	}

	reactivateSubscription(): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(this.route + '/reactivate', {})
			.pipe(map((response) => response.result));
	}

	renewSubscription(): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(this.route + '/renew', {})
			.pipe(map((response) => response.result));
	}
}
