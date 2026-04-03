import { Request, Response, NextFunction } from 'express';
import { ScoringRequest } from '../models/scoring-model';
import * as scoringService from '../services/scoring-service';

export const scoreSession = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	const model: ScoringRequest = req.body;
	next(await scoringService.scoreSession(model));
};
