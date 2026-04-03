import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { BehaviorSubject, map, Observable, of } from 'rxjs';
import { StorageService } from '../storage.service';
import { HttpClient } from '@angular/common/http';
import { UpdateUserProfileRequestModel, UserProfile } from '../../models/user/user-profile';
import { StandardResponseModel } from '../../models/base.model';
import { CommunicationService } from '../communication.service';

@Injectable({
	providedIn: 'root',
})
export class AccountService {
	private route = environment.apiServer;

	isCollapsed: BehaviorSubject<boolean> = new BehaviorSubject(false);

	constructor(
		private http: HttpClient,
		private storageService: StorageService,
		private communicationService: CommunicationService
	) {}

	getUserprofile(reload = false): Observable<UserProfile> {
		let userProfile;
		this.communicationService.currentUserProfile$.subscribe((userProfile) => {
			userProfile = userProfile;
		});

		if (!reload && userProfile) {
			return of(userProfile);
		}

		return this.http.get(this.route + '/' + this.storageService.userId).pipe(
			map((response: StandardResponseModel<UserProfile>) => {
				this.communicationService.passCurrentUserProfile(response.result);
				return response.result;
			})
		);
	}

	updateUserProfile(model: UpdateUserProfileRequestModel): Observable<UserProfile> {
		return this.http.put(this.route + '/' + this.storageService.userId, model).pipe(
			map((response: StandardResponseModel<UserProfile>) => {
				this.communicationService.passCurrentUserProfile(response.result);
				return response.result;
			})
		);
	}
}
