import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StudentAssignedCase } from "@/lib/models/case-assignment-model";
import { CaseAssignmentStatus } from "@/lib/models/enum";
import { ListTodo } from "lucide-react";

export interface AssignedCasesProps {
	assignments: StudentAssignedCase[];
	loading?: boolean;
	error?: string | null;
}

const getStatusBadge = (assignment: StudentAssignedCase) => {
	if (assignment.completion_status === CaseAssignmentStatus.COMPLETED)
		return <Badge className="bg-green-50 hover:bg-green-100/80 text-green-800">Completed</Badge>;

	if (assignment.completion_status === CaseAssignmentStatus.IN_PROGRESS)
		return <Badge className="bg-yellow-50 hover:bg-yellow-100/80 text-yellow-800 border-yellow-200">In Progress</Badge>;

	if (assignment.is_overdue) return <Badge className="bg-red-100 hover:bg-red-100/80 text-red-800 border-red-100">Overdue</Badge>;

	return <Badge className="bg-red-50 hover:bg-red-100/80 text-red-800 border-red-100">Not Started</Badge>;
};

const formatDate = (dateString: string) => {
	return new Date(dateString).toLocaleDateString("en-US", {
		year: "numeric",
		month: "short",
		day: "numeric",
	});
};

export default function AssignedCases({
	assignments,
	loading = false,
	error = null,
}: AssignedCasesProps) {
	const LoadingSkeleton = () => (
		<TableBody>
			{[...Array(4)].map((_, index) => (
				<TableRow key={index}>
					<TableCell>
						<Skeleton className="h-4 w-48" />
					</TableCell>
					<TableCell>
						<Skeleton className="h-4 w-32" />
					</TableCell>
					<TableCell>
						<Skeleton className="h-4 w-20" />
					</TableCell>
					<TableCell className="text-right">
						<Skeleton className="h-6 w-16 ml-auto" />
					</TableCell>
				</TableRow>
			))}
		</TableBody>
	);

	const EmptyState = () => (
		<TableBody>
			<TableRow>
				<TableCell colSpan={4} className="text-center py-8">
					<p className="text-muted-foreground mb-2">
						You have not assigned any cases to a class yet.
					</p>
					<p className="text-sm text-muted-foreground">
						Case assignments will appear here once you assign cases to your
						classes.
					</p>
				</TableCell>
			</TableRow>
		</TableBody>
	);

	const ErrorState = () => (
		<TableBody>
			<TableRow>
				<TableCell colSpan={4} className="text-center py-8">
					<p className="text-destructive mb-2">{error}</p>
					<p className="text-sm text-muted-foreground">
						Please try refreshing the page.
					</p>
				</TableCell>
			</TableRow>
		</TableBody>
	);

	return (
		<Card className="bg-brand-slate-blue/5">
			<CardHeader>
				<CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold"><ListTodo className="h-6 w-6" />Active case assignments</CardTitle>
				<CardDescription className="text-xs">
					An overview of cases you have assigned to your classes.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Case Name</TableHead>
							<TableHead>Class</TableHead>
							<TableHead>Due Date</TableHead>
							<TableHead className="text-right">Status</TableHead>
						</TableRow>
					</TableHeader>
					{loading ? (
						<LoadingSkeleton />
					) : error ? (
						<ErrorState />
					) : assignments.length === 0 ? (
						<EmptyState />
					) : (
						<TableBody>
							{assignments.map((assignment) => (
								<TableRow key={assignment.assignment_id}>
									<TableCell className="font-medium">
										{assignment.case_name}
									</TableCell>
									<TableCell>{assignment.class_name}</TableCell>
									<TableCell>{formatDate(assignment.due_date)}</TableCell>
									<TableCell className="text-right">
										{getStatusBadge(assignment)}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					)}
				</Table>
			</CardContent>
		</Card>
	);
}
