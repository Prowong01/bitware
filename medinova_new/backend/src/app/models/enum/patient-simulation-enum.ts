/**
 * @swagger
 * components:
 *   schemas:
 *     Sender:
 *       type: string
 *       enum:
 *         - Student
 *         - Patient
 *       description: Enum representing the sender of a message.
 */
export enum Sender {
	STUDENT = 'Student',
	PATIENT = 'Patient'
}

/**
 * @swagger
 * components:
 *   schemas:
 *     InvestigationStatus:
 *       type: string
 *       enum:
 *         - Pending
 *         - Completed
 *       description: Enum representing the status of an investigation.
 */
export enum InvestigationStatus {
	PENDING = 'Pending',
	COMPLETED = 'Completed'
}

/**
 * @swagger
 * components:
 *   schemas:
 *     SessionCompletionStatus:
 *       type: string
 *       enum:
 *         - Submitted
 *         - Abandoned
 *         - Timed_Out
 *       description: Enum representing the completion status of a session.
 */
export enum SessionCompletionStatus {
	SUBMITTED = 'Submitted',
	ABANDONED = 'Abandoned',
	TIMED_OUT = 'Timed_Out'
}
