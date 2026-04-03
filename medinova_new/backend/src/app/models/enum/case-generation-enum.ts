/**
 * @swagger
 * components:
 *   schemas:
 *     Gender:
 *       type: string
 *       enum:
 *         - Male
 *         - Female
 *         - Other
 *       description: Enum representing gender options for case generation.
 */
export enum Gender {
	MALE = 'Male',
	FEMALE = 'Female',
	OTHER = 'Other'
}

/**
 * @swagger
 * components:
 *   schemas:
 *     CaseDifficulty:
 *       type: string
 *       enum:
 *         - Beginner
 *         - Intermediate
 *         - Advanced
 *       description: Enum representing the difficulty levels for case generation.
 */
export enum CaseDifficulty {
	BEGINNER = 'Beginner',
	INTERMEDIATE = 'Intermediate',
	ADVANCED = 'Advanced'
}

/**
 * @swagger
 * components:
 *   schemas:
 *     InvestigationType:
 *       type: string
 *       enum:
 *         - Blood Test
 *         - X-Ray
 *         - MRI
 *         - CT-Scan
 *         - ECG
 *         - Ultrasound
 *       description: Enum representing the investigation types for case generation.
 */
export enum InvestigationType {
	BLOOD_TEST = 'Blood Test',
	IMAGING = 'Imaging',
	DEFAULT = 'Default'
}
