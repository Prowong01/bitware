import { InvestigationModel } from '../models/case-generation-model';
import { CaseDifficulty, Gender } from '../models/enum/case-generation-enum';
import { LLMProvider, PromptCategory } from '../models/enum/general';
import {
	ActionLog,
	InvestigationData
} from '../models/patient-simulation-model';
import { Actions } from '../models/scoring-model';
import * as promptUtil from '../utils/prompt-util';
import crypto from 'crypto';

const personalityTraitsList = [
	'Anxious and worries about health outcomes',
	/*'Calm and analytical about symptoms',
	'Talkative and shares lots of details',
	'Reserved and needs prompting to share information',
	'Optimistic and downplays symptoms',
	'Pessimistic and focuses on worst-case scenarios',
	'Detail-oriented and precise about timing/symptoms',
	'Vague about details and approximate with descriptions',
	'Proactive about health and asks lots of questions',
	"Passive and follows doctor's lead",
	'Skeptical of medical advice',
	'Trusting and compliant with recommendations',
	'Emotional and expressive about pain/discomfort',
	'Stoic and minimizes expression of pain',
	'Educated about medical terms',
	'Uses simple language and avoids medical jargon',
	'Forgetful about medication timing/doses',
	'Meticulous about tracking medications and symptoms',
	'Concerned about medication side effects',
	'Willing to try new treatments',
	'Family-focused and mentions impact on loved ones',
	'Work-focused and concerned about missing time',
	'Cost-conscious about medical expenses',
	'Health-conscious and mentions lifestyle factors'*/
];

export const formatCaseGenerationPrompt = (
	provider: LLMProvider,
	prompt: string,
	difficulty: CaseDifficulty,
	investigations: InvestigationModel[] = []
) => {
	const template = promptUtil.loadPromptFile(
		provider,
		PromptCategory.CaseGeneration,
		'case_generation'
	);
	return promptUtil.formatPrompt(template, {
		prompt: prompt,
		investigations: JSON.stringify(investigations),
		difficulty: difficulty
	});
};

export const formatPatientSimulationPrompt = (
	provider: LLMProvider,
	patientName: string,
	patientAge: string,
	patientDOB: string,
	patientGender: Gender,
	chiefComplaint: string,
	patientBackground: string,
	patientInstructions: string,
	patientDiagnosis: string,
	medicalHistory: string,
	currentMedications: Array<Record<string, any>>,
	documentations: Array<Record<string, any>>,
	vitalSigns: Record<string, any>,
	conversationContext: string,
	studentInput: string,
	caseId: string | null = null
) => {
	// Format medications as readable text
	const medicationsText = currentMedications
		.map((med) =>
			`- ${med.name ?? 'Unknown'} ${med.dosage ?? ''} ${med.frequency ?? ''}`.trim()
		)
		.join('\n');

	// Format documentations as readable text
	const documentationsText = documentations
		.map((doc) =>
			`- ${doc.type ?? 'Unknown'} ${doc.title ?? 'Untitled'} ${doc.content ?? ''}`.trim()
		)
		.join('\n');

	// Format vital signs as readable text
	const vitalSignsText = Object.entries(vitalSigns)
		.map(
			([key, value]) =>
				`- ${key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}: ${value}`
		)
		.join('\n');

	const personalityTraits = generatePersonalityTraits(caseId);

	const template = promptUtil.loadPromptFile(
		provider,
		PromptCategory.PatientSimulation,
		'patient_simulation'
	);
	return promptUtil.formatPrompt(template, {
		patient_name: patientName,
		patient_age: patientAge,
		patient_date_of_birth: patientDOB,
		patient_gender: patientGender,
		chief_complaint: chiefComplaint,
		background: patientBackground,
		instructions: patientInstructions,
		diagnosis: patientDiagnosis,
		medical_history: medicalHistory,
		current_medications: medicationsText,
		documentations: documentationsText,
		vital_signs: vitalSignsText,
		conversation_context: conversationContext,
		student_input: studentInput,
		personality_traits: personalityTraits
	});
};

