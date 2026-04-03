import {
	CaseDifficulty,
	Gender,
	InvestigationType
} from './enum/case-generation-enum';

// #region request models
/**
 * @swagger
 * components:
 *   schemas:
 *     CaseGenerationRequest:
 *       type: object
 *       properties:
 *         prompt:
 *           type: string
 *         difficulty:
 *           $ref: '#/components/schemas/CaseDifficulty'
 *         category:
 *           type: string
 *       required:
 *         - prompt
 */
export interface CaseGenerationRequest {
	prompt: string;
	difficulty?: CaseDifficulty;
	category?: string;
}
// #endregion

// #region response models
/**
 * @swagger
 * components:
 *   schemas:
 *     PatientDataResponse:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         age:
 *           type: number
 *         gender:
 *           $ref: '#/components/schemas/Gender'
 *         height:
 *           type: string
 *         weight:
 *           type: string
 *         chief_complaint:
 *           type: string
 *         background:
 *           type: string
 *         instructions:
 *           type: string
 *         diagnosis:
 *           type: string
 *         date_of_birth:
 *           type: string
 *         allergies:
 *           type: string
 *         resuscitation_status:
 *           type: string
 *         hospital_number:
 *           type: string
 *         vital_signs:
 *           $ref: '#/components/schemas/PatientVitalSigns'
 */
export interface PatientDataResponse {
	name: string;
	age: number;
	gender: Gender;
	height: string;
	weight: string;
	chief_complaint: string;
	background: string;
	instructions: string;
	diagnosis: string;
	date_of_birth: string;
	allergies: string;
	resuscitation_status: string;
	hospital_number: string;
	vital_signs: PatientVitalSigns;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     MedicationResponse:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         dosage:
 *           type: string
 *         frequency:
 *           type: string
 *         route:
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
 *         - route
 *         - duration
 *         - prn
 */
export interface MedicationResponse {
	id: string;
	name: string;
	dosage: string;
	frequency: string;
	route: string;
	duration: string;
	instructions?: string;
	prn: boolean;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     DocumentationResponse:
 *       type: object
 *       properties:
 *         type:
 *           type: string
 *         title:
 *           type: string
 *         content:
 *           type: string
 *         author:
 *           type: string
 *         created_at:
 *           type: string
 *           format: date-time
 *         is_draft:
 *           type: boolean
 */
export interface DocumentationResponse {
	id: string;
	type: string;
	title: string;
	content: string;
	author?: string;
	created_at: string;
	is_draft: boolean;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     CaseGenerationResponse:
 *       type: object
 *       properties:
 *         case_name:
 *           type: string
 *         case_difficulty:
 *           type: string
 *         case_category:
 *           type: string
 *         patient_data:
 *           $ref: '#/components/schemas/PatientDataResponse'
 *         current_medications:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/MedicationResponse'
 *         documentations:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/DocumentationResponse'
 *         feedback_prompt:
 *           type: string
 *         specialized_investigations:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/SpecializedInvestigation'
 *         examinations:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Examination'
 * 	  	   recommended_max_attempt:
 * 	         type: number
 *         recommended_max_duration:
 *           type: number
 *         bleep_message:
 *           type: string
 *         generation_metadata:
 *           type: object
 *           additionalProperties: true
 */
export interface CaseGenerationResponse {
	case_name: string;
	case_difficulty: CaseDifficulty;
	case_category: string | null;
	patient_data: PatientDataResponse | null;
	current_medications: MedicationResponse[];
	documentations: DocumentationResponse[];
	feedback_prompt: string | null;
	specialized_investigations: SpecializedInvestigation[] | null;
	examinations: Examination[] | null;
	recommended_max_attempt: number | null;
	recommended_max_duration: number | null; // in minutes
	bleep_message?: string | null;
	generation_metadata?: Record<string, any>;
}
// #endregion

// #region other models
/**
 * @swagger
 * components:
 *   schemas:
 *     PatientVitalSigns:
 *       type: object
 *       properties:
 *         temperature:
 *           type: string
 *         blood_pressure:
 *           type: string
 *         heart_rate:
 *           type: string
 *         respiratory_rate:
 *           type: string
 *         oxygen_saturation:
 *           type: string
 */
export interface PatientVitalSigns {
	temperature: string;
	blood_pressure: string;
	heart_rate: string;
	respiratory_rate: string;
	oxygen_saturation: string;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     InvestigationModel:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         type:
 *           $ref: '#/components/schemas/InvestigationType'
 *         cost:
 *           type: number
 *         duration:
 *           type: number
 *         description:
 *           type: string
 *         default_result:
 *           type: string
 */
export interface InvestigationModel {
	id: string;
	name: string;
	default_result: string | null;
	type: InvestigationType | null;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     SpecializedInvestigation:
 *       type: object
 *       properties:
 *         investigation_id:
 *           type: string
 *         investigation_name:
 *           type: string
 *         result:
 *           type: string
 */
export interface SpecializedInvestigation {
	investigation_id: string;
	investigation_name: string;
	type: InvestigationType | null;
	result: string;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     Examination:
 *       type: object
 *       properties:
 *         part:
 *           type: string
 *         findings:
 *           type: string
 *         required:
 *           - part
 *           - findings
 */
export interface Examination {
	part: string;
	findings: string;
}
// #endregion
