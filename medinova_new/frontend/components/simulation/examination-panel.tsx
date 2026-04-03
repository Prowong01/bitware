"use client";

import { Examination } from "@/lib/models/case-model";
import { Card, CardContent, CardHeader } from "../ui/card";
import { useState } from "react";
import { Button } from "../ui/button";
import { Stethoscope } from "lucide-react";

interface ExaminationPanelProps {
	examinations: Examination[];
	onRecordExamination?: (part: string) => void;
}

export default function ExaminationPanel({
	examinations,
	onRecordExamination,
}: ExaminationPanelProps) {
	const parts: string[] = [
		"Neurological",
		"Ophthalmology",
		"Ear, nose and throat",
		"Neck",
		"Upper limb",
		"Chest",
		"Abdomen",
		"Per rectum",
		"Genital",
		"Lower limb",
	];

	return (
		<div>
			{/*<h2 className="mb-4 text-xl font-semibold">Patient examinations</h2>*/}
			<Card className="p-0 m-0 border-none">
				<CardHeader className="px-0 pt-0">
					<div className="grid grid-cols-1 gap-2 md:grid-cols-2">
						{parts.map((part) => (
							<Button
								className="rounded-[9999px]"
								key={part}
								onClick={() => onRecordExamination?.(part)}
								disabled={examinations.some((exam) => exam.part === part)}
							>
								{part}
							</Button>
						))}
					</div>
				</CardHeader>
				<CardContent className="p-0">
					<Card>
						{examinations.length === 0 ? (
							<div className="text-center p-4 text-center text-gray-500">
								<Stethoscope className="h-12 w-12 mx-auto mb-4 opacity-50" />
								<p>No examinations performed yet.</p>
							</div>
						) : (
							<div className="space-y-4 p-4">
								{examinations.slice().reverse().map((exam, index) => (
									<div key={index} className="border-b pb-2">
										<h3 className="font-semibold">{exam.part} examination</h3>
										<div className="flex flex-col border px-2 py-1 rounded-lg w-full text-sm bg-brand-slate-blue/5">
											<p>{exam.findings}</p>
										</div>	
									</div>
								))}
							</div>
						)}
					</Card>
				</CardContent>
			</Card>
		</div>
	);
}
