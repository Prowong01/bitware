import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { StandardResponseModel } from '../../models/base.model';
import { ProductResponseModel } from '../../models/product/product-model';

@Injectable({
	providedIn: 'root',
})
export class ProductService {
	private route = environment.apiServer + '/product';

	constructor(private http: HttpClient) {}

	getProducts(countryCode: string): Observable<ProductResponseModel[]> {
		return this.http
			.get<StandardResponseModel<ProductResponseModel[]>>(
				`${this.route}?countryCode=${countryCode}`
			)
			.pipe(map((response) => response.result));
	}
}
