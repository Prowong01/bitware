"use client";

import { Documentation } from "../../lib/models/session-model";
import { Button } from "../ui/button";
import { ScrollArea } from "../ui/scroll-area";
import { Card, CardContent, CardFooter } from "../ui/card";
import { Label } from "../ui/label";
import {
	Select,
	SelectContent,
	SelectTrigger,
	SelectValue,
	SelectItem,
} from "../ui/select";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { PlusCircle, StickyNote, Tag, TestTube } from "lucide-react";

interface DocumentPanelProps {
	documents: Documentation[];
	selectedDocument: Documentation | null;
	onAddDocument?: () => void;
	onCancelDocument?: (docId: string) => void;
	onSaveDocument?: (doc: Documentation) => void;
	onSelectDocument?: (docId: string) => void;
	onDocumentTypeSelect?: (value: string) => void;
	onDocumentationInputChange?: (name: string, value: string) => void;
}

export default function DocumentPanel({
	documents,
	selectedDocument,
	onAddDocument,
	onCancelDocument,
	onSaveDocument,
	onSelectDocument,
	onDocumentTypeSelect,
	onDocumentationInputChange,
}: DocumentPanelProps) {
	const formatTime = (timestamp: string) => {
		return new Date(timestamp).toLocaleTimeString([], {
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	return (
		// must take full height provided by TabsContent (h-full) and be a flex column
		<div className="flex flex-1 flex-col py-2 min-h-0 max-h-full">
			{/*<h2 className="mb-4 text-xl font-semibold">Patient documents</h2>*/}
			<div className="flex-1 min-h-0 grid md:grid-cols-10 gap-4">
				<div className="flex-1 min-h-0 col-span-3 flex flex-col gap-4">
					<Button
						onClick={() => onAddDocument && onAddDocument()}
						disabled={documents.some((doc) => doc.is_draft)}
					>
						<PlusCircle className="h-5 w-5" />
						Add document
					</Button>
					{/* Scrollable list: use full height inside the left column */}

					<div className="flex-1 h-full flex-col overflow-auto space-y-3">
						{documents.length === 0 ? (
							<div className="text-center py-8 text-gray-500">
								<StickyNote className="h-12 w-12 mx-auto mb-4 opacity-50" />
								<p>No documents available</p>
							</div>
						) : (
							documents
								.slice()
								.reverse()
								.map((doc) => (
									<Card
										key={doc.id}
										className={
											doc.id === selectedDocument?.id
												? "border-brand-slate-blue bg-brand-slate-blue/10 cursor-pointer"
												: "cursor-pointer"
										}
										onClick={() => onSelectDocument && onSelectDocument(doc.id)}
									>
										<CardContent className="p-3">
											{doc.is_draft ? (
												<h3 className="font-semibold">
													<span className="font-bold">Draft:</span> {doc.title}
												</h3>
											) : (
												<div>
													<h3 className="font-semibold">{doc.title}</h3>
													<div className="flex flex-row justify-between font-light text-sm items-center gap-2">
														<span>{doc.author}</span>
														<span>
															{formatTime(doc.created_at) || "Unknown Date"}
														</span>
													</div>
												</div>
											)}
										</CardContent>
									</Card>
								))
						)}
					</div>
				</div>
				{/* RIGHT: detail column - make it a flex column with inner scrollable area */}
				<div className="md:col-span-7 h-full min-h-0 flex flex-col">
					{/* inner scroll area for details */}
					<div className="h-full min-h-0 overflow-auto p-0">
						{selectedDocument ? (
							selectedDocument.is_draft ? (
								<Card>
									<CardContent className="p-3 space-y-3">
										<div className="flex min-h-0 flex-row gap-2">
											<div className="flex w-full min-h-0 flex-col gap-1">
												<Label htmlFor="document-title" className="text-muted-foreground">Title</Label>
												<Input
													id="document-title"
													value={selectedDocument.title}
													onChange={(e) =>
														onDocumentationInputChange &&
														onDocumentationInputChange("title", e.target.value)
													}
													placeholder="Document title"
												/>
											</div>
											<div className="flex min-h-0 flex-col gap-1">
												<Label htmlFor="document-type" className="text-muted-foreground">Type</Label>
												<Select
													value={selectedDocument.type}
													onValueChange={(value) =>
														onDocumentTypeSelect && onDocumentTypeSelect(value)
													}
												>
													<SelectTrigger>
														<SelectValue placeholder="Select document type" />
													</SelectTrigger>
													<SelectContent>
														<SelectItem value="Adult Ward Round">
															Adult Ward Round
														</SelectItem>
														<SelectItem value="Referral Letter">
															Referral Letter
														</SelectItem>
														<SelectItem value="Specialist Review">
															Specialist Review
														</SelectItem>
														<SelectItem value="Additional Note">
															Additional Note
														</SelectItem>
														<SelectItem value="Electronic Discharge Note">
															Electronic Discharge Note
														</SelectItem>
													</SelectContent>
												</Select>
											</div>
										</div>
										<div>

										</div>
										<div>

										</div>
										<div>
											<Label htmlFor="document-content" className="text-muted-foreground">Document content</Label>
											<Textarea
												id="document-content"
												value={selectedDocument.content}
												onChange={(e) =>
													onDocumentationInputChange &&
													onDocumentationInputChange("content", e.target.value)
												}
												placeholder="Type your documentation here..."
												rows={12}
											/>
										</div>
									</CardContent>
									<CardFooter className="w-full">
										<div className="w-full flex flex-row justify-end items-center gap-2">
											<Button
												variant="red"
												onClick={() => {
													if (onCancelDocument) {
														onCancelDocument(selectedDocument.id);
													}
												}}
											>
												Cancel
											</Button>
											<Button
												onClick={() => {
													const updatedDoc = {
														...selectedDocument,
														is_draft: false,
														created_at: new Date().toISOString(),
													};
													if (onSaveDocument) {
														onSaveDocument(updatedDoc);
													}
												}}
											>
												Save
											</Button>
										</div>
									</CardFooter>
								</Card>
							) : (
								<Card>
									<CardContent className="p-3">
										<div className="flex flex-col items-start gap-1">
											<div className="border rounded-[100] py-1 px-2 bg-brand-light-gray w-fit text-muted-foreground">
												<p className="flex items-center gap-1 text-xs font-light">
													<Tag className="h-3 w-3" />
													{selectedDocument.type || "Unknown Type"}
												</p>
											</div>
											<span className="text-2xl font-bold">
												{selectedDocument.title || "Untitled Document"}
											</span>
											<span className="text-xs text-muted-foreground font-light">
												{selectedDocument.author || "Unknown Author"} -{" "}
												{formatTime(selectedDocument.created_at) ||
													"Unknown Date"}
											</span>
											<Card className="w-full my-3">
												<CardContent
													className="p-3 whitespace-pre-wrap text-sm"
													style={{ whiteSpace: "pre-wrap" }}
												>
													{selectedDocument.content}
												</CardContent>
											</Card>
										</div>
									</CardContent>
								</Card>
							)
						) : (
							<></>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
