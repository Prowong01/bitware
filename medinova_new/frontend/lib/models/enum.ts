export enum UserRole {
	ADMIN = "admin",
	EDUCATOR = "educator",
	STUDENT = "student",
}

export enum CaseDifficulty {
	BEGINNER = "Beginner",
	INTERMEDIATE = "Intermediate",
	ADVANCED = "Advanced",
}

export enum CaseVisibility {
	PUBLIC = "Public",
	INSTITUTION = "Institution",
	PRIVATE = "Private",
}

export enum CaseCategory {
	ACUTE_AND_EMERGENCY = "acute_and_emergency",
	CANCER = "cancer",
	CARDIOVASCULAR = "cardiovascular",
	CHILD_HEALTH = "child_health",
	CLINICAL_HAEMATOLOGY = "clinical_haematology",
	CLINICAL_IMAGING = "clinical_imaging",
	DERMATOLOGY = "dermatology",
	EAR_NOSE_AND_THROAT = "ear_nose_and_throat",
	ENDOCRINE_AND_METABOLIC = "endocrine_and_metabolic",
	GASTROINTESTINAL_INCLUDING_LIVER = "gastrointestinal_including_liver",
	GENERAL_PRACTICE_AND_PRIMARY_HEALTHCARE = "general_practice_and_primary_healthcare",
	INFECTION = "infection",
	MEDICINE_OF_OLDER_ADULT = "medicine_of_older_adult",
	MENTAL_HEALTH = "mental_health",
	MUSCULOSKELETAL = "musculoskeletal",
	NEUROSCIENCES = "neurosciences",
	OBSTETRICS_AND_GYNAECOLOGY = "obstetrics_and_gynaecology",
	OPHTHALMOLOGY = "ophthalmology",
	PALLIATIVE_AND_END_OF_LIFE_CARE = "palliative_and_end_of_life_care",
	PERIOPERATIVE_MEDICINE_AND_ANAESTHESIA = "perioperative_medicine_and_anaesthesia",
	RENAL_AND_UROLOGY = "renal_and_urology",
	RESPIRATORY = "respiratory",
	SEXUAL_HEALTH = "sexual_health",
	THORACIC_SURGERY = "thoracic_surgery",
	GENERAL_SURGERY = "general_surgery",
	PLASTIC_SURGERY = "plastic_surgery",
	BREAST_SURGERY = "breast_surgery",
	ORAL_AND_MAXILLOFACIAL_SURGERY = "oral_and_maxillofacial_surgery",
	TRANSPLANTATION_SURGERY = "transplantation_surgery",
}

export enum ClassStatus {
	ACTIVE = "Active",
	INACTIVE = "Inactive",
}

export enum Gender {
	MALE = "Male",
	FEMALE = "Female",
	OTHER = "Other",
}

export enum InvestigationType {
	DEFAULT = "Default",
	BLOOD_TEST = "Blood Test",
	IMAGING = "Imaging",
}

export enum InvestigationCategory {
	BLOOD_TEST = "Blood Test",
	RADIOLOGY = "Radiology",
	OTHERS = "Others",
}

export enum InvestigationStatus {
	PENDING = "Pending",
	COMPLETED = "Completed",
}

export enum SessionCompletionStatus {
	IN_PROGRESS = "In Progress",
	SUBMITTED = "Submitted",
	ABANDONED = "Abandoned",
	TIMED_OUT = "Timed Out",
}

export enum CaseAssignmentStatus {
	NOT_STARTED = "Not Started",
	IN_PROGRESS = "In Progress",
	COMPLETED = "Completed",
	OVERDUE = "Overdue",
}

export enum Sender {
	STUDENT = "Student",
	PATIENT = "Patient",
}

export enum SortOrder {
	ASC = "asc",
	DESC = "desc",
}

export enum InstitutionApprovalStatus {
	PENDING = "Pending",
	APPROVED = "Approved",
	REJECTED = "Rejected",
}
