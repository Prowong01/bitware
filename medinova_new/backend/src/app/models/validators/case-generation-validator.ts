import * as Joi from 'joi';
import {
	CaseGenerationRequest,
	CaseGenerationResponse,
	MedicationResponse,
	PatientDataResponse,
	PatientVitalSigns
} from '../case-generation-model';
import { Gender } from '../enum/case-generation-enum';

export const CaseGenerationRequestValidator: Joi.ObjectSchema<CaseGenerationRequest> =
	Joi.object({
		prompt: Joi.string().empty(/^\s*$/).required().min(10).max(2000).messages({
			'any.required': 'Prompt is required',
			'string.empty': 'Prompt is required',
			'string.min': 'Prompt should have at least 10 characters',
			'string.max': 'Prompt should have at most 2000 characters'
		}),
		difficulty: Joi.string()
			.valid('Beginner', 'Intermediate', 'Advanced')
			.required()
			.messages({
				'any.required': 'Difficulty is required',
				'any.only':
					'Difficulty must be one of Beginner, Intermediate, or Advanced',
				'string.empty': 'Difficulty is required'
			})
	});

export const PatientVitalSignsValidator: Joi.ObjectSchema<PatientVitalSigns> =
	Joi.object({
		temperature: Joi.string()
			.pattern(/^\d+(\.\d+)?$/)
			.required()
			.messages({
				'any.required': 'Temperature is required',
				'string.pattern.base':
					'Temperature must be a number (e.g., 98.6°F or 37°C)',
				'string.empty': 'Temperature is required'
			}),
		blood_pressure: Joi.string()
			.pattern(/^\d{2,3}\/\d{2,3}$/)
			.required()
			.messages({
				'any.required': 'Blood pressure is required',
				'string.pattern.base':
					'Blood pressure must be in the format Systolic/Diastolic (e.g., 120/80 mmHg)',
				'string.empty': 'Blood pressure is required'
			}),
		heart_rate: Joi.string()
			.pattern(/^\d{2,3}$/)
			.required()
			.messages({
				'any.required': 'Heart rate is required',
				'string.pattern.base': 'Heart rate must be a number (e.g., 70 bpm)',
				'string.empty': 'Heart rate is required'
			}),
		respiratory_rate: Joi.string()
			.pattern(/^\d{2,3}$/)
			.required()
			.messages({
				'any.required': 'Respiratory rate is required',
				'string.pattern.base':
					'Respiratory rate must be a number (e.g., 16 breaths/min)',
				'string.empty': 'Respiratory rate is required'
			}),
		oxygen_saturation: Joi.string()
			.pattern(/^\d{2,3}$/)
			.required()
			.messages({
				'any.required': 'Oxygen saturation is required',
				'string.pattern.base': 'Oxygen saturation must be a number (e.g., 98%)',
				'string.empty': 'Oxygen saturation is required'
			})
	});

export const PatientDataResponseValidator: Joi.ObjectSchema<PatientDataResponse> =
	Joi.object({
		patient_id: Joi.string()
			.empty(/^\s*$/)
			.guid({ version: 'uuidv4' })
			.required()
			.messages({
				'any.required': 'Patient ID is required',
				'string.guid': 'Patient ID must be a valid UUIDv4',
				'string.empty': 'Patient ID is required'
			}),
		name: Joi.string()
			.not('generated patient', 'patient', 'test patient')
			.empty(/^\s*$/)
			.required()
			.messages({
				'any.required': 'Name is required',
				'string.empty': 'Name is required',
				'any.invalid': 'Name must be a realistic patient name'
			}),
		age: Joi.number().integer().min(0).max(120).required().messages({
			'number.base': 'Age must be a number',
			'number.integer': 'Age must be an integer',
			'number.min': 'Age cannot be negative',
			'number.max': 'Age seems unrealistic',
			'any.required': 'Age is required'
		}),
		gender: Joi.string()
			.valid(Gender.MALE, Gender.FEMALE, Gender.OTHER)
			.required()
			.messages({
				'any.required': 'Gender is required',
				'any.only': 'Gender must be male, female, or other',
				'string.empty': 'Gender is required'
			}),
		height: Joi.string()
			.pattern(/^\d+(\.\d+)?\s?(cm|m|in|ft)$/)
			.required()
			.messages({
				'any.required': 'Height is required',
				'string.pattern.base':
					'Height must include a number and unit (e.g., 170 cm, 1.7 m, 65 in, 5.5 ft)',
				'string.empty': 'Height is required'
			}),
		weight: Joi.string()
			.pattern(/^\d+(\.\d+)?\s?(kg|lbs)$/)
			.required()
			.messages({
				'any.required': 'Weight is required',
				'string.pattern.base':
					'Weight must include a number and unit (e.g., 70 kg, 154 lbs)',
				'string.empty': 'Weight is required'
			}),
		chief_complaint: Joi.string().empty(/^\s*$/).required().messages({
			'any.required': 'Presenting complaint is required',
			'string.empty': 'Presenting complaint is required'
		}),
		background: Joi.string().empty(/^\s*$/).required().messages({
			'any.required': 'Patient background is required',
			'string.empty': 'Patient background is required'
		}),
		instructions: Joi.string().empty(/^\s*$/).required().messages({
			'any.required': 'Patient instructions is required',
			'string.empty': 'Patient instructions is required'
		}),
		diagnosis: Joi.string().empty(/^\s*$/).required().messages({
			'any.required': 'Patient diagnosis is required',
			'string.empty': 'Patient diagnosis is required'
		}),
		vital_signs: PatientVitalSignsValidator.required().messages({
			'any.required': 'Vital signs are required'
		})
	});

export const MedicationResponseValidator: Joi.ObjectSchema<MedicationResponse> =
	Joi.object({
		name: Joi.string().empty(/^\s*$/).required().messages({
			'any.required': 'Medication name is required',
			'string.empty': 'Medication name is required'
		}),
		dosage: Joi.string().empty(/^\s*$/).required().messages({
			'any.required': 'Medication dosage is required',
			'string.empty': 'Medication dosage is required'
		}),
		frequency: Joi.string().empty(/^\s*$/).required().messages({
			'any.required': 'Medication frequency is required',
			'string.empty': 'Medication frequency is required'
		}),
		start_date: Joi.string().empty(/^\s*$/).isoDate().messages({
			'any.required': 'Medication start date is required',
			'string.isoDate': 'Start date must be a valid ISO 8601 date',
			'string.empty': 'Medication start date is required'
		}),
		route: Joi.string().empty(/^\s*$/).required().messages({
			'any.required': 'Medication route is required',
			'string.empty': 'Medication route is required'
		}),
		duration: Joi.string().empty(/^\s*$/).required().messages({
			'any.required': 'Medication duration is required',
			'string.empty': 'Medication duration is required'
		})
	});

export const CaseGenerationResponseValidator: Joi.ObjectSchema<CaseGenerationResponse> =
	Joi.object({
		case_id: Joi.string().empty(/^\s*$/).guid({ version: 'uuidv4' }).messages({
			'string.guid': 'Case ID must be a valid UUIDv4',
			'string.empty': 'Case ID is required'
		}),
		current_medications: Joi.array().min(1).messages({
			'array.min': 'There must be at least one current medication'
		}),
		bleep_message: Joi.string().empty(/^\s*$/).min(10).optional().allow(null).messages({
			'string.min': 'Bleep message should have at least 10 characters'
		})
	});