export const formatScoringPrompt = (
	provider: LLMProvider,
	caseName: string,
	difficulty: CaseDifficulty,
	patientDetails: Record<string, any>,
	conversationLog: Array<Record<string, any>>,
	feedbackPrompt: string,
	duration: number,
	actionsTaken: Actions,
	actionLog: ActionLog[]
) => {
	// Format conversation log as readable text
	const conversationText =
		!conversationLog || conversationLog.length === 0
			? 'No conversation history available.'
			: conversationLog
				.map(
					(msg) =>
						`[${msg.timestamp ?? 'Unknown'}] ${msg.sender ?? 'Unknown'}: ${msg.message ?? ''}`
				)
				.join('\n');

	// Format patient details as readable text
	const patientText = Object.entries(patientDetails)
		.map(
			([key, value]) =>
				`- ${key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}: ${value}`
		)
		.join('\n');

	// Format actions as list
	const actionsText = !actionsTaken
		? 'No actions were taken.'
		: Object.entries(actionsTaken)
			.map(([key, value]) => `- ${key}: ${JSON.stringify(value)}`)
			.join('\n');

	// Format action log as readable text
	const actionLogText =
		!actionLog || actionLog.length === 0
			? 'No action log available.'
			: actionLog.map((log) => `- ${JSON.stringify(log, null, 2)}`).join('\n');

	const template = promptUtil.loadPromptFile(
		provider,
		PromptCategory.Scoring,
		'session_scoring'
	);
	return promptUtil.formatPrompt(template, {
		case_name: caseName,
		difficulty: difficulty,
		patient_details: patientText,
		conversation_log: conversationText,
		feedback_prompt: feedbackPrompt,
		duration: duration,
		actions_taken: actionsText,
		action_log: actionLogText
	});
};

