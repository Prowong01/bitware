"use client";

import {
	FullSidebar,
	SidebarInset,
	SidebarItem,
	SidebarProvider,
	SidebarTrigger,
} from "@/components/ui/sidebar";
import { useUser } from "@/contexts/user-context";
import { ClassListingRequestModel } from "@/lib/models/class-model";
import { SessionCompletionStatus, SortOrder } from "@/lib/models/enum";
import { SessionListingRequestModel } from "@/lib/models/session-model";
import { ClassOperation } from "@/lib/operations/class-operation";
import { SessionOperation } from "@/lib/operations/session-operation";
import { UserInstitutionOperation } from "@/lib/operations/user-institution-operation";
import {
	BarChart3,
	ChartLine,
	FolderKanban,
	Folders,
	Home,
	PlusCircle,
	UserPen,
	Users,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function EducatorLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const [activeView, setActiveView] = useState("");

	const path = usePathname();

	const title: string = "educator";

	const [sessionCount, setSessionCount] = useState(0);
	const [approvalCount, setApprovalCount] = useState(0);

	const { profile } = useUser();

	const navigationItems: SidebarItem[] = [
		{
			title: "Overview",
			icon: Home,
			id: "overview",
			url: "/educator/dashboard",
		},
		{
			title: "Student performance",
			icon: ChartLine,
			id: "analytics",
			url: "/educator/student-analytics",
		},
		{
			title: "Classes",
			icon: Users,
			id: "classes",
			url: "/educator/class-management",
		},
		{
			title: "Case library",
			icon: Folders,
			id: "cases",
			url: "/educator/case-library",
		},
		{
			title: "Create new case",
			icon: PlusCircle,
			id: "create-case",
			url: "/educator/create-case",
		},
		{
			title: "Session reviews",
			icon: FolderKanban,
			id: "session-review",
			url: "/educator/session-review",
			isBadge: sessionCount > 0,
			badgeCount: sessionCount,
		},
		{
			title: "Student approvals",
			icon: UserPen,
			id: "student-applications",
			url: "/educator/student-application",
			isBadge: approvalCount > 0,
			badgeCount: approvalCount,
		},
	];

	const getBatchCount = async () => {
		if (!profile) return;

		const classOperation = new ClassOperation();
		const sessionOperation = new SessionOperation();
		const userInstitutionOperation = new UserInstitutionOperation();

		const classModel: ClassListingRequestModel = {
			sortBy: "created_at",
			sortOrder: SortOrder.DESC,
			class_status: null,
			institution_id: null,
			educator_id: [profile.id],
			search: null,
			skip: null,
			take: null,
		};

		const classResult = await classOperation.getClassesWithEnrollments(
			classModel
		);

		const sessionModel: SessionListingRequestModel = {
			sortBy: "completed_at",
			sortOrder: SortOrder.DESC,
			search: null,
			case_difficulty: null,
			case_category: null,
			student_id: null,
			class_id: classResult.data.map((c) => c.id),
			is_feedback_confirmed: false,
			completion_status: [SessionCompletionStatus.SUBMITTED],
			skip: null,
			take: null,
		};

		const sessionResult = await sessionOperation.getSessions(sessionModel);

		setSessionCount(sessionResult.data.length);

		const result =
			await userInstitutionOperation.getUserInstitutionsApplicationByInstitutionId(
				profile.profile_institutions?.[0]?.institution_id
			);

		setApprovalCount(result.length);
	};

	useEffect(() => {
		setActiveView(
			navigationItems.find((item) =>
				window.location.pathname.includes(item.url)
			)?.id || ""
		);
	}, [path]);

	useEffect(() => {
		getBatchCount();
	}, [profile]);

	return (
		<SidebarProvider>
			<div className="flex h-screen w-full overflow-y-hidden">
				<FullSidebar
					title={title}
					navigationItems={navigationItems}
					activeView={activeView}
					setActiveView={setActiveView}
					settingPage="/educator/settings"
				/>
				<SidebarInset className="flex-1">
					<header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
						<SidebarTrigger className="-ml-1" />
						<h1 className="text-lg font-[400]">Educator dashboard</h1>
					</header>
					<main className="flex-1 overflow-auto p-6">{children}</main>
				</SidebarInset>
			</div>
		</SidebarProvider>
	);
}
