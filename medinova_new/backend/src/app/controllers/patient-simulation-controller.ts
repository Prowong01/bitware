import { Request, Response, NextFunction } from 'express';
import {
	FirstMessageRequest,
	PatientSimulationRequest,
	SessionActionLogRequest,
	SessionCompletionRequest,
	SessionDataRequest
} from '../models/patient-simulation-model';
import * as patientSimulationService from '../services/patient-simulation-service';

export const simulatePatientChat = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	const model: PatientSimulationRequest = req.body;
	next(await patientSimulationService.simulatePatientChat(model));
};

export const generateFirstMessage = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	const model: FirstMessageRequest = req.body;
	next(await patientSimulationService.generateFirstMessage(model));
};

export const completeSession = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	const model: SessionCompletionRequest = req.body;
	next(await patientSimulationService.completeSession(model));
};

export const saveSessionData = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	const model: SessionDataRequest = req.body;
	next(await patientSimulationService.saveSessionData(model));
};

export const saveSessionActionLog = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	const model: SessionActionLogRequest = req.body;
	next(await patientSimulationService.saveSessionActionLog(model));
};
