"use client";

import type React from "react";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, User, Stethoscope, Mic } from "lucide-react";
import { ChatMessage } from "@/lib/models/session-model";
import { Sender } from "@/lib/models/enum";

interface PatientChatProps {
	messages: ChatMessage[];
	onSendMessage: (message: string) => void;
	isLoading?: boolean;
}

export function PatientChat({
	messages,
	onSendMessage,
	isLoading = false,
}: PatientChatProps) {
	const [inputMessage, setInputMessage] = useState("");
	const scrollAreaRef = useRef<HTMLDivElement>(null);
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);

	const scrollToBottom = () => {
		// Prefer scrolling the sentinel into view (works with plain overflow containers)
		if (messagesEndRef.current) {
			messagesEndRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
			return;
		}

		// Fallback: set container scrollTop directly
		if (scrollAreaRef.current) {
			scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
		}
	};

	useEffect(() => {
		// run on next frame to ensure DOM updates are applied before scrolling
		const raf = requestAnimationFrame(() => scrollToBottom());
		return () => cancelAnimationFrame(raf);
	}, [messages, isLoading]);

	useEffect(() => {
		if (!isLoading && inputRef.current) {
			inputRef.current.focus();
		}
	}, [isLoading]);

	const handleSend = () => {
		if (inputMessage.trim()) {
			onSendMessage(inputMessage.trim());
			setInputMessage("");
		}
	};

	const handleKeyPress = (e: React.KeyboardEvent) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	};

	const formatTime = (timestamp: string) => {
		return new Date(timestamp).toLocaleTimeString([], {
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	return (
		<div className="flex flex-col min-h-0 max-h-full">
			{/* Use a plain overflow-auto container so height is strictly constrained by parent */}
			<div
				ref={scrollAreaRef}
				className="flex-1 min-h-0 p-4 pb-0 border rounded-lg overflow-auto"
			>
				{/* inner column must NOT force 100% height */}
				<div className="flex flex-col gap-4">
					{messages.map((message) => (
						<div
							key={message.id}
							className={`flex gap-3 ${
								message.sender === Sender.STUDENT ? "justify-end" : "justify-start"
							}`}
						>
							{message.sender === Sender.PATIENT && (
								<div className="flex-shrink-0">
									<div className="w-6 h-6 bg-brand-light-gray rounded-full flex items-center justify-center">
										<User className="h-4 w-4 text-brand-slate-blue" />
									</div>
								</div>
							)}

							<div
								className={`max-w-[85%] rounded-lg p-3 ${
									message.sender === Sender.STUDENT
										? "bg-brand-slate-blue text-white"
										: "bg-gray-100 text-gray-900"
								}`}
							>
								<p className="text-xs">{message.message}</p>
								<p
									className={`text-xs mt-1 ${
										message.sender === Sender.STUDENT ? "text-brand-teal" : "text-gray-500"
									}`}
								>
									{formatTime(message.timestamp)}
								</p>
							</div>

							{message.sender === Sender.STUDENT && (
								<div className="flex-shrink-0">
									<div className="w-6 h-6 bg-brand-teal rounded-full flex items-center justify-center">
										<Stethoscope className="h-4 w-4 text-slate-blue" />
									</div>
								</div>
							)}
						</div>
					))}

					{isLoading && (
						<div className="flex gap-3 justify-start">
							<div className="flex-shrink-0">
								<div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
									<User className="h-4 w-4 text-blue-600" />
								</div>
							</div>
							<div className="max-w-[70%] rounded-lg p-3 bg-gray-100 text-gray-900">
								<div className="flex items-center gap-2">
									<div className="flex gap-1">
										<div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
										<div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
										<div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
									</div>
									<span className="text-xs text-gray-500">Patient is thinking...</span>
								</div>
							</div>
						</div>
					)}

					{/* Invisible div to scroll to */}
					<div ref={messagesEndRef} />
				</div>
			</div>

			<div className="flex gap-2 mt-4">
				<Input
					ref={inputRef}
					value={inputMessage}
					onChange={(e) => setInputMessage(e.target.value)}
					onKeyPress={handleKeyPress}
					placeholder={
						isLoading
							? "Waiting for patient response..."
							: "Type your message to the patient..."
					}
					className="flex-1"
					disabled={isLoading}
				/>
				<Button
					onClick={handleSend}
					disabled={!inputMessage.trim() || isLoading}
				>
					<Send className="h-4 w-4" />
				</Button>
				{/*<Button
					onClick={() => alert("Voice feature")}
					disabled={isLoading}
					variant={"outline"}
				>
					<Mic className="h-4 w-4" />
				</Button>*/}
			</div>

			{/*<div className="mt-2 text-xs text-gray-500">
				<p>
					💡 Try asking about: pain location, duration, triggers, associated
					symptoms, medical history
				</p>
			</div>*/}
		</div>
	);
}
