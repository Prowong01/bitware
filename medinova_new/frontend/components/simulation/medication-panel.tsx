"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
	Plus,
	Pill,
	History,
	X,
	TestTube,
	Tablets,
	PillBottle,
	PlusCircle,
} from "lucide-react";
import { Medication } from "@/lib/models/case-model";
import { Checkbox } from "../ui/checkbox";

interface MedicationPanelProps {
	medications: Medication[];
	onAddMedication: (medication: Medication) => void;
	onDiscontinueMedication: (medication: Medication) => void;
}

export function MedicationPanel({
	medications,
	onAddMedication,
	onDiscontinueMedication,
}: MedicationPanelProps) {
	const [newMedication, setNewMedication] = useState<Medication>({
		id: crypto.randomUUID(),
		name: "",
		dosage: "",
		frequency: "",
		route: "",
		duration: "",
		instructions: "",
		prn: false,
	});

	const handleAddMedication = () => {
		if (newMedication.name && newMedication.dosage && newMedication.frequency) {
			onAddMedication(newMedication);
			setNewMedication({
				id: crypto.randomUUID(),
				name: "",
				dosage: "",
				frequency: "",
				route: "",
				duration: "",
				instructions: "",
				prn: false,
			});
		}
	};

	return (
		<div className="h-full">
			<Tabs defaultValue="current" className="h-full">
				<TabsList className="grid w-full grid-cols-2 h-auto">
					<TabsTrigger value="current" className="font-bold">
						<PillBottle className="stroke-2" />
						Current medications
						{medications.length > 0 && (
							<Badge variant="secondary" className="ml-2">
								{medications.length}
							</Badge>
						)}
					</TabsTrigger>
					<TabsTrigger value="prescribe" className="font-bold">
						<PlusCircle className="h-5 w-5" />
						Prescribe medication
					</TabsTrigger>
				</TabsList>

				<TabsContent value="prescribe" className="mt-4">
					<Card>
						<CardHeader className="pb-2">
							<CardTitle className="flex items-center gap-2">
								<Plus className="h-5 w-5" />
								Prescribe new medication
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-2">
							{/* Row 1: Medication name - full width */}
							<div>
								<Label htmlFor="medication" className="text-muted-foreground">Medication name</Label>
								<Input
									id="medication"
									value={newMedication.name}
									onChange={(e) =>
										setNewMedication((prev) => ({
											...prev,
											name: e.target.value,
										}))
									}
									placeholder="e.g., Amoxicillin"
								/>
							</div>

							{/* Row 2: Dosage and Route - side by side */}
							<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
								<div>
									<Label htmlFor="dosage" className="text-muted-foreground">Dosage</Label>
									<Input
										id="dosage"
										value={newMedication.dosage}
										onChange={(e) =>
											setNewMedication((prev) => ({
												...prev,
												dosage: e.target.value,
											}))
										}
										placeholder="e.g., 400 mg"
									/>
								</div>

								<div>
									<Label htmlFor="route" className="text-muted-foreground">Route</Label>
									<Input
										id="route"
										value={newMedication.route}
										onChange={(e) =>
											setNewMedication((prev) => ({
												...prev,
												route: e.target.value,
											}))
										}
										placeholder="e.g., PO, IV"
									/>
								</div>
							</div>

							{/* Row 3: Frequency and Duration - side by side */}
							<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
								<div>
									<Label htmlFor="frequency" className="text-muted-foreground">Frequency</Label>
									<Input
										id="frequency"
										value={newMedication.frequency}
										onChange={(e) =>
											setNewMedication((prev) => ({
												...prev,
												frequency: e.target.value,
											}))
										}
										placeholder="e.g., Every 8 hours"
									/>
								</div>

								<div>
									<Label htmlFor="duration" className="text-muted-foreground">Duration</Label>
									<Input
										id="duration"
										value={newMedication.duration}
										onChange={(e) =>
											setNewMedication((prev) => ({
												...prev,
												duration: e.target.value,
											}))
										}
										placeholder="e.g., for 7 days"
									/>
								</div>
							</div>

							{/* Row 4: Special instructions - full width */}
							<div>
								<Label htmlFor="instructions" className="text-muted-foreground">Special instructions</Label>
								<Textarea
									id="instructions"
									value={newMedication.instructions}
									onChange={(e) =>
										setNewMedication((prev) => ({
											...prev,
											instructions: e.target.value,
										}))
									}
									placeholder="e.g., Take 30 minutes before breakfast, avoid alcohol, ..."
									rows={2}
								/>
							</div>

							<div>
								<div className="flex items-center space-x-2">
									<Checkbox
										id={`prn`}
										checked={newMedication.prn}
										onCheckedChange={(checked) =>
											setNewMedication((prev) => ({
												...prev,
												prn: checked as boolean,
											}))
										}
									/>
									<Label htmlFor={`prn`} className="text-sm">
										PRN
									</Label>
								</div>
							</div>

							<Button
								onClick={handleAddMedication}
								disabled={
									!newMedication.name ||
									!newMedication.dosage ||
									!newMedication.frequency ||
									!newMedication.route ||
									!newMedication.duration
								}
								className="w-full"
							>
								Add Prescription
							</Button>
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="current" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<PillBottle className="h-5 w-5" />
								Current medications
							</CardTitle>
						</CardHeader>
						<CardContent>
							<ScrollArea className="h-auto">
								<div className="space-y-3">
									{medications.length === 0 ? (
										<div className="text-center py-8 text-gray-500">
											<Tablets className="h-12 w-12 mx-auto mb-4 opacity-50" />
											<p>No medications prescribed</p>
										</div>
									) : (
										medications.map((medication) => (
											<div
												key={medication.id}
												className="border rounded-lg p-3"
											>
												<div className="flex items-start justify-between">
													<div className="flex-1">
														<h3 className="font-medium flex items-center gap-2">
															<Pill className="h-4 w-4" />
															{medication.name}
														</h3>
														<div className="text-sm text-gray-600 mt-1 space-y-1">
															<p>
																<span className="font-semibold">Dosage:</span>{" "}
																{medication.dosage}
															</p>
															<p>
																<span className="font-semibold">
																	Frequency:
																</span>{" "}
																{medication.frequency}
															</p>
															<p>
																<span className="font-semibold">Route:</span>{" "}
																{medication.route || "Not specified"}
															</p>
															<p>
																<span className="font-semibold">Duration:</span>{" "}
																{medication.duration || "Not specified"}
															</p>
															<p>
																<span className="font-semibold">PRN:</span>{" "}
																{medication.prn ? "Yes" : "No"}
															</p>
														</div>
														{medication.instructions &&
															medication.instructions !== "Unknown" && (
																<div className="mt-2">
																	<Badge variant="outline">
																		{medication.instructions}
																	</Badge>
																</div>
															)}
													</div>
													<div className="flex flex-col items-end gap-2">
														<Button
															variant="outline"
															size="sm"
															onClick={() =>
																onDiscontinueMedication(medication)
															}
															className="text-red-600 hover:text-red-700 hover:bg-red-50"
														>
															<X className="h-4 w-4 mr-1" />
															Discontinue
														</Button>
													</div>
												</div>
											</div>
										))
									)}
								</div>
							</ScrollArea>
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}
