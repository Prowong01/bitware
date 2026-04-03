import { Examination } from './case-generation-model';
import { InvestigationStatus, Sender } from './enum/patient-simulation-enum';

// #region request models
/**
 * @swagger
 * components:
 *   schemas:
 *     PatientSimulationRequest:
 *       type: object
 *       properties:
 *         session_id:
 *           type: string
 *         message:
 *           type: string
 *       required:
 *         - session_id
 *         - message
 */
export interface PatientSimulationRequest {
	session_id: string;
	message: string;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     FirstMessageRequest:
 *       type: object
 *       properties:
 *         case_id:
 *           type: string
 *       required:
 *         - case_id
 */
export interface FirstMessageRequest {
	case_id: string;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     SessionCompletionRequest:
 *       type: object
 *       properties:
 *         session_id:
 *           type: string
 *         status:
 *           type: string
 *         duration_minutes:
 *           type: number
 *         investigations:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/InvestigationData'
 *         prescriptions:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/MedicationData'
 *         discontinued_medications:
 *           type: array
 *           items:
 *             type: string
 *           required:
 *             - session_id
 *             - status
 *             - duration_minutes
 *             - investigations
 *             - prescriptions
 *             - discontinued_medications
 */
export interface SessionCompletionRequest {
	session_id: string;
	status: string;
	duration_minutes: number;
	investigations: InvestigationData[];
	medications: MedicationData[];
	discontinued_medications: string[];
}

/**
 * @swagger
 * components:
 *   schemas:
 *     SessionDataRequest:
 *       type: object
 *       properties:
 *         session_id:
 *           type: string
 *         investigations:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/InvestigationData'
 *         prescriptions:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/MedicationData'
 *         documentations:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Documentation'
 *         examinations:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Examination'
 *         discontinued_medications:
 *           type: array
 *           items:
 *             type: string
 *           required:
 *             - session_id
 */
export interface SessionDataRequest {
	session_id: string;
	investigations?: InvestigationData[];
	medications?: MedicationData[];
	documentations?: Documentation[];
	examinations?: Examination[];
}

/**
 * @swagger
 * components:
 *   schemas:
 *     SessionActionLogRequest:
 *       type: object
 *       properties:
 *         session_id:
 *           type: string
 *         action_log:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ActionLog'
 *           required:
 *             - session_id
 */
export interface SessionActionLogRequest {
	session_id: string;
	action_log: ActionLog;
}
// #endregion

// #region response models
/**
 * @swagger
 * components:
 *   schemas:
 *     PatientSimulationResponse:
 *       type: object
 *       properties:
 *         patient_response:
 *           type: string
 *         conversation_id:
 *           type: string
 *         timestamp:
 *           type: string
 *       required:
 *         - timestamp
 */
export interface PatientSimulationResponse {
	patient_response?: string;
	conversation_id?: string;
	timestamp: string;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     FirstMessageResponse:
 *       type: object
 *       properties:
 *         first_message:
 *           type: string
 *         personality_traits:
 *           type: string
 *         timestamp:
 *           type: string
 *       required:
 *         - timestamp
 */
export interface FirstMessageResponse {
	first_message?: string;
	personality_traits?: string;
	timestamp: string;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     SessionCompletionResponse:
 *       type: object
 *       properties:
 *         session_id:
 *           type: string
 *         completed_status:
 *           type: string
 *         timestamp:
 *           type: string
 *       required:
 *         - session_id
 *         - completed_status
 *         - timestamp
 */
export interface SessionCompletionResponse {
	session_id: string;
	completed_status: string;
	timestamp: string;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     SessionDataResponse:
 *       type: object
 *       properties:
 *         session_id:
 *           type: string
 *         timestamp:
 *           type: string
 *       required:
 *         - session_id
 *         - timestamp
 */
export interface SessionDataResponse {
	session_id: string;
	timestamp: string;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     SessionActionLogResponse:
 *       type: object
 *       properties:
 *         session_id:
 *           type: string
 *         timestamp:
 *           type: string
 *       required:
 *         - session_id
 *         - timestamp
 */
export interface SessionActionLogResponse {
	session_id: string;
	timestamp: string;
}
// #endregion

// #region other models
/**
 * @swagger
 * components:
 *   schemas:
 *     ChatMessage:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         sender:
 *           $ref: '#/components/schemas/Sender'
 *         message:
 *           type: string
 *         timestamp:
 *           type: string
 */
export interface ChatMessage {
	id: string;
	sender: Sender;
	message: string;
	timestamp: string;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     Documentation:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         type:
 *           type: string
 *         title:
 *           type: string
 *         content:
 *           type: string
 *       created_at:
 *         type: string
 *       author:
 *         type: string
 *       is_draft:
 *         type: boolean
 *       required:
 *         - id
 *         - is_draft
 *         - title
 *         - content
 */
export interface Documentation {
	id: string;
	type: string | null;
	title: string;
	content: string;
	created_at: string | null;
	author: string | null;
	is_draft: boolean;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     InvestigationData:
 *       type: object
 *       properties:
 *         investigation_id:
 *           type: string
 *         status:
 *           type: string
 *         result:
 *           type: string
 *         ordered_at:
 *           type: string
 */
export interface InvestigationData {
	investigation_id: string;
	status: InvestigationStatus;
	result?: string;
	ordered_at: string;
	completed_at?: string;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     MedicationData:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         dosage:
 *           type: string
 *         frequency:
 *           type: string
 *         duration:
 *           type: string
 *         instructions:
 *           type: string
 *         prn:
 *           type: boolean
 *       required:
 *         - id
 *         - name
 *         - dosage
 *         - frequency
 *         - duration
 *         - route
 *         - prn
 */
export interface MedicationData {
	id: string;
	name: string;
	dosage: string;
	frequency: string;
	duration: string;
	route: string;
	instructions?: string;
	prn: boolean;
}

export interface ActionLog {
	action: string;
	timestamp: string;
	details:
		| RemoveMedicationActionDetails
		| OrderInvestigationActionDetails
		| PrescribeMedicationActionDetails
		| DocumentationActionDetails
		| ExaminationActionDetails;
}

export interface RemoveMedicationActionDetails {
	medication: MedicationData;
}

export interface OrderInvestigationActionDetails {
	investigation: string;
	result?: string;
}

export interface PrescribeMedicationActionDetails {
	medication: MedicationData;
}

export interface DocumentationActionDetails {
	documentation: Documentation;
}

export interface ExaminationActionDetails {
	examination: Examination;
}
// #endregion
