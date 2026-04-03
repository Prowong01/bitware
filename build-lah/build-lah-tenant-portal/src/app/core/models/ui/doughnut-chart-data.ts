export interface DoughnutChartData {
	mainLabel?: string;
	mainValue?: number;
	labels: string[];
	datasets: {
		data: number[];
		backgroundColor: string[];
	}[];
}
