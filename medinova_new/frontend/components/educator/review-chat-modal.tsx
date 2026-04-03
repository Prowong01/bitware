import { ConversationLog } from "@/lib/models/session-model";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { BookOpen, Stethoscope, User } from "lucide-react";
import { ScrollArea } from "../ui/scroll-area";
import { Sender } from "@/lib/models/enum";

interface ReviewChatModalProps {
	conversationLog: ConversationLog[];
	isOpen: boolean;
	onClose: () => void;
}

export default function ReviewChatModal({
	conversationLog,
	isOpen,
	onClose,
}: ReviewChatModalProps) {
	const formatTime = (timestamp: string) => {
		const diffSec =
			(new Date(timestamp).getTime() -
				new Date(conversationLog[0].timestamp).getTime()) /
			1000;

		const min = Math.floor(diffSec / 60);
		const sec = Math.floor(diffSec % 60);
		return `${min}:${sec.toString().padStart(2, "0")}`;
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="max-w-4xl max-h-[90vh]">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<BookOpen className="h-5 w-5" />
						Conversation Log
					</DialogTitle>
				</DialogHeader>

				<ScrollArea className="max-h-[75vh]">
					<div className="space-y-3">
						{conversationLog.map((message) => (
							<div
								key={message.id}
								className={`flex gap-3 ${
									message.sender === Sender.STUDENT
										? "justify-end"
										: "justify-start"
								}`}
							>
								{message.sender === Sender.PATIENT && (
									<div className="flex-shrink-0">
										<div className="w-8 h-8 bg-brand-light-gray rounded-full flex items-center justify-center">
											<User className="h-4 w-4 text-brand-slate-blue" />
										</div>
									</div>
								)}

								<div
									className={`max-w-[70%] rounded-lg p-3 ${
										message.sender === Sender.STUDENT
											? "bg-brand-slate-blue text-white"
											: "bg-gray-100 text-gray-900"
									}`}
								>
									<p className="text-sm">{message.message}</p>
									<p
										className={`text-xs mt-1 ${
											message.sender === Sender.STUDENT
												? "text-brand-teal"
												: "text-gray-500"
										}`}
									>
										{formatTime(message.timestamp)}
									</p>
								</div>

								{message.sender === Sender.STUDENT && (
									<div className="flex-shrink-0">
										<div className="w-8 h-8 bg-brand-teal rounded-full flex items-center justify-center">
											<Stethoscope className="h-4 w-4 text-slate-blue" />
										</div>
									</div>
								)}
							</div>
						))}
					</div>

					{conversationLog.length === 0 && (
						<div className="text-center py-8">
							<p className="text-muted-foreground">
								No conversation logs available.
							</p>
						</div>
					)}
				</ScrollArea>
			</DialogContent>
		</Dialog>
	);
}
