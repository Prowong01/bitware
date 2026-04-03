import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Thermometer, Activity, HeartPulse, Gauge, Percent, Wind } from "lucide-react";
import { Patient } from "@/lib/models/case-model";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

interface PatientInfoProps {
	patient: Patient;
}

export function PatientVitals({ patient }: PatientInfoProps) {
	return (
		<div className="space-y-4 w-full h-full">
			{/* Vital Signs */}
			<Card className="h-full p-2">
				<CardHeader className="p-1">
					<CardTitle className="flex items-center gap-2 text-md">
						<Activity className="h-4 w-4" />
						Vital signs
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4 p-2 pt-1">
					<div className="grid gap-1 text-xs">
						<Tooltip>
							<TooltipTrigger asChild>
								<div className="">
									<p className="flex items-center gap-1">
										<Thermometer className="h-3 w-3" />
										{patient.vital_signs.temperature}
									</p>
								</div>
							</TooltipTrigger>
							<TooltipContent side="left" className="bg-black text-white text-sm px-2 py-1 rounded">
								Temperature
							</TooltipContent>
						</Tooltip>
						<Tooltip>
							<TooltipTrigger asChild>
								<div className="">
									<p className="flex items-center gap-1">
										<Gauge className="h-4 w-4" />
										{patient.vital_signs.blood_pressure}
									</p>
								</div>
							</TooltipTrigger>
							<TooltipContent side="left" className="bg-black text-white text-sm px-2 py-1 rounded">
								Blood pressure
							</TooltipContent>
						</Tooltip>
						<Tooltip>
							<TooltipTrigger asChild>
								<div className="">
									<p className="flex items-center gap-1">
										<HeartPulse className="h-4 w-4" />
										{patient.vital_signs.heart_rate}
									</p>
								</div>
							</TooltipTrigger>
							<TooltipContent side="left" className="bg-black text-white text-sm px-2 py-1 rounded">
								Heart rate
							</TooltipContent>
						</Tooltip>
						<Tooltip>
							<TooltipTrigger asChild>
								<div className="">
									<p className="flex items-center gap-1">
										<Wind className="h-4 w-4" />
										{patient.vital_signs.respiratory_rate}
									</p>
								</div>
							</TooltipTrigger>
							<TooltipContent side="left" className="bg-black text-white text-sm px-2 py-1 rounded">
								Respiratory rate
							</TooltipContent>
						</Tooltip>
						<Tooltip>
							<TooltipTrigger asChild>
								<div className="">
									<p className="flex items-center gap-1">
										<Percent className="h-4 w-4" />
										{patient.vital_signs.oxygen_saturation}
									</p>
								</div>
							</TooltipTrigger>
							<TooltipContent side="left" className="bg-black text-white text-sm px-2 py-1 rounded">
								Oxygen saturation
							</TooltipContent>
						</Tooltip>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
