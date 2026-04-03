import { Injectable } from '@angular/core';
import { map, Observable, shareReplay } from 'rxjs';
import { BreakpointObserver } from '@angular/cdk/layout';

@Injectable({
	providedIn: 'root',
})
export class BreakpointService {
	isSm$: Observable<boolean>;
	isMd$: Observable<boolean>;
	isLg$: Observable<boolean>;
	isXl$: Observable<boolean>;

	constructor(private breakpointObserver: BreakpointObserver) {
		this.isSm$ = this.breakpointObserver.observe('(max-width: 640px)').pipe(
			map((result) => result.matches),
			shareReplay(1)
		);

		this.isMd$ = this.breakpointObserver.observe('(max-width: 768px)').pipe(
			map((result) => result.matches),
			shareReplay(1)
		);

		this.isLg$ = this.breakpointObserver.observe('(max-width: 1024px)').pipe(
			map((result) => result.matches),
			shareReplay(1)
		);

		this.isXl$ = this.breakpointObserver.observe('(max-width: 1280px)').pipe(
			map((result) => result.matches),
			shareReplay(1)
		);
	}
}
