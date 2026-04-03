"use client";

import {
	FullSidebar,
	SidebarInset,
	SidebarItem,
	SidebarProvider,
	SidebarTrigger,
} from "@/components/ui/sidebar";
import {
	BarChart3,
	BookOpen,
	ChartLine,
	Clock,
	Home,
	Stethoscope,
} from "lucide-react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useUser } from "@/contexts/user-context";
import { CaseAssignmentStatus, ClassStatus } from "@/lib/models/enum";
import { StudentAssignedCaseListingRequestModel } from "@/lib/models/case-assignment-model";
import { ClassListingRequestModel } from "@/lib/models/class-model";
import { CaseAssignmentOperation } from "@/lib/operations/case-assignment-operation";
import { ClassOperation } from "@/lib/operations/class-operation";

export default function StudentLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const [activeView, setActiveView] = useState("");
	const [caseCount, setCaseCount] = useState<number>(0);
	const path = usePathname();

	const title: string = "learner";

	const { profile } = useUser();

	const navigationItems: SidebarItem[] = [
		{
			title: "Overview",
			icon: Home,
			id: "overview",
			url: "/student/dashboard",
		},
		{
			title: "Practice cases",
			icon: Stethoscope,
			id: "practice",
			url: "/student/practice",
		},
		{
			title: "Assigned cases",
			icon: BookOpen,
			id: "assigned",
			url: "/student/assigned-cases",
			isBadge: caseCount > 0,
			badgeCount: caseCount,
		},
		{
			title: "Session history",
			icon: Clock,
			id: "history",
			url: "/student/session-history",
		},
		{
			title: "Performance",
			icon: ChartLine,
			id: "performance",
			url: "/student/performance",
		},
	];

	const fetchCount = async () => {
		if (!profile) return;

		const caseAssignmentOperation = new CaseAssignmentOperation();
		const classOperation = new ClassOperation();

		if (
			!profile.profile_institutions ||
			profile.profile_institutions.length === 0
		) {
			throw new Error("User is not associated with an institution");
		}

		const caseAssignmentListingRequest: StudentAssignedCaseListingRequestModel =
			{
				search: null,
				sortOrder: null,
				sortBy: null,
				status: [
					CaseAssignmentStatus.NOT_STARTED,
					CaseAssignmentStatus.IN_PROGRESS,
				],
				skip: null,
				take: null,
			};

		const classListingRequest: ClassListingRequestModel = {
			class_status: [ClassStatus.ACTIVE],
			institution_id: [profile.profile_institutions?.[0]?.institution_id],
			educator_id: null,
			search: null,
			sortBy: null,
			sortOrder: null,
			skip: null,
			take: null,
		};

		const [casesData] = await Promise.all([
			caseAssignmentOperation.getCaseAssignmentsByStudentId(
				profile.id,
				caseAssignmentListingRequest
			),
			classOperation.getClasses(classListingRequest),
		]);

		setCaseCount(casesData.data.length);
	};

	useEffect(() => {
		setActiveView(
			navigationItems.find((item) =>
				window.location.pathname.includes(item.url)
			)?.id || ""
		);
	}, [path]);

	useEffect(() => {
		fetchCount().catch((error) => {
			console.error("Error fetching assigned case count:", error);
		});
	}, [profile]);

	return (
		<SidebarProvider defaultOpen={true}>
			<div className="flex h-screen w-full">
				<FullSidebar
					title={title}
					navigationItems={navigationItems}
					activeView={activeView}
					setActiveView={setActiveView}
					settingPage="/student/settings"
				/>
				<SidebarInset className="flex-1">
					<header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
						<SidebarTrigger className="-ml-1" />
						<h1 className="text-lg font-[400]">Learner dashboard</h1>
					</header>
					<main className="flex-1 overflow-auto p-6">{children}</main>
				</SidebarInset>
			</div>
		</SidebarProvider>
	);
}