export const generatePersonalityTraits = (
	caseId: string | null = null
): string => {
	// Use caseId as seed for consistent personalities across sessions
	let seed = caseId
		? parseInt(
			crypto.createHash('md5').update(caseId).digest('hex').slice(0, 8),
			16
		)
		: Date.now();
	const traitsCount = Math.floor(seed % 2) + 2; // 2 or 3 traits

	// Simple seeded shuffle
	const shuffled = [...personalityTraitsList];
	for (let i = shuffled.length - 1; i > 0; i--) {
		seed = (seed * 9301 + 49297) % 233280;
		const j = Math.floor((seed / 233280) * (i + 1));
		[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
	}

	const selectedTraits = shuffled.slice(0, traitsCount);
	return selectedTraits.join(', ');
};

export const generatePatientFirstMessage = (
	patientName: string,
	patientAge: number,
	chiefComplaint: string,
	caseId: string | null = null
): string => {
	// Get personality traits for this patient
	let selectedGreeting = '';
	const traits = generatePersonalityTraits(caseId);
	const traitList = traits.split(',').map((trait) => trait.trim());

	// Base greeting templates based on personality traits
	const greetingTemplates: Record<string, string[]> = {
		anxious: [
			`👋 Hello doctor.`,
			/*`Hi doctor, I’m concerned and hoping you can tell me what’s happening.`,
			`Hello, I’m anxious and wanted to speak with you about what’s going on.`,
			`Hi doctor, I’m nervous and need some guidance.`,
			`Hello, I’m feeling uneasy and hoping you can help me understand.`,
			`Hi doctor, I’m worried about what’s happening and need some advice.`,
			`Hello, I’m anxious and would like your reassurance.`,
			`Hi doctor, I’m concerned and hoping you can help me figure things out.`,
			`Hello, I’m feeling stressed and need your help to understand this.`,
			`Hi doctor, I’m feeling nervous and unsure about what’s going on.`,
			`Hello, I’m worried something might be wrong and wanted to get checked.`,
			`Hi doctor, I’m anxious and need your help to understand my situation.`,
			`Hello, I’m concerned and would like your guidance.`,
			`Hi doctor, I’m feeling uneasy and need some support.`,
			`Hello, I’m nervous about what’s happening and wanted to talk to you.`,
			`Hi doctor, I’m worried and hoping you can help me.`,
			`Hello, I’m anxious and need some advice about what’s going on.`,
			`Hi doctor, I’m concerned and would like your input.`,
			`Hello, I’m feeling uncertain and need your help to understand.`,
			`Hi doctor, I’m nervous and want to make sure nothing serious is happening.`,
			`Hello, I’m worried and hoping you can clarify what’s happening.`,
			`Hi doctor, I’m feeling anxious and need some guidance.`,
			`Hello, I’m concerned and need your advice on this situation.`,
			`Hi doctor, I’m nervous and would like some reassurance.`,
			`Hello, I’m feeling worried and want to understand what’s going on.`,
			`Hi doctor, I’m anxious and would like your help.`,
			`Hello, I’m concerned and need guidance from you.`,
			`Hi doctor, I’m nervous and need help understanding this.`,
			`Hello, I’m worried and would like your support.`,
			`Hi doctor, I’m feeling anxious and want your advice.`,
			`Hello, I’m concerned and hoping you can help me understand what’s happening.`,*/
		],
		/*calm: [
			`Good morning, doctor. I'm ${patientName}, and I'm here about ${chiefComplaint.toLowerCase()}. I'd like to understand what might be causing it.`,
			`Hello doctor, I'm ${patientName}. I've been experiencing ${chiefComplaint.toLowerCase()} and thought I should get it checked out.`,
			`Hi there, I'm ${patientName}. I'm here because of ${chiefComplaint.toLowerCase()} - nothing too urgent, but I wanted your professional opinion.`
		],
		talkative: [
			`Oh hi doctor! I'm ${patientName}, so glad to finally meet you. I've been having ${chiefComplaint.toLowerCase()} and let me tell you, it's been quite the experience...`,
			`Hello doctor! ${patientName} here. About this ${chiefComplaint.toLowerCase()} - there's so much I need to tell you about what's been happening.`,
			`Hi doctor! I'm ${patientName} and I'm here about ${chiefComplaint.toLowerCase()}. I have so many questions and details to share with you.`
		],
		reserved: [
			`Doctor, I'm ${patientName}. I'm here about ${chiefComplaint.toLowerCase()}.`,
			`Hello. ${patientName}. ${chiefComplaint}.`,
			`Hi doctor. I'm ${patientName}, here for ${chiefComplaint.toLowerCase()}. What do you need to know?`
		],
		optimistic: [
			`Hi doctor! I'm ${patientName}. I've got ${chiefComplaint.toLowerCase()}, but I'm sure it's nothing serious - probably just need some advice.`,
			`Good day, doctor! ${patientName} here. Having some ${chiefComplaint.toLowerCase()}, but I'm confident you'll sort me right out.`,
			`Hello doctor! I'm ${patientName}. Got ${chiefComplaint.toLowerCase()}, but I'm feeling positive about getting this resolved today.`
		],
		pessimistic: [
			`Doctor, I'm ${patientName}. I've been having ${chiefComplaint.toLowerCase()} and I'm concerned it might be something serious.`,
			`Hello doctor, ${patientName} here. This ${chiefComplaint.toLowerCase()} has me worried - I keep thinking about worst-case scenarios.`,
			`Hi doctor. I'm ${patientName}. Having ${chiefComplaint.toLowerCase()} and I can't shake the feeling that something's really wrong.`
		]*/
	};

	// Determine primary greeting style based on dominant trait
	let greetingStyle = 'anxious'; // default
	for (const trait of traitList) {
		const traitLower = trait.toLowerCase();
		if (traitLower.includes('anxious') || traitLower.includes('worries')) {
			greetingStyle = 'anxious';
			break;
		} else if (
			traitLower.includes('calm') ||
			traitLower.includes('analytical')
		) {
			greetingStyle = 'calm';
			break;
		} else if (
			traitLower.includes('talkative') ||
			traitLower.includes('details')
		) {
			greetingStyle = 'talkative';
			break;
		} else if (
			traitLower.includes('reserved') ||
			traitLower.includes('prompting')
		) {
			greetingStyle = 'reserved';
			break;
		} else if (
			traitLower.includes('optimistic') ||
			traitLower.includes('downplays')
		) {
			greetingStyle = 'optimistic';
			break;
		} else if (
			traitLower.includes('pessimistic') ||
			traitLower.includes('worst-case')
		) {
			greetingStyle = 'pessimistic';
			break;
		}
	}

	// Use caseId as seed for consistent message selection
	const seed = caseId
		? parseInt(
			crypto
				.createHash('md5')
				.update(caseId + '_greeting')
				.digest('hex')
				.slice(0, 8),
			16
		)
		: Date.now();

	// Seeded random selection
	const greetings = greetingTemplates[greetingStyle];
	const idx = greetings.length > 1 ? Math.floor(seed % greetings.length) : 0;
	selectedGreeting = greetings[idx];

	console.log(selectedGreeting);

	return selectedGreeting;
};
