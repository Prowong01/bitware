import { getLLMService } from '../lib/llm-service';
import { ServiceResponse } from '../models/base.model';
import {
	CaseGenerationRequest,
	CaseGenerationResponse,
	DocumentationResponse,
	MedicationResponse,
	PatientDataResponse
} from '../models/case-generation-model';
import { v4 as uuidv4 } from 'uuid';
import {
	CaseDifficulty,
	Gender,
	InvestigationType
} from '../models/enum/case-generation-enum';
import { InternalServerError } from '../utils/error-util';
import { logError } from '../../config/logger-config';
import { getInvestigations } from '../lib/database-service';
import { MedicationData } from '../models/patient-simulation-model';

const loggerMeta = {
	service: 'CaseGenerationService'
};

const llmService = getLLMService();

export const generateCase = async (model: CaseGenerationRequest) => {
	const serviceResponse = new ServiceResponse<CaseGenerationResponse>();

	try {
		let responseData: CaseGenerationResponse = {} as CaseGenerationResponse;

		let investigations = await getInvestigations();

		const caseData = await llmService.generateCase(
			model.prompt,
			model.difficulty || CaseDifficulty.INTERMEDIATE,
			investigations
		);

		// Check if LLM returned an error
		if ('error' in caseData) {
			logError(`LLM generation error: ${caseData.error}`, loggerMeta);
			serviceResponse.addError(
				new InternalServerError(
					`LLM generation failed: ${caseData.error || 'Unknown error'}`
				)
			);
			return serviceResponse;
		}

		// Format the LLM output to our response format
		const { patientData, medications, documentations } =
			formatLlmOutput(caseData);
		const bleepMessage = formatBleepMessage(caseData, patientData);

		// Get feedback prompt from the generated data
		const feedbackPrompt =
			caseData.feedback_prompt ||
			"Evaluate the student's performance on this case.";

		responseData = {
			case_name: caseData.case_name || 'Medical Case',
			patient_data: patientData,
			current_medications: medications,
			documentations: documentations,
			feedback_prompt: feedbackPrompt,
			case_difficulty: caseData.difficulty || CaseDifficulty.INTERMEDIATE,
			case_category: caseData.case_category || 'other',
			specialized_investigations: caseData.specialized_investigations || [],
			examinations: caseData.examinations || [],
			recommended_max_attempt: caseData.recommended_max_attempt || 1,
			recommended_max_duration: caseData.recommended_max_duration || 30,
			bleep_message: bleepMessage || null,
			generation_metadata: {
				generated_at: new Date().toISOString(),
				prompt_length: model.prompt.length,
				difficulty: model.difficulty,
				category: model.category,
				llm_provider: process.env.LLM_PROVIDER || 'unknown',
				generation_method: 'simple_llm_call'
			}
		};

		serviceResponse.setData(responseData);

		return serviceResponse;
	} catch (error) {
		logError(`Case generation failed: ${String(error)}`, loggerMeta);
		serviceResponse.addError(
			new InternalServerError(
				`Failed to generate patient case: ${String(error)}`
			)
		);
		return serviceResponse;
	}
};

