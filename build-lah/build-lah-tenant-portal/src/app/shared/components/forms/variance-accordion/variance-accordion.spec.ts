import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VarianceAccordion } from './variance-accordion';

describe('VarianceAccordion', () => {
	let component: VarianceAccordion;
	let fixture: ComponentFixture<VarianceAccordion>;
	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [VarianceAccordion],
		}).compileComponents();

		fixture = TestBed.createComponent(VarianceAccordion);
		component = fixture.componentInstance;
		await fixture.whenStable();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
