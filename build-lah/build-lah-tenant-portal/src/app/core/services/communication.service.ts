import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { Language } from '../models/enum';
import { UserProfile } from '../models/user/user-profile';

@Injectable({
	providedIn: 'root',
})
export class CommunicationService {
	private currentLanguageSubject = new BehaviorSubject<Language>(Language.English);
	private currentUserProfileSubject = new BehaviorSubject<UserProfile>(null);
	private currentMenuItemSubject = new BehaviorSubject<string>(null);
	private isFullScreenLoadingSubject = new BehaviorSubject<boolean>(false);
	private isProductSignUpPageSubject = new BehaviorSubject<boolean>(false);
	private activeProjectsChangedSubject = new Subject<void>();

	currentLanguage$: Observable<Language> = this.currentLanguageSubject.asObservable();
	currentUserProfile$: Observable<UserProfile> = this.currentUserProfileSubject.asObservable();
	currentMenuItem$: Observable<string> = this.currentMenuItemSubject.asObservable();
	isFullScreenLoading$: Observable<boolean> = this.isFullScreenLoadingSubject.asObservable();
	isProductSignUpPage$: Observable<boolean> = this.isProductSignUpPageSubject.asObservable();
	activeProjectsChanged$: Observable<void> = this.activeProjectsChangedSubject.asObservable();

	passCurrentLanguage(language: Language) {
		this.currentLanguageSubject.next(language);
	}

	passCurrentUserProfile(userProfile: UserProfile | null) {
		this.currentUserProfileSubject.next(userProfile);
	}

	passCurrentMenuItem(menuItem: string) {
		this.currentMenuItemSubject.next(menuItem);
	}

	passFullScreenLoading(show: boolean) {
		this.isFullScreenLoadingSubject.next(show);
	}

	passIsProductSignUpPage(isProductSignUpPage: boolean) {
		this.isProductSignUpPageSubject.next(isProductSignUpPage);
	}

	notifyActiveProjectsChanged() {
		this.activeProjectsChangedSubject.next();
	}
}
