"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	BloodTestResult,
	InvestigationModel,
	SimulationInvestigationResult,
} from "@/lib/models/investigation-model";
import {
	InvestigationCategory,
	InvestigationStatus,
	InvestigationType,
} from "@/lib/models/enum";
import {
	Bone,
	CheckCircle,
	ClipboardList,
	Clock,
	PlusCircle,
	Skull,
	TestTube,
	Wallpaper,
	X,
} from "lucide-react";
import { InvestigationOperation } from "@/lib/operations/investigation-operation";
import { CaseInvestigationModel } from "@/lib/models/case-investigation-model";
import { CaseInvestigationOperation } from "@/lib/operations/case-investigation-operation";
import { useParams } from "next/navigation";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
	Table,
	TableBody,
	TableHead,
	TableHeader,
	TableRow,
} from "../ui/table";

interface InvestigationPanelProps {
	investigations: SimulationInvestigationResult[];
	onOrderInvestigation: (
		investigationId: string,
		investigationName: string,
		investigationResult: string,
		investigationType: InvestigationType
	) => void;
}

const investigationOperation = new InvestigationOperation();
const caseInvestigationOperation = new CaseInvestigationOperation();

export function InvestigationPanel({
	investigations,
	onOrderInvestigation,
}: InvestigationPanelProps) {
	const [searchString, setSearchString] = useState<string>("");
	const [availableInvestigations, setAvailableInvestigations] = useState<
		InvestigationModel[]
	>([]);
	const [filteredInvestigations, setFilteredInvestigations] = useState<
		InvestigationModel[]
	>([]);
	const [caseInvestigations, setCaseInvestigations] = useState<
		CaseInvestigationModel[]
	>([]);
	const params = useParams();

	useEffect(() => {
		fetchAvailableInvestigations();
		fetchCaseInvestigations();
	}, []);

	useEffect(() => {
		fetchFilteredInvestigations();
	}, [searchString]);

	const fetchAvailableInvestigations = async () => {
		try {
			const result = await investigationOperation.getAllInvestigations();
			setAvailableInvestigations(result);
		} catch (error) {
			console.error("Error fetching investigations:", error);
		}
	};

	const fetchFilteredInvestigations = async () => {
		try {
			const result = await investigationOperation.getAllInvestigations(
				searchString
			);
			setFilteredInvestigations(result);
		} catch (error) {
			console.error("Error fetching investigations:", error);
		}
	};

	const fetchCaseInvestigations = async () => {
		try {
			const result =
				await caseInvestigationOperation.getCaseInvestigationsByCaseId(
					params.caseId as string
				);
			setCaseInvestigations(result);
		} catch (error) {
			console.error("Error fetching investigations:", error);
		}
	};

	const getInvestigationIcon = (category: InvestigationCategory) => {
		switch (category) {
			case InvestigationCategory.BLOOD_TEST:
				return <TestTube className="h-4 w-4" />;
			case InvestigationCategory.RADIOLOGY:
				return <X className="h-4 w-4" />;
			default:
				return <TestTube className="h-4 w-4" />;
		}
	};

	const getStatusIcon = (status: InvestigationStatus) => {
		switch (status) {
			case InvestigationStatus.COMPLETED:
				return <CheckCircle className="h-4 w-4 text-green-500" />;
			case InvestigationStatus.PENDING:
				return <Clock className="h-4 w-4 text-yellow-500" />;
		}
	};

	const isInvestigationOrdered = (investigationId: string) => {
		return investigations.some(
			(inv) => inv.investigation_id === investigationId
		);
	};

	const getInvestigation = (investigationId: string) => {
		return investigations.find(
			(inv) => inv.investigation_id === investigationId
		);
	};

	const getInvestigationResult = (investigationId: string) => {
		let result = "No significant abnormalities detected.";
		const caseInvestigation = caseInvestigations.find(
			(ci) => ci.investigation.id === investigationId
		);

		if (!caseInvestigation) {
			result =
				availableInvestigations.find((inv) => inv.id === investigationId)
					?.default_result || "";
		} else {
			result = caseInvestigation.result || "";
		}

		return result;
	};

	const getInvestigationResultView = (
		result: SimulationInvestigationResult
	) => {
		if (result.type === InvestigationType.BLOOD_TEST) {
			return (
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Test</TableHead>
							<TableHead>Result</TableHead>
							<TableHead>Reference range</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{(JSON.parse(result.results) as BloodTestResult[]).map((res) => (
							<TableRow key={res.name}>
								<td>{res.name}</td>
								<td>{res.value}</td>
								<td>
									{res.reference_range_default} {res.unit}
								</td>
							</TableRow>
						))}
					</TableBody>
				</Table>
			);
		} else {
			return <pre>{result.results}</pre>;
		}
	};

	return (
		<Tabs defaultValue="order" className="flex flex-col h-full overflow-auto">
			<TabsList className="grid w-full grid-cols-3 h-auto">
				<TabsTrigger value="order" className="font-bold">
					<PlusCircle className="h-5 w-5" />
					Request investigation(s)
				</TabsTrigger>
				<TabsTrigger value="results" className="font-bold">
					<ClipboardList className="h-5 w-5" />
					Results
					{investigations.filter(
						(inv) => inv.type !== InvestigationType.IMAGING
					).length > 0 && (
						<Badge variant="secondary" className="ml-2">
							{
								investigations.filter(
									(inv) => inv.type !== InvestigationType.IMAGING
								).length
							}
						</Badge>
					)}
				</TabsTrigger>
				<TabsTrigger value="imaging" className="font-bold">
					<Wallpaper className="h-5 w-5" />
					Imaging
					{investigations.filter(
						(inv) => inv.type === InvestigationType.IMAGING
					).length > 0 && (
						<Badge variant="secondary" className="ml-2">
							{
								investigations.filter(
									(inv) => inv.type === InvestigationType.IMAGING
								).length
							}
						</Badge>
					)}
				</TabsTrigger>
			</TabsList>

			<TabsContent value="order" className="flex-1 min-h-0">
				<div className="flex flex-col h-full overflow-auto">
					<div className="py-3 px-1 space-y-3">
						{/*<Label className="font-bold text-xl">
							New investigation request
						</Label>*/}
						<Input
							value={searchString}
							onChange={(e) => setSearchString(e.target.value)}
							placeholder="Search for investigation to order..."
						/>
					</div>

					<div className="grow">
						<ScrollArea className="h-full">
							<div className="h-fit space-y-3">
								{filteredInvestigations.map((investigation) => {
									const isOrdered = isInvestigationOrdered(investigation.id);
									const result = getInvestigation(investigation.id);

									return (
										<Card
											key={investigation.id}
											className={isOrdered ? "border-brand-slate-blue/50 bg-brand-slate-blue/10" : ""}
										>
											<CardContent className="p-4">
												<div className="flex items-start justify-between">
													<div className="flex-1">
														<div className="flex items-center gap-2 mb-2">
															<h3 className="font-medium">
																{investigation.name}
															</h3>
															{result && getStatusIcon(result.status)}
														</div>
														<div className="flex items-center gap-4 text-xs text-gray-500">
															<span className="flex items-center gap-1">
																{getInvestigationIcon(investigation.category)}
																{investigation.category ===
																InvestigationCategory.OTHERS
																	? "Investigation"
																	: investigation.category}
															</span>
															{/*<span className="flex items-center gap-1">
																<Clock className="h-3 w-3" />
																{investigation.duration}
															</span>*/}
														</div>
													</div>
													<Button
														size="sm"
														onClick={() =>
															onOrderInvestigation(
																investigation.id,
																investigation.name,
																getInvestigationResult(investigation.id),
																investigation.type
															)
														}
														disabled={isOrdered}
														variant={isOrdered ? "secondary" : "default"}
													>
														{isOrdered ? "Ordered" : "Order"}
													</Button>
												</div>
											</CardContent>
										</Card>
									);
								})}
							</div>
						</ScrollArea>
					</div>
				</div>
			</TabsContent>

			<TabsContent value="results" className="flex-1 min-h-0">
				<div className="flex flex-col flex-1 h-full overflow-auto space-y-4">
					{investigations.length === 0 ? (
						<div className="text-center py-8 text-gray-500">
							<TestTube className="h-12 w-12 mx-auto mb-4 opacity-50" />
							<p>No investigations ordered yet</p>
						</div>
					) : (
						investigations.map((result) => {
							const investigation = availableInvestigations.find(
								(inv) =>
									inv.id === result.investigation_id &&
									inv.type !== InvestigationType.IMAGING
							);
							if (!investigation) return null;

							return (
								<Card key={result.investigation_id}>
									<CardHeader className="pb-3">
										<div className="flex items-center justify-between">
											<CardTitle className="flex items-center gap-2 text-lg">
												{investigation.name}
											</CardTitle>
											<Badge
												variant={
													result.status === InvestigationStatus.COMPLETED
														? "default"
														: result.status === InvestigationStatus.PENDING
														? "secondary"
														: "destructive"
												}
											>
												{result.status}
											</Badge>
										</div>
									</CardHeader>
									<CardContent>
										{result.status === InvestigationStatus.PENDING ? (
											<div className="flex items-center gap-2 text-gray-600">
												<Clock className="h-4 w-4 animate-spin" />
												<span>
													Processing... Expected in {investigation.duration}
												</span>
											</div>
										) : result.status === InvestigationStatus.COMPLETED &&
										  result.results ? (
											<div className="space-y-2">
												<p className="font-medium">Results:</p>
												<div className="bg-gray-50 p-3 rounded text-sm">
													{getInvestigationResultView(result)}
												</div>
												{result.completed_at && (
													<p className="text-xs text-gray-500">
														Completed:{" "}
														{new Date(result.completed_at).toLocaleString()}
													</p>
												)}
											</div>
										) : (
											<p className="text-red-600">
												Investigation failed. Please contact lab.
											</p>
										)}
									</CardContent>
								</Card>
							);
						})
					)}
				</div>
			</TabsContent>

			<TabsContent value="imaging" className="flex-1 min-h-0">
				<div className="flex flex-col flex-1 h-full overflow-auto space-y-4">
					{investigations.length === 0 ? (
						<div className="text-center py-8 text-gray-500">
							<Wallpaper className="h-12 w-12 mx-auto mb-4 opacity-50" />
							<p>No imaging ordered yet</p>
						</div>
					) : (
						investigations.map((result) => {
							const investigation = availableInvestigations.find(
								(inv) =>
									inv.id === result.investigation_id &&
									inv.type === InvestigationType.IMAGING
							);
							if (!investigation) return null;

							return (
								<Card key={result.investigation_id}>
									<CardHeader className="pb-3">
										<div className="flex items-center justify-between">
											<CardTitle className="flex items-center gap-2 text-lg">
												{investigation.name}
											</CardTitle>
											<Badge
												variant={
													result.status === InvestigationStatus.COMPLETED
														? "default"
														: result.status === InvestigationStatus.PENDING
														? "secondary"
														: "destructive"
												}
											>
												{result.status}
											</Badge>
										</div>
									</CardHeader>
									<CardContent>
										{result.status === InvestigationStatus.PENDING ? (
											<div className="flex items-center gap-2 text-gray-600">
												<Clock className="h-4 w-4 animate-spin" />
												<span>
													Processing... Expected in {investigation.duration}
												</span>
											</div>
										) : result.status === InvestigationStatus.COMPLETED &&
										  result.results ? (
											<div className="space-y-2">
												<p className="font-medium">Report:</p>
												<div className="bg-gray-50 p-3 rounded text-sm">
													{result.results}
												</div>
												{result.completed_at && (
													<p className="text-xs text-gray-500">
														Completed:{" "}
														{new Date(result.completed_at).toLocaleString()}
													</p>
												)}
											</div>
										) : (
											<p className="text-red-600">
												Investigation failed. Please contact lab.
											</p>
										)}
									</CardContent>
								</Card>
							);
						})
					)}
				</div>
			</TabsContent>
		</Tabs>
	);
}
