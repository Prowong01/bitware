import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VoidClientPayment } from './void-client-payment';

describe('VoidClientPayment', () => {
	let component: VoidClientPayment;
	let fixture: ComponentFixture<VoidClientPayment>;
	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [VoidClientPayment],
		}).compileComponents();

		fixture = TestBed.createComponent(VoidClientPayment);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
