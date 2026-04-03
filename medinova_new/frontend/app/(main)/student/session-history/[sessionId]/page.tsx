import { redirect } from "next/navigation";

interface SessionDetailsProps {
	params: {
		sessionId: string;
	};
}

export default function SessionDetailsPage({ params }: SessionDetailsProps) {
	if (params.sessionId) {
		redirect("/student/session-history/" + params.sessionId + "/review");
	} else {
		redirect("/student/session-history");
	}
}
