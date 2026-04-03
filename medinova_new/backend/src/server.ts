import app from './app';
import { logInfo } from './config/logger-config';
import dotenv from 'dotenv';

dotenv.config();

app.listen(process.env.PORT || 3001, () => {
	logInfo(`Server listening on port ${process.env.PORT || 3001}`, {
		service: 'server'
	});
});
