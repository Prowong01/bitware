import { Component, EventEmitter, Input, Output, signal, WritableSignal } from '@angular/core';
import { ProductResponseModel } from '../../../../core/models/product/product-model';
import { ProductService } from '../../../../core/services/api/product.service';
import { ErrorService } from '../../../../core/services/error.service';
import { ProductShowcase } from '../../../../shared/components/ui-elements/product-showcase/product-showcase';
import { CommunicationService } from '../../../../core/services/communication.service';

@Component({
	selector: 'app-sign-up-four',
	imports: [ProductShowcase],
	templateUrl: './sign-up-four.html',
	styleUrl: './sign-up-four.scss',
})
export class SignUpFour {
	// ==================== Inputs ====================
	@Input() products: WritableSignal<ProductResponseModel[]> = signal([]);

	// ==================== Outputs ====================
	@Output() nextStep = new EventEmitter<ProductResponseModel>();

	// ==================== Data & State / Data Maps ====================
	countryCode: string = 'MY';

	constructor(
		private productService: ProductService,
		private errorService: ErrorService,
		private communicationService: CommunicationService
	) {}

	// ==================== Lifecycle ====================
	ngOnInit(): void {
		if (window.sessionStorage.getItem('products')) {
			this.products.set(JSON.parse(window.sessionStorage.getItem('products') || '[]'));
		} else {
			this.getProducts();
		}

		this.communicationService.passIsProductSignUpPage(true);
	}

	ngOnDestroy(): void {
		this.communicationService.passIsProductSignUpPage(false);
	}

	// ==================== Data Fetching ====================
	getProducts() {
		this.productService.getProducts(this.countryCode).subscribe({
			next: (products) => {
				this.products.set(products);
				window.sessionStorage.setItem('products', JSON.stringify(products));
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Action Handlers ====================
	selectProduct(product: ProductResponseModel) {
		this.nextStep.emit(product);
	}
}
