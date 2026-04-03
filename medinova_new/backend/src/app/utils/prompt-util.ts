import { LLMProvider, PromptCategory } from '../models/enum/general';
import fs from 'fs';
import mustache from 'mustache';
import path from 'path';

export const loadPromptFile = (
	provider: LLMProvider,
	category: PromptCategory,
	promptName: string
): string => {
	try {
		return fs.readFileSync(
			`${path.resolve(__dirname, '..', 'prompts', category, `${provider}_${promptName}.txt`)}`,
			'utf-8'
		);
	} catch (error: any) {
		// Fallback to base prompt if provider-specific prompt is not found
		return fs.readFileSync(
			`${path.resolve(__dirname, '..', 'prompts', category, `base_${promptName}.txt`)}`,
			'utf-8'
		);
	}
};

export const formatPrompt = (
	template: string,
	variables: Record<string, any>
): string => {
	return mustache.render(template, variables);
};
