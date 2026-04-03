import { OpenAI } from 'openai';
import {
	GoogleGenerativeAI,
	GenerativeModel,
	GenerationConfig
} from '@google/generative-ai';
import { LLMProvider } from '../models/enum/general';
import dotenv from 'dotenv';
import { CaseDifficulty } from '../models/enum/case-generation-enum';
import * as promptService from './prompt-service';
import { InvestigationModel } from '../models/case-generation-model';

dotenv.config();

class LLMService {
	private provider: LLMProvider;
	private client: any;

	constructor(provider: LLMProvider = LLMProvider.OpenAI) {
		this.provider = provider;
		this.setupClient();
	}

	private setupClient() {
		if (this.provider === LLMProvider.OpenAI) {
			const apiKey = process.env.OPENAI_API_KEY;
			if (!apiKey) {
				throw new Error('OPENAI_API_KEY environment variable is required.');
			}
			this.client = new OpenAI({ apiKey });
		} else if (this.provider === LLMProvider.GoogleGemini) {
			const apiKey = process.env.GEMINI_API_KEY;
			if (!apiKey) {
				throw new Error('GEMINI_API_KEY environment variable is required.');
			}
			this.client = new GoogleGenerativeAI(apiKey);
		} else {
			throw new Error('Unsupported LLM provider');
		}
	}

	async generateCase(
		prompt: string,
		difficulty: CaseDifficulty = CaseDifficulty.INTERMEDIATE,
		investigations: InvestigationModel[] = []
	): Promise<Record<string, any>> {
		let content: any;

		const systemPrompt = promptService.formatCaseGenerationPrompt(
			this.provider,
			prompt,
			difficulty,
			investigations
		);

		console.log(systemPrompt.length);

		try {
			content = await this.callLLM(systemPrompt, prompt);
			try {
				console.log(content);
				return JSON.parse(content);
			} catch (error) {
				return await this.extractJsonFromResponse(content);
			}
		} catch (error) {
			throw new Error(`Failed to generate case: ${String(error)}`);
		}
	}

	async simulatePatient(
		caseData: Record<string, any>,
		conversationHistory: Array<Record<string, any>>,
		newMessage: string
	): Promise<string> {
		const patient_data = caseData['patient_data'] || {};

		// Build conversation context
		let conversationContext = '';
		const lastMessages = conversationHistory.slice(-10); // Keep last 10 messages for context
		for (const msg of lastMessages) {
			const role = msg['sender'] || '';
			const message = msg['message'] || '';
			conversationContext += `${role}: ${message}\n`;
		}

		const systemPrompt = promptService.formatPatientSimulationPrompt(
			this.provider,
			patient_data['name'] || 'Patient',
			patient_data['age'] || 'Unknown',
			patient_data['date_of_birth'] || 'Unknown',
			patient_data['gender'] || 'Unknown',
			patient_data['chief_complaint'] || 'Not specified',
			patient_data['background'] || 'Not specified',
			patient_data['instructions'] || 'Not specified',
			patient_data['diagnosis'] || 'Not specified',
			JSON.stringify(patient_data['medical_history'] || {}),
			patient_data['current_medications'] || [],
			patient_data['documentations'] || [],
			patient_data['vital_signs'] || {},
			conversationContext,
			newMessage,
			caseData['case_id'] || null
		);

		let content: any;

		try {
			content = await this.callLLM(systemPrompt, newMessage);
			return content;
		} catch (error) {
			throw new Error(`Failed to generate case: ${String(error)}`);
		}
	}

	async scoreSession(
		caseData: Record<string, any>,
		conversationHistory: Array<Record<string, any>>,
		duration: number = 0,
		actionsTaken: any = null,
		actionLog: any = null
	): Promise<Record<string, any>> {
		const patient_data = caseData.patient_data || {};

		const systemPrompt = promptService.formatScoringPrompt(
			this.provider,
			caseData.case_name || 'Unknown Case',
			caseData.difficulty || CaseDifficulty.INTERMEDIATE,
			patient_data,
			conversationHistory,
			caseData.feedback_prompt || '',
			duration,
			actionsTaken,
			actionLog
		);

		console.log(systemPrompt);

		let content: any;

		try {
			content = await this.callLLM(
				systemPrompt,
				'Please evaluate this simulation session.'
			);
			try {
				return JSON.parse(content);
			} catch (error) {
				return await this.extractJsonFromResponse(content);
			}
		} catch (error) {
			throw new Error(`Failed to generate case: ${String(error)}`);
		}
	}

	// private methods
	private async callLLM(
		systemPrompt: string,
		userPrompt: string
	): Promise<string> {
		let content: any;

		try {
			if (this.provider === LLMProvider.OpenAI) {
				const response = await this.client.chat.completions.create({
					model: 'gpt-4.1-mini',
					messages: [
						{ role: 'system', content: systemPrompt },
						{ role: 'user', content: userPrompt }
					],
					temperature: 0.7,
					max_tokens: 3000
				});
				content = response.choices[0].message?.content;
			} else if (this.provider === LLMProvider.GoogleGemini) {
				const model = this.client.getGenerativeModel({ model: 'gemini-pro' });
				const generationConfig: GenerationConfig = {
					temperature: 0.7,
					maxOutputTokens: 3000
				};
				const response = await model.generateContent(
					`${systemPrompt}\n\nUser prompt: ${userPrompt}`,
					generationConfig
				);
				content = response.text();
			}

			return content;
		} catch (error: any) {
			throw new Error(`Failed to call LLM: ${String(error)}`);
		}
	}

	private async extractJsonFromResponse(
		responseText: string
	): Promise<Record<string, any>> {
		const jsonStart = responseText.indexOf('{');
		const jsonEnd = responseText.lastIndexOf('}') + 1;

		if (jsonStart === -1 || jsonEnd === -1) {
			throw new Error(`Failed to extract JSON from response: ${responseText}`);
		}

		const jsonString = responseText.substring(jsonStart, jsonEnd);
		try {
			return JSON.parse(jsonString);
		} catch (error) {
			throw new Error(`Failed to parse JSON from response: ${String(error)}`);
		}
	}
}

// Global LLM service instance - lazy initialization
let llmServiceInstance: LLMService | null = null;

export function getLLMService(): LLMService {
	if (!llmServiceInstance) {
		const provider =
			(process.env.LLM_PROVIDER as LLMProvider) || LLMProvider.OpenAI;
		llmServiceInstance = new LLMService(provider);
	}
	return llmServiceInstance;
}