const formatLlmOutput = (
	llmResult: Record<string, any>
): {
	patientData: PatientDataResponse;
	medications: MedicationResponse[];
	documentations: DocumentationResponse[];
} => {
	// Extract patient data from LLM result
	const patientRaw = llmResult.patient_data || {};
	const medicationsRaw = llmResult.current_medications || [];
	const documentationsRaw =
		llmResult.documentations || llmResult.documentation || [];

	// Create vital signs object - ensure all values are strings
	const vitalSigns = {
		temperature: String(patientRaw.vital_signs?.temperature ?? '37.0°C'),
		blood_pressure: String(
			patientRaw.vital_signs?.blood_pressure ?? '120/80 mmHg'
		),
		heart_rate: String(patientRaw.vital_signs?.heart_rate ?? '72 bpm'),
		respiratory_rate: String(
			patientRaw.vital_signs?.respiratory_rate ?? '16 breaths/min'
		),
		oxygen_saturation: String(
			patientRaw.vital_signs?.oxygen_saturation ?? '98%'
		)
	};

	// Helper function to format height and weight
	const formatHeight = (heightValue: any) => {
		if (typeof heightValue === 'number') {
			return `${heightValue} cm`;
		}
		if (typeof heightValue === 'string' && heightValue) {
			return heightValue;
		}
		return '175 cm';
	};

	const formatWeight = (weightValue: any) => {
		if (typeof weightValue === 'number') {
			return `${weightValue} kg`;
		}
		if (typeof weightValue === 'string' && weightValue) {
			return weightValue;
		}
		return '70 kg';
	};

	// Create patient data response
	const patientData: PatientDataResponse = {
		name: patientRaw.name ?? 'Generated Patient',
		age: patientRaw.age ?? 45,
		gender: patientRaw.gender ?? Gender.OTHER,
		height: formatHeight(patientRaw.height),
		weight: formatWeight(patientRaw.weight),
		chief_complaint: patientRaw.chief_complaint ?? 'Medical evaluation needed',
		background: patientRaw.background ?? 'Patient background needed',
		instructions: patientRaw.instructions ?? 'Patient instructions needed',
		diagnosis: patientRaw.diagnosis ?? 'Patient diagnosis needed',
		date_of_birth: patientRaw.date_of_birth ?? '01/01/1979',
		allergies: patientRaw.allergies ?? 'None',
		resuscitation_status: patientRaw.resuscitation_status ?? 'Full escalation',
		hospital_number: patientRaw.hospital_number ?? '123456',
		vital_signs: vitalSigns
	};

	// Create medication responses
	const medications: MedicationData[] = [];

	for (const medData of medicationsRaw) {
		if (typeof medData === 'object' && medData.name) {
			medications.push({
				id: `med_${uuidv4().replace(/-/g, '').slice(0, 6)}`,
				name: medData.name ?? 'Unknown Medication',
				dosage: medData.dosage ?? 'As prescribed',
				frequency: medData.frequency ?? 'Daily',
				duration: medData.duration ?? 'Until symptoms resolve',
				route: medData.route ?? 'Oral',
				instructions: medData.instructions ?? 'No Special Instruction',
				prn: medData.prn ?? false
			});
		}
	}

	// Ensure at least one medication is provided
	if (medications.length === 0) {
		medications.push({
			id: `med_${uuidv4().replace(/-/g, '').slice(0, 6)}`,
			name: 'No current medications',
			dosage: 'N/A',
			frequency: 'N/A',
			duration: 'N/A',
			route: 'N/A',
			instructions: '',
			prn: false
		});
	}

	// Create documentation responses
	const documentations: any[] = [];

	for (const docData of documentationsRaw) {
		if (typeof docData === 'object' && docData.type) {
			documentations.push({
				id: `doc_${uuidv4().replace(/-/g, '').slice(0, 6)}`,
				type: docData.type ?? 'Unknown Documentation',
				title: docData.title ?? 'Untitled',
				content: docData.content ?? '',
				author: docData.author ?? 'System',
				created_at: docData.created_at ?? new Date().toISOString(),
				is_draft: docData.is_draft ?? false
			});
		}
	}

	// Ensure at least one medication is provided
	if (documentations.length === 0) {
		documentations.push({
			id: `doc_${uuidv4().replace(/-/g, '').slice(0, 6)}`,
			type: 'General',
			title: 'No current documentations',
			content: 'N/A',
			author: 'N/A',
			created_at: new Date().toISOString(),
			is_draft: false
		});
	}

	return { patientData, medications, documentations };
};

const formatBleepMessage = (
	llmResult: Record<string, any>,
	patientData: PatientDataResponse
): string => {
	const bleepMessage = llmResult?.bleep_message;

	const cleanedWardMessage =
		typeof bleepMessage === 'string' && bleepMessage.trim().length > 0
			? bleepMessage.trim()
			: buildDefaultWardMessage(patientData);

	return cleanedWardMessage;
};

const buildDefaultWardMessage = (patientData: PatientDataResponse): string => {
	const name = patientData?.name || 'the patient';
	const vitals = patientData?.vital_signs;
	const currentConcern = vitals
		? `Vitals currently around T ${vitals.temperature}, BP ${vitals.blood_pressure}, HR ${vitals.heart_rate}.`
		: 'Latest vitals are being recorded.';

	return `Doctor, can you come to review ${name}? They are deteriorating and need your assessment. ${currentConcern}`;
};
