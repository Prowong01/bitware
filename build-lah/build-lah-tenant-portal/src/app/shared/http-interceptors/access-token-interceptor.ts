import { HttpInterceptorFn, HttpParams } from '@angular/common/http';
import { inject } from '@angular/core';
import { StorageService } from '../../core/services/storage.service';
import { environment } from '../../../environments/environment';

export const accessTokenInterceptor: HttpInterceptorFn = (req, next) => {
	const storageService = inject(StorageService);
	let params = new HttpParams({ fromString: req.params.toString() });
	let headers = req.headers;

	if (params.get('noToken')) {
		params = params.delete('noToken');
	} else if (req.url.indexOf(environment.apiServer) != -1 && storageService.accessToken) {
		//params = params.append("accessToken", this.storageService.accessToken);
		headers = headers.set('Authorization', `Bearer ${storageService.accessToken}`);
	}

	// Clone the request and add the Authorization header with the Bearer token.
	req = req.clone({
		params: params,
		headers: headers,
	});

	// Pass the cloned request to the next handler.
	return next(req);
};
