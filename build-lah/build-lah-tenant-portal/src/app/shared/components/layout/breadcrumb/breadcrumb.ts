import { Component, Input } from '@angular/core';
import { BreadcrumbItemModel } from '../../../../core/models/ui/breadcrumb';
import { RouterLink } from '@angular/router';

@Component({
	selector: 'app-breadcrumb',
	imports: [RouterLink],
	templateUrl: './breadcrumb.html',
	styleUrl: './breadcrumb.scss',
})
export class Breadcrumb {
	@Input() items: BreadcrumbItemModel[] = [];
}
