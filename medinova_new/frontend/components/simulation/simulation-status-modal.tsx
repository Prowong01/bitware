"use client";

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, XCircle, Clock } from "lucide-react";

export type SimulationStatusType =
	| "loading"
	| "submitted"
	| "abandoned"
	| "timeout"
	| "confirm-submit"
	| "confirm-abandon";

interface SimulationStatusModalProps {
	isOpen: boolean;
	onClose: () => void;
	isPublic: boolean;
	status: SimulationStatusType;
	elapsedTime?: string;
	investigationsCount?: number;
	medicationsCount?: number;
	maxDuration?: number;
	onConfirmSubmit?: () => void;
	onCancelSubmit?: () => void;
	onConfirmAbandon?: () => void;
	onCancelAbandon?: () => void;
}

export function SimulationStatusModal({
	isOpen,
	onClose,
	isPublic,
	status,
	elapsedTime = "00:00",
	investigationsCount = 0,
	medicationsCount = 0,
	maxDuration = 45,
	onConfirmSubmit,
	onCancelSubmit,
	onConfirmAbandon,
	onCancelAbandon,
}: SimulationStatusModalProps) {
	const getContent = () => {
		switch (status) {
			case "loading":
				return {
					icon: (
						<Loader2 className="h-12 w-12 text-brand-slate-blue animate-spin" />
					),
					title: "Processing",
					description: "Please wait...",
					showFooter: false,
				};

			case "submitted":
				return {
					icon: <CheckCircle className="h-12 w-12 text-green-500" />,
					title: "Case Submitted Successfully",
					description: (
						<div className="space-y-2 text-left">
							<p>Your case has been submitted for evaluation.</p>
							<div className="bg-gray-50 p-3 rounded-lg space-y-1 text-sm">
								<p>
									<span className="font-medium">Time taken:</span> {elapsedTime}
								</p>
								<p>
									<span className="font-medium">Investigations ordered:</span>{" "}
									{investigationsCount}
								</p>
								<p>
									<span className="font-medium">Medications:</span>{" "}
									{medicationsCount}
								</p>
							</div>
							<p className="text-sm text-gray-500">
								{isPublic
									? "Redirecting to session summary..."
									: "Redirecting to session history..."}
							</p>
						</div>
					),
					showFooter: false,
				};

			case "abandoned":
				return {
					icon: <XCircle className="h-12 w-12 text-orange-500" />,
					title: "Case Abandoned",
					description: (
						<div className="space-y-2 text-left">
							<p>The case has been abandoned.</p>
							<div className="bg-gray-50 p-3 rounded-lg space-y-1 text-sm">
								<p>
									<span className="font-medium">Time taken:</span> {elapsedTime}
								</p>
							</div>
							<p className="text-sm text-gray-500">
								Attempt consumed without scoring. Redirecting to dashboard...
							</p>
						</div>
					),
					showFooter: false,
				};

			case "timeout":
				return {
					icon: <Clock className="h-12 w-12 text-red-500" />,
					title: "Time Limit Exceeded, Case Submitted Successfully",
					description: (
						<div className="space-y-2 text-left">
							<p>
								The case has been automatically submitted for evaluation due to
								time limit.
							</p>
							<div className="bg-gray-50 p-3 rounded-lg space-y-1 text-sm">
								<p>
									<span className="font-medium">Time taken:</span> {elapsedTime}
								</p>
								<p>
									<span className="font-medium">Investigations ordered:</span>{" "}
									{investigationsCount}
								</p>
								<p>
									<span className="font-medium">Medications:</span>{" "}
									{medicationsCount}
								</p>
							</div>
							<p className="text-sm text-gray-500">
								{isPublic
									? "Redirecting to session summary..."
									: "Redirecting to session history..."}
							</p>
						</div>
					),
					showFooter: false,
				};

			case "confirm-submit":
				return {
					icon: <CheckCircle className="h-12 w-12 text-brand-slate-blue" />,
					title: "Submit Case?",
					description: (
						<p>
							Are you sure you want to submit this case? Your performance will
							be evaluated and scored.
						</p>
					),
					showFooter: true,
				};

			case "confirm-abandon":
				return {
					icon: <XCircle className="h-12 w-12 text-orange-500" />,
					title: "Abandon Case?",
					description: (
						<p>
							Are you sure you want to abandon this case? This will consume one
							attempt without receiving feedback or scoring.
						</p>
					),
					showFooter: true,
				};

			default:
				return {
					icon: null,
					title: "",
					description: "",
					showFooter: false,
				};
		}
	};

	const content = getContent();

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent
				className="sm:max-w-md"
				onPointerDownOutside={(e) => e.preventDefault()}
			>
				<DialogHeader className="items-center text-center">
					{content.icon && <div className="mb-4">{content.icon}</div>}
					<DialogTitle className="text-xl">{content.title}</DialogTitle>
					<DialogDescription asChild>
						<div className="pt-2">{content.description}</div>
					</DialogDescription>
				</DialogHeader>

				{content.showFooter && status === "confirm-submit" && (
					<DialogFooter className="flex gap-2 sm:justify-center">
						<Button variant="outline" onClick={onCancelSubmit}>
							Cancel
						</Button>
						<Button
							className="bg-brand-slate-blue hover:bg-brand-slate-blue/90"
							onClick={onConfirmSubmit}
						>
							Submit Case
						</Button>
					</DialogFooter>
				)}

				{content.showFooter && status === "confirm-abandon" && (
					<DialogFooter className="flex gap-2 sm:justify-center">
						<Button variant="outline" onClick={onCancelAbandon}>
							Cancel
						</Button>
						<Button
							variant="destructive"
							className="bg-brand-red hover:bg-red-600"
							onClick={onConfirmAbandon}
						>
							Abandon Case
						</Button>
					</DialogFooter>
				)}
			</DialogContent>
		</Dialog>
	);
}
