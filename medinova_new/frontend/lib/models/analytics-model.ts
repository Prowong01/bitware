import { SessionModel } from "./session-model";

export interface PerformanceDistribution {
	range: string;
	sessions: number;
	fill: string;
}

export interface DomainPerformance {
	domain: string;
	averageScore: number;
	fill: string;
}

export interface AnalyticsData {
	averageScore: number;
	sessionsAnalyzed: number;
	totalStudents: number;
	completionRate: number;
	completedSessions: SessionModel[];
	performanceDistribution: PerformanceDistribution[];
	domainPerformance: DomainPerformance[];
}
