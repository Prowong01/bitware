"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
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
import { Users, Mail, Calendar, UserCheck } from "lucide-react";
import { useUser } from "@/contexts/user-context";
import { ClassEnrollmentOperation } from "@/lib/operations/class-enrollment-operation";

interface ViewChatLogReviewModalProps {
	isOpen: boolean;
	onClose: () => void;
	chatLog: string;
}

export default function ViewChatLogReviewModal({
	isOpen,
	onClose,
	chatLog,
}: ViewChatLogReviewModalProps) {
	const { user } = useUser();
	const [currentChatLog, setCurrentChatLog] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (isOpen && user) {
			fetchRoster();
		}
	}, [isOpen, user, chatLog]);

	const fetchRoster = async () => {
		try {
			setLoading(true);
			setError(null);

			// Fetch enrolled students with their profile information
			
		} catch (err) {
			console.error("Error fetching roster:", err);
			setError(err instanceof Error ? err.message : "Failed to fetch roster");
		} finally {
			setLoading(false);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<Users className="h-5 w-5" />
						Chat log
					</DialogTitle>
					<DialogDescription>
						View all students enrolled in this class
					</DialogDescription>
				</DialogHeader>

				{loading ? (
					<div className="space-y-4">
						<div className="flex items-center justify-between">
							<Skeleton className="h-4 w-32" />
							<Skeleton className="h-4 w-24" />
						</div>
						<div className="space-y-3">
							Skeleton
						</div>
					</div>
				) : error ? (
					<div className="text-center py-8">
						<p className="text-destructive mb-4">{error}</p>
						Error
					</div>
				) : (
					<div className="space-y-4">
						Correct
					</div>
				)}

				<div className="flex justify-end pt-4">
					<Button onClick={onClose} variant="outline">
						Close
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
