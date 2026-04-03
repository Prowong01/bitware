import { Request, Response, NextFunction } from 'express';
import { CaseGenerationRequest } from '../models/case-generation-model';
import * as caseGenerationService from '../services/case-generation-service';

export const generateCase = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	const model: CaseGenerationRequest = req.body;
	next(await caseGenerationService.generateCase(model));
};
