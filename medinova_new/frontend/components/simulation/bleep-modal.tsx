"use client";

import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Bell, CircleCheck } from "lucide-react";

interface BleepModalProps {
	isOpen: boolean;
	onClose: () => void;
	wardNurseMessage?: string;
}

export function BleepModal({
	isOpen,
	onClose,
	wardNurseMessage,
}: BleepModalProps) {
	const handleClose = () => {
		onClose();
	};

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
				<DialogHeader>
					<div className="flex flex-row gap-2 items-center">
						<Bell className="h-6 w-6" />
						<DialogTitle className="text-2xl">Bleep</DialogTitle>
					</div>
				</DialogHeader>

				<div className="space-y-6">
					{/* Bleep Messages Section */}
					<div className="space-y-4">
						<Label className="text-base font-semibold">Message(s):</Label>

						{/* Ward Nurse Message */}
						<div className="space-y-2">
							{/*<Label className="text-sm font-medium">
								Ward nurse
							</Label>*/}
							<div className="p-4 bg-muted rounded-lg min-h-[100px]">
								<p className="text-sm whitespace-pre-wrap">
									{wardNurseMessage &&
										wardNurseMessage.trim() !== "" &&
										wardNurseMessage !== "NULL"
										? wardNurseMessage
										: "No message from ward nurse."}
								</p>
							</div>
						</div>
					</div>

					{/* Close Button */}
					<div className="flex justify-end">
						<Button
							onClick={handleClose}
						>
							<CircleCheck />
							Acknowledge
						</Button>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
