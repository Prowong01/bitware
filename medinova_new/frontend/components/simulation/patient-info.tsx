import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, RulerDimensionLine, Weight, Ruler, VenusAndMars, CircleUser } from "lucide-react";
import { Patient } from "@/lib/models/case-model";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface PatientInfoProps {
	patient: Patient;
}

export function PatientInfo({ patient }: PatientInfoProps) {
	return (
		<div className="flex w-full h-full space-y-4">
			{/* Basic Info */}
			<Card className="flex flex-col w-full p-5 justify-center">
				<CardHeader className="p-0 pb-3">
					<CardTitle className="flex items-center gap-2 text-2xl">
						<CircleUser className="h-7 w-7" />
						<span>{patient.name},</span> <span className="font-[400]">{patient.age}</span>
					</CardTitle>
				</CardHeader>
				<CardContent className="p-0">
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<div className="text-xs">
								<span className="font-semibold">Hospital number: </span>
								<span className="font-medium">{patient.hospital_number}</span>
							</div>
							<Tooltip>
								<TooltipTrigger asChild>
									<div className="text-xs">
										<p className="flex items-center gap-1">
											{/*<VenusAndMars className="h-4 w-4" />*/}
											<span className="font-bold">Sex: </span>{patient.gender}
										</p>
									</div>
								</TooltipTrigger>
								<TooltipContent side="top" className="bg-black text-white text-sm px-2 py-1 rounded">
									Sex
								</TooltipContent>
							</Tooltip>
							<div className="text-xs">
								<span className="font-semibold">Resuscitation status: </span>
								<span className="font-medium">{patient.resuscitation_status}</span>
							</div>
						</div>
						<div className="space-y-2">
							<div className="text-xs">
								<span className="font-semibold">Date of birth: </span>
								<span className="font-medium">{patient.date_of_birth}</span>
							</div>
							<div className="flex flex-row items-center gap-4">
								<Tooltip>
									<TooltipTrigger asChild>
										<div className="text-xs">
											<p className="flex items-center gap-1">
												{/*<Ruler className="h-4 w-4" />*/}
												<span className="font-bold">Height: </span>{patient.height}
											</p>
										</div>
									</TooltipTrigger>
									<TooltipContent side="top" className="bg-black text-white text-sm px-2 py-1 rounded">
										Height
									</TooltipContent>
								</Tooltip>
								<Tooltip>
									<TooltipTrigger asChild>
										<div className="text-xs">
											<p className="flex items-center gap-1">
												{/*<Weight className="h-4 w-4" />*/}
												<span className="font-bold">Weight: </span>{patient.weight}
											</p>
										</div>
									</TooltipTrigger>
									<TooltipContent side="top" className="bg-black text-white text-sm px-2 py-1 rounded">
										Weight
									</TooltipContent>
								</Tooltip>
							</div>
							<div className="text-xs">
								<span className="font-semibold">Allergies: </span>
								<span className="font-medium">{patient.allergies}</span>
							</div>
						</div>
						{/*<div className="col-span-2">
							<span className="font-semibold">Chief Complaint: </span>
							<span className="font-medium">{patient.chief_complaint}</span>
						</div>*/}
					</div>
				</CardContent>
			</Card>

			{/* Current Medications */}
			{/*<Card>
				<CardHeader className="pb-3">
					<CardTitle className="text-lg">Current Medications</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-3">
						{currentMedications.map((med) => (
							<div key={med.id} className="border-l-4 border-blue-200 pl-3">
								<p className="font-medium text-sm">{med.name}</p>
								<p className="text-xs text-gray-600">
									{med.dosage} - {med.frequency}
								</p>
								{med.indication && med.indication !== "Unknown" && (
									<Badge variant="outline" className="text-xs mt-1">
										{med.indication}
									</Badge>
								)}
							</div>
						))}
					</div>
				</CardContent>
			</Card>*/}
		</div>
	);
}
