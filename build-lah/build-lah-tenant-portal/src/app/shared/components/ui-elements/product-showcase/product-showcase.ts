import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ProductResponseModel } from '../../../../core/models/product/product-model';
import { Button } from '../button/button';

@Component({
	selector: 'app-product-showcase',
	imports: [Button],
	templateUrl: './product-showcase.html',
	styleUrl: './product-showcase.scss',
})
export class ProductShowcase {
	@Input() product: ProductResponseModel = {} as ProductResponseModel;
	@Output() select = new EventEmitter<ProductResponseModel>();

	// demo feature
	features: string[] = [
		'Lorem ipsum dolor sit amet consectetur. Lorem risus.',
		'Lorem ipsum dolor sit amet consectetur. Lorem risus.',
		'Lorem ipsum dolor sit amet consectetur. Lorem risus.',
		'Lorem ipsum dolor sit amet consectetur. Lorem risus.',
		'Lorem ipsum dolor sit amet consectetur. Lorem risus.',
		'Lorem ipsum dolor sit amet consectetur. Lorem risus.',
	];

	onSubscribe() {
		this.select.emit(this.product);
	}
}
