export enum Result {
	FAILED = 0,
	SUCCEEDED = 1
}

export enum HttpStatusCode {
	OK = 200,
	BAD_REQUEST = 400,
	UNAUTHORIZED = 401,
	FORBIDDEN = 403,
	NOT_FOUND = 404,
	INTERNAL_SERVER_ERROR = 500,
	NOT_IMPLEMENTED = 501
}

export enum DeviceType {
	NONE = 0,
	IOS = 1,
	ANDROID = 2,
	WEB = 3
}

export enum OAuthType {
	Facebook = 1,
	Twitter = 2,
	Google = 3,
	Apple = 4,
	AzureAd = 5
}

export enum Language {
	English = 'en'
}

export enum LLMProvider {
	OpenAI = 'openai',
	GoogleGemini = 'gemini'
}

export enum PromptCategory {
	CaseGeneration = 'case_generation',
	MedicalResearch = 'medical_research',
	PatientSimulation = 'patient_simulation',
	Scoring = 'scoring'
}
