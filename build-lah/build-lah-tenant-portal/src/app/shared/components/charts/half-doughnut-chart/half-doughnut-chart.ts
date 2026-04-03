import { Component, Input, SimpleChanges } from '@angular/core';
import { DoughnutChartData } from '../../../../core/models/ui/doughnut-chart-data';
import { ChartConfiguration, ChartOptions, ChartType } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

import { BaseChartDirective } from 'ng2-charts';

@Component({
	selector: 'app-half-doughnut-chart',
	imports: [BaseChartDirective],
	templateUrl: './half-doughnut-chart.html',
	styleUrl: './half-doughnut-chart.scss',
})
export class HalfDoughnutChart {
	@Input() data: DoughnutChartData = null;
	@Input() isDataLabelEnabled: boolean = false;
	@Input() isPercentageDisplay: boolean = false;

	doughnutChartType: ChartType = 'doughnut';

	doughnutChartData: ChartConfiguration<'doughnut'>['data'] = {
		labels: this.data?.labels,
		datasets: [
			{
				label: '',
				data: this.data?.datasets[0].data,
				backgroundColor: this.data?.datasets[0].backgroundColor,
				borderWidth: 2,
				borderRadius: 9999,
				borderColor: function (context) {
					const bgColor = context.dataset.backgroundColor as string[];
					if (bgColor[context.dataIndex] === 'transparent') {
						return 'transparent';
					}

					return 'black';
				},
			},
		],
	};

	doughnutChartOptions: ChartOptions<'doughnut'> = {
		responsive: true,
		aspectRatio: 2,
		circumference: 180,
		layout: {
			padding: 20,
		},
		rotation: -90,
		cutout: '85%',
		radius: '97.5%',
		plugins: {
			legend: {
				display: false,
			},
			// datalabels: {
			// 	display: function (context) {
			// 		const emptyIndex = Array.from(context.dataset.backgroundColor as any).findIndex(
			// 			(color: string) => color === 'transparent'
			// 		);
			// 		return context.dataIndex !== emptyIndex;
			// 	},
			// 	backgroundColor: '#ECEDFF',
			// 	color: '#3C3FD4',
			// 	borderColor: 'white',
			// 	borderRadius: 9999,
			// 	borderWidth: 1,
			// 	padding: {
			// 		top: 4,
			// 		bottom: 4,
			// 		left: 8,
			// 		right: 8,
			// 	},
			// 	font: {
			// 		family: 'Satoshi',
			// 		size: 14,
			// 		weight: 'bold',
			// 	},
			// 	anchor: 'end',
			// 	align: 'center',
			// 	formatter: (value: number) => {
			// 		return value.toLocaleString();
			// 	},
			// },
			datalabels: {
				display: false,
			},
			tooltip: {
				enabled: true,
				backgroundColor: '#ECEDFF',
				padding: {
					top: 8,
					bottom: 8,
					left: 16,
					right: 16,
				},
				titleFont: {
					family: 'Satoshi',
					size: 14,
					weight: 'bold',
				},
				bodyFont: {
					family: 'Satoshi',
					size: 14,
					weight: 'bold',
				},
				borderColor: 'white',
				borderWidth: 1,
				titleColor: '#606060',
				bodyColor: '#393939',
				displayColors: false,
				caretSize: 0,
				cornerRadius: 10,
			},
		},
	};

	doughnutChartPlugins = this.isDataLabelEnabled ? [ChartDataLabels] : [];

	doughnutChartBgData: ChartConfiguration<'doughnut'>['data'] = {
		labels: [],
		datasets: [
			{
				label: '',
				data: [100],
				backgroundColor: 'black',
				borderWidth: 2,
				borderRadius: 9999,
				borderColor: function (context) {
					const bgColor = context.dataset.backgroundColor as string[];
					if (bgColor[context.dataIndex] === 'transparent') {
						return 'transparent';
					}

					return 'black';
				},
			},
		],
	};

	doughnutChartBgOptions: ChartOptions<'doughnut'> = {
		responsive: true,
		layout: {
			padding: 20,
		},
		aspectRatio: 2,
		circumference: 180,
		cutout: '80%',
		rotation: -90,
		animation: false,
		plugins: {
			legend: {
				display: false,
			},
			datalabels: {
				display: false,
			},
			tooltip: {
				enabled: false,
			},
		},
	};

	ngOnChanges(changes: SimpleChanges) {
		if (changes && Object.keys(changes).includes('data')) {
			if (this.data == null) {
				this.doughnutChartData = {
					labels: this.data?.labels,
					datasets: [
						{
							label: '',
							data: this.data?.datasets[0].data,
							backgroundColor: this.data?.datasets[0].backgroundColor,
							borderWidth: 2,
							borderRadius: 9999,
							borderColor: 'black',
						},
					],
				};
			} else {
				this.doughnutChartData = {
					labels: this.data?.labels,
					datasets: [
						{
							label: '',
							data: this.data?.datasets[0].data,
							backgroundColor: this.data?.datasets[0].backgroundColor,
							borderWidth: 2,
							borderRadius: 9999,
							borderColor: function (context) {
								const bgColor = context.dataset.backgroundColor as string[];
								if (bgColor[context.dataIndex] === 'transparent') {
									return 'transparent';
								}

								return 'black';
							},
						},
					],
				};
			}
		}
	}
}
