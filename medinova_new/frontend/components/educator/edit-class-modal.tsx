"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { ClassModel } from "@/lib/models/class-model";
import { ClassStatus } from "@/lib/models/enum";

interface EditClassModalProps {
	isOpen: boolean;
	onClose: () => void;
	onClassUpdated: (updatedClass: ClassModel) => Promise<void>;
	classData: ClassModel | null;
}

export default function EditClassModal({
	isOpen,
	onClose,
	onClassUpdated,
	classData,
}: EditClassModalProps) {
	const [className, setClassName] = useState("");
	const [classDescription, setClassDescription] = useState("");
	const [classStatus, setClassStatus] = useState<ClassStatus>(
		ClassStatus.ACTIVE
	);
	const [isLoading, setIsLoading] = useState(false);

	// Update form values when classData changes
	useEffect(() => {
		if (classData) {
			setClassName(classData.name);
			setClassDescription(classData.description || "");
			setClassStatus(classData.class_status || ClassStatus.ACTIVE);
		}
	}, [classData]);

	const handleUpdateClass = async () => {
		if (!classData || className.trim() === "") {
			alert("Class Name cannot be empty.");
			return;
		}

		setIsLoading(true);
		try {
			const updatedClass: ClassModel = {
				...classData,
				name: className.trim(),
				description: classDescription.trim(),
				class_status: classStatus,
			};

			await onClassUpdated(updatedClass);
			onClose();
		} catch (error) {
			console.error("Error updating class:", error);
			alert("Failed to update class. Please try again.");
		} finally {
			setIsLoading(false);
		}
	};

	const handleClose = () => {
		// Reset form when closing
		if (classData) {
			setClassName(classData.name);
			setClassDescription(classData.description || "");
			setClassStatus(classData.class_status || ClassStatus.ACTIVE);
		}
		onClose();
	};

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="sm:max-w-[425px]">
				<DialogHeader>
					<DialogTitle>Edit Class</DialogTitle>
					<DialogDescription>
						Update the details for your class.
					</DialogDescription>
				</DialogHeader>
				<div className="grid gap-4 py-4">
					<div className="grid grid-cols-4 items-center gap-4">
						<Label htmlFor="edit-class-name" className="text-right">
							Class Name
						</Label>
						<Input
							id="edit-class-name"
							placeholder="e.g., Cardiology Fundamentals"
							className="col-span-3"
							value={className}
							onChange={(e) => setClassName(e.target.value)}
						/>
					</div>
					<div className="grid grid-cols-4 items-center gap-4">
						<Label htmlFor="edit-class-description" className="text-right">
							Description
						</Label>
						<Textarea
							id="edit-class-description"
							placeholder="A brief description of the class."
							className="col-span-3"
							value={classDescription}
							onChange={(e) => setClassDescription(e.target.value)}
						/>
					</div>
					<div className="grid grid-cols-4 items-center gap-4">
						<Label htmlFor="edit-class-status" className="text-right">
							Status
						</Label>
						<Select
							value={classStatus}
							onValueChange={(value) => setClassStatus(value as ClassStatus)}
						>
							<SelectTrigger className="col-span-3">
								<SelectValue placeholder="Select status" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value={ClassStatus.ACTIVE}>Active</SelectItem>
								<SelectItem value={ClassStatus.INACTIVE}>Inactive</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</div>
				<DialogFooter>
					<Button variant="outline" onClick={handleClose} disabled={isLoading}>
						Cancel
					</Button>
					<Button onClick={handleUpdateClass} disabled={isLoading}>
						{isLoading ? "Updating..." : "Update Class"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
