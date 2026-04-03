import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuotationAccordion } from './quotation-accordion';

describe('QuotationAccordion', () => {
	let component: QuotationAccordion;
	let fixture: ComponentFixture<QuotationAccordion>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [QuotationAccordion],
		}).compileComponents();

		fixture = TestBed.createComponent(QuotationAccordion);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
