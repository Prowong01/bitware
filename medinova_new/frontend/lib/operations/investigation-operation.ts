import { InvestigationCategory, InvestigationType } from "../models/enum";
import {
	CreateInvestigationModel,
	InvestigationModel,
	UpdateInvestigationModel,
} from "../models/investigation-model";
import { createClient } from "../supabase/client";

export class InvestigationOperation {
	private supabase = createClient();

	async createInvestigation(model: CreateInvestigationModel): Promise<string> {
		const { data, error } = await this.supabase
			.from("investigations")
			.insert(model)
			.select("id")
			.single();

		if (error) {
			console.error("Error creating investigation:", error);
			throw new Error("Failed to create investigation");
		}

		return data.id;
	}

	async updateInvestigation(
		id: string,
		model: UpdateInvestigationModel
	): Promise<string> {
		const { data, error } = await this.supabase
			.from("investigations")
			.update(model)
			.eq("id", id)
			.eq("is_deleted", false)
			.select("id")
			.single();

		if (error) {
			console.error("Error updating investigation:", error);
			throw new Error("Failed to update investigation");
		}

		return data.id;
	}

	async deleteInvestigation(id: string): Promise<boolean> {
		const { error } = await this.supabase
			.from("investigations")
			.update({
				is_deleted: true,
				deleted_at: new Date().toISOString(),
			})
			.eq("id", id)
			.eq("is_deleted", false);

		if (error) {
			console.error("Error deleting investigation:", error);
			throw new Error("Failed to delete investigation");
		}

		return true;
	}

	async getInvestigationById(id: string): Promise<InvestigationModel | null> {
		const { data, error } = await this.supabase
			.from("investigations")
			.select(
				`
                id,
                name,
                type,
                category,
                duration,
                default_result,
                created_at,
                updated_at
            `
			)
			.eq("id", id)
			.eq("is_deleted", false)
			.single();

		if (error) {
			console.error("Error fetching investigation:", error);
			throw new Error("Failed to fetch investigation");
		}

		return data;
	}

	async getAllInvestigations(
		searchString: string = ""
	): Promise<InvestigationModel[]> {
		let query = this.supabase
			.from("investigations")
			.select(
				`
                id,
                name,
                type,
                category,
                duration,
                default_result,
                created_at,
                updated_at
            `
			)
			.eq("is_deleted", false);

		if (searchString) {
			query = query.ilike("name", `%${searchString}%`);
		}

		const { data, error } = await query;

		if (error) {
			console.error("Error fetching investigations:", error);
			throw new Error("Failed to fetch investigations");
		}

		return data;
	}

	async seedInvestigations(): Promise<void> {
		const investigationCount = await this.supabase
			.from("investigations")
			.select("id", { count: "exact", head: true })
			.eq("is_deleted", false);

		const investigations: CreateInvestigationModel[] = [
			{
				name: "Full Blood Count (FBC)",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Haemoglobin",
						value: "135",
						reference_range_default: "130-180",
						reference_range_female: "115 - 165",
						unit: "g/L",
					},
					{
						name: "White blood cells",
						value: "6",
						reference_range_default: "4.5-11.0",
						reference_range_female: "",
						unit: "x10^9/L",
					},
					{
						name: "Platelets",
						value: "320",
						reference_range_default: "150-450",
						reference_range_female: "",
						unit: "x10^9/L",
					},
					{
						name: "Haematocrit",
						value: "0.45",
						reference_range_default: "0.40-0.54",
						reference_range_female: "0.37-0.47",
						unit: "L/L",
					},
					{
						name: "Red blood cell count",
						value: "5",
						reference_range_default: "4.3-5.9",
						reference_range_female: "3.5-5.5",
						unit: "x10^12/L",
					},
					{
						name: "Mean cell volume",
						value: "90",
						reference_range_default: "80-100",
						reference_range_female: "",
						unit: "fL",
					},
					{
						name: "Mean cell haemoglobin",
						value: "29",
						reference_range_default: "27-32",
						reference_range_female: "",
						unit: "pg",
					},
					{
						name: "Mean cell haemoglobin concentration",
						value: "341",
						reference_range_default: "320-370",
						reference_range_female: "",
						unit: "g/L",
					},
					{
						name: "Red cell distribution width",
						value: "12.3",
						reference_range_default: "11.5-14.5",
						reference_range_female: "",
						unit: "%",
					},
					{
						name: "Mean platelet volume",
						value: "9.7",
						reference_range_default: "7.2-11.5",
						reference_range_female: "",
						unit: "fL",
					},
					{
						name: "Neutrophils",
						value: "4.1",
						reference_range_default: "1.7-7.5",
						reference_range_female: "",
						unit: "x10^9/L",
					},
					{
						name: "Lymphocytes",
						value: "2.1",
						reference_range_default: "1.0-3.2",
						reference_range_female: "",
						unit: "x10^9/L",
					},
					{
						name: "Monocytes",
						value: "0.4",
						reference_range_default: "0.1-0.8",
						reference_range_female: "",
						unit: "x10^9/L",
					},
					{
						name: "Eosinophils",
						value: "0.2",
						reference_range_default: "0.0-0.5",
						reference_range_female: "",
						unit: "x10^9/L",
					},
					{
						name: "Basophils",
						value: "0.05",
						reference_range_default: "0.0-0.1",
						reference_range_female: "",
						unit: "x10^9/L",
					},
					{
						name: "Reticulocyte count",
						value: "1.1",
						reference_range_default: "0.5-2.0",
						reference_range_female: "x10^9/L",
						unit: "%",
					},
					{
						name: "Nucleated red blood cells",
						value: "0",
						reference_range_default: "0.0-0.02",
						reference_range_female: "",
						unit: "x10^9/L",
					},
					{
						name: "Immature granulocytes",
						value: "0",
						reference_range_default: "0.0-0.03",
						reference_range_female: "",
						unit: "x10^9/L",
					},
				]),
			},
			{
				name: "Urea and Electrolytes (U&E)",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Creatine",
						value: "86",
						reference_range_default: "60-110",
						reference_range_female: "",
						unit: "µmol/L",
					},
					{
						name: "eGFR",
						value: "92",
						reference_range_default: ">60",
						reference_range_female: "",
						unit: "mL/min/1.73m²",
					},
					{
						name: "Sodium",
						value: "137",
						reference_range_default: "135-145",
						reference_range_female: "",
						unit: "mmol/L",
					},
					{
						name: "Potassium",
						value: "4.3",
						reference_range_default: "3.5-5.0",
						reference_range_female: "",
						unit: "mmol/L",
					},
					{
						name: "Chloride",
						value: "104",
						reference_range_default: "98-107",
						reference_range_female: "",
						unit: "mmol/L",
					},
					{
						name: "Urea",
						value: "5.3",
						reference_range_default: "2.5-7.8",
						reference_range_female: "",
						unit: "mmol/L",
					},
				]),
			},
			{
				name: "Liver Function Test (LFT)",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Total Bilirubin",
						value: "6",
						reference_range_default: "5-21",
						reference_range_female: "",
						unit: "µmol/L",
					},
					{
						name: "Alanine aminotransferase (ALT)",
						value: "27",
						reference_range_default: "<40",
						reference_range_female: "",
						unit: "U/L",
					},
					{
						name: "Aspartate aminotransferase (AST)",
						value: "29",
						reference_range_default: "<40",
						reference_range_female: "",
						unit: "U/L",
					},
					{
						name: "Alkaline phosphatase (ALP)",
						value: "64",
						reference_range_default: "30-130",
						reference_range_female: "",
						unit: "U/L",
					},
					{
						name: "Gamma-glutamyl transferase (GGT)",
						value: "15",
						reference_range_default: "<60",
						reference_range_female: "",
						unit: "U/L",
					},
					{
						name: "Albumin",
						value: "42",
						reference_range_default: "35-50",
						reference_range_female: "",
						unit: "g/L",
					},
				]),
			},
			{
				name: "Lipid Profile",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Total cholesterol",
						value: "3.1",
						reference_range_default: "<5.0",
						reference_range_female: "",
						unit: "mmol/L",
					},
					{
						name: "High-density lipoprotein cholesterol (HDL-C)",
						value: "1.4",
						reference_range_default: ">1.0",
						reference_range_female: "",
						unit: "mmol/L",
					},
					{
						name: "Low-density lipoprotein cholesterol (LDL-C)",
						value: "1.8",
						reference_range_default: "<3.0",
						reference_range_female: "",
						unit: "mmol/L",
					},
					{
						name: "Triglycerides",
						value: "0.9",
						reference_range_default: "<1.7",
						reference_range_female: "",
						unit: "mmol/L",
					},
					{
						name: "Non-HDL cholesterol",
						value: "1.7",
						reference_range_default: "<3.9",
						reference_range_female: "",
						unit: "mmol/L",
					},
					{
						name: "Cholesterol/HDL Ratio",
						value: "2.2",
						reference_range_default: "<4.5",
						reference_range_female: "",
						unit: "unitless",
					},
				]),
			},
			{
				name: "Calcium",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Calcium",
						value: "2.4",
						reference_range_default: "2.20-2.60",
						reference_range_female: "",
						unit: "mmol/L",
					},
					{
						name: "Corrected calcium",
						value: "2.35",
						reference_range_default: "2.20-2.60",
						reference_range_female: "",
						unit: "mmol/L",
					},
				]),
			},
			{
				name: "Thyroid Function Test (TFT)",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Thyroid stimulating hormone (TSH)",
						value: "2.6",
						reference_range_default: "0.4-4.0",
						reference_range_female: "",
						unit: "mU/L",
					},
					{
						name: "Free T4",
						value: "13",
						reference_range_default: "10-20",
						reference_range_female: "",
						unit: "pmol/L",
					},
					{
						name: "Free T3",
						value: "4.2",
						reference_range_default: "3.5-6.5",
						reference_range_female: "",
						unit: "pmol/L",
					},
				]),
			},
			{
				name: "Coagulation Screen",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Prothrombin time (PT)",
						value: "12",
						reference_range_default: "11-14",
						reference_range_female: "",
						unit: "s",
					},
					{
						name: "Activated partial thromboplastin time (APTT)",
						value: "28",
						reference_range_default: "25-35",
						reference_range_female: "",
						unit: "s",
					},
					{
						name: "Fibrinogen",
						value: "2.7",
						reference_range_default: "2.0-4.0",
						reference_range_female: "",
						unit: "g/L",
					},
					{
						name: "Thrombin time (TT)",
						value: "15",
						reference_range_default: "14-18",
						reference_range_female: "",
						unit: "s",
					},
				]),
			},
			{
				name: "Iron Studies",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Ferritin",
						value: "210",
						reference_range_default: "30-400",
						reference_range_female: "15-150",
						unit: "µg/L",
					},
					{
						name: "Transferrin saturation",
						value: "34",
						reference_range_default: "20-50",
						reference_range_female: "",
						unit: "%",
					},
					{
						name: "Iron",
						value: "19",
						reference_range_default: "10-30",
						reference_range_female: "",
						unit: "µmol/L",
					},
				]),
			},
			{
				name: "Phosphate",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Phosphate",
						value: "1.1",
						reference_range_default: "0.8-1.5",
						reference_range_female: "",
						unit: "mmol/L",
					},
				]),
			},
			{
				name: "Magnesium",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Magnesium",
						value: "0.8",
						reference_range_default: "0.7-1.0",
						reference_range_female: "",
						unit: "mmol/L",
					},
				]),
			},
			{
				name: "Total protein",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Total protein",
						value: "69",
						reference_range_default: "60-80",
						reference_range_female: "",
						unit: "g/L",
					},
				]),
			},
			{
				name: "C-reactive protein (CRP)",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "C-reactive protein (CRP)",
						value: "1",
						reference_range_default: "<5",
						reference_range_female: "",
						unit: "mg/L",
					},
				]),
			},
			{
				name: "Erythrocyte sedimentation rate (ESR)",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Erythrocyte sedimentation rate (ESR)",
						value: "1",
						reference_range_default: "<20",
						reference_range_female: "",
						unit: "mm/hr",
					},
				]),
			},
			{
				name: "Blood glucose",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Blood glucose",
						value: "4.6",
						reference_range_default: "3.5-5.9",
						reference_range_female: "",
						unit: "mmol/L",
					},
				]),
			},
			{
				name: "HbA1c",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "HbA1c",
						value: "34",
						reference_range_default: "<42",
						reference_range_female: "",
						unit: "mmol/mol",
					},
				]),
			},
			{
				name: "Lithium",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Lithium",
						value: "0.7",
						reference_range_default: "0.4-1.0",
						reference_range_female: "",
						unit: "mmol/L",
					},
				]),
			},
			{
				name: "Cortisol (9 am)",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Cortisol (9 am)",
						value: "351",
						reference_range_default: "140-690",
						reference_range_female: "",
						unit: "nmol/L",
					},
				]),
			},
			{
				name: "Prolactin",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Prolactin",
						value: "249",
						reference_range_default: "100-500",
						reference_range_female: "",
						unit: "mU/L",
					},
				]),
			},
			{
				name: "Vitamin D",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Vitamin D",
						value: "86",
						reference_range_default: "50-150",
						reference_range_female: "",
						unit: "nmol/L",
					},
				]),
			},
			{
				name: "Vitamin B12",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Vitamin B12",
						value: "432",
						reference_range_default: "133-675",
						reference_range_female: "",
						unit: "pmol/L",
					},
				]),
			},
			{
				name: "Folate",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Folate",
						value: "28",
						reference_range_default: "7-45",
						reference_range_female: "",
						unit: "µg/L",
					},
				]),
			},
			{
				name: "Parathyroid hormone",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Parathyroid hormone",
						value: "4.5",
						reference_range_default: "1.6-6.9",
						reference_range_female: "",
						unit: "pmol/L",
					},
				]),
			},
			{
				name: "D-dimer",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "D-dimer",
						value: "0",
						reference_range_default: "<0.5",
						reference_range_female: "",
						unit: "mg/L",
					},
				]),
			},
			{
				name: "Blood film",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Blood film",
						value: "Normal",
						reference_range_default: "Normal",
						reference_range_female: "",
						unit: "morphology",
					},
				]),
			},
			{
				name: "Amylase",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Amylase",
						value: "31",
						reference_range_default: "25-125",
						reference_range_female: "",
						unit: "U/L",
					},
				]),
			},
			{
				name: "Troponin",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Troponin",
						value: "0",
						reference_range_default: "0.0-0.04",
						reference_range_female: "",
						unit: "µg/L",
					},
				]),
			},
			{
				name: "Creatine kinase",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Creatine kinase",
						value: "42",
						reference_range_default: "25-200",
						reference_range_female: "",
						unit: "U/L",
					},
				]),
			},
			{
				name: "NT-proBNP",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "NT-proBNP",
						value: "43",
						reference_range_default: "<125",
						reference_range_female: "",
						unit: "pg/mL",
					},
				]),
			},
			{
				name: "Lactate",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Lactate",
						value: "0.7",
						reference_range_default: "0.5-2.2",
						reference_range_female: "",
						unit: "mmol/L",
					},
				]),
			},
			{
				name: "Lactate dehydrogenase (LDH)",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Lactate dehydrogenase (LDH)",
						value: "148",
						reference_range_default: "125-220",
						reference_range_female: "",
						unit: "U/L",
					},
				]),
			},
			{
				name: "Serum osmolality",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Serum osmolality",
						value: "281",
						reference_range_default: "275-295",
						reference_range_female: "",
						unit: "mosm/kg",
					},
				]),
			},
			{
				name: "Luteinizing Hormone (LH)",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Luteinizing Hormone (LH)",
						value: "4.7",
						reference_range_default: "1.0-10.0",
						reference_range_female: "",
						unit: "U/L",
					},
				]),
			},
			{
				name: "Follicle-Stimulating Hormone (FSH)",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Follicle-Stimulating Hormone (FSH)",
						value: "5.8",
						reference_range_default: "1.0-10.0",
						reference_range_female: "",
						unit: "U/L",
					},
				]),
			},
			{
				name: "Insulin",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Insulin",
						value: "13.6",
						reference_range_default: "2.6-24.9",
						reference_range_female: "",
						unit: "µU/mL",
					},
				]),
			},
			{
				name: "C-peptide",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "C-peptide",
						value: "1.1",
						reference_range_default: "0.3-2.0",
						reference_range_female: "",
						unit: "ng/mL",
					},
				]),
			},
			{
				name: "Blood culture",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Blood culture",
						value: "Negative",
						reference_range_default: "Negative",
						reference_range_female: "",
						unit: "growth",
					},
				]),
			},
			{
				name: "Beta HCG",
				type: InvestigationType.BLOOD_TEST,
				category: InvestigationCategory.BLOOD_TEST,
				duration: null,
				default_result: JSON.stringify([
					{
						name: "Beta HCG",
						value: "Negative",
						reference_range_default: "Negative",
						reference_range_female: "",
						unit: "",
					},
				]),
			},
			{
				name: "X-Ray - Chest",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The lungs are clear with no focal consolidation, pleural effusion, or pneumothorax; the heart size and mediastinal contours are normal, the diaphragm and costophrenic angles are sharp, and the bony thorax appears unremarkable, consistent with a normal chest radiograph.",
			},
			{
				name: "X-Ray - Abdomen",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The bowel gas pattern is normal with no evidence of dilatation, obstruction, or perforation; no abnormal calcifications or soft tissue masses are seen, and the bony structures appear unremarkable, consistent with a normal abdominal radiograph.",
			},
			{
				name: "X-Ray - Wrist (L)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The left wrist shows normal bony alignment with preserved joint spaces, no fracture, dislocation, or bony lesion identified, and surrounding soft tissues appear unremarkable.",
			},
			{
				name: "X-Ray - Wrist (R)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The right wrist shows normal bony alignment with preserved joint spaces, no fracture, dislocation, or bony lesion identified, and surrounding soft tissues appear unremarkable.",
			},
			{
				name: "X-Ray - Ankle (L)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Normal bony alignment and joint spaces; no fracture, dislocation, or degenerative change; soft tissues appear unremarkable.",
			},
			{
				name: "X-Ray - Ankle (R)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Normal bony alignment and joint spaces; no fracture, dislocation, or degenerative change; soft tissues appear unremarkable.",
			},
			{
				name: "X-Ray - Knee (L)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Normal alignment and joint space preservation; no fracture, effusion, or degenerative change; surrounding soft tissues unremarkable.",
			},
			{
				name: "X-Ray - Knee (R)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Normal alignment and joint space preservation; no fracture, effusion, or degenerative change; surrounding soft tissues unremarkable.",
			},
			{
				name: "X-Ray - Hip (L)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The hip joint is congruent with preserved joint space; no fracture, dislocation, or bony lesion identified; pelvic structures are intact.",
			},
			{
				name: "X-Ray - Hip (R)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The hip joint is congruent with preserved joint space; no fracture, dislocation, or bony lesion identified; pelvic structures are intact.",
			},
			{
				name: "X-Ray - Pelvis",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The pelvic ring is intact with normal bony alignment; the hip joints are congruent with preserved joint spaces, no fracture or lytic lesion is identified, and the soft tissues appear unremarkable, consistent with a normal pelvic radiograph.",
			},
			{
				name: "X-Ray - Shoulder (L)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Normal glenohumeral and acromioclavicular joint alignment; no fracture, dislocation, or arthropathy; soft tissues unremarkable.",
			},
			{
				name: "X-Ray - Shoulder (R)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Normal glenohumeral and acromioclavicular joint alignment; no fracture, dislocation, or arthropathy; soft tissues unremarkable.",
			},
			{
				name: "X-Ray - Cervical Spine",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Normal vertebral alignment and disc spaces; no fracture, subluxation, or bony abnormality; prevertebral soft tissues normal.",
			},
			{
				name: "X-Ray - Thoracic Spine",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Normal vertebral alignment and height; no fracture, lytic lesion, or abnormal curvature; paravertebral soft tissues unremarkable.",
			},
			{
				name: "X-Ray - Lumbar Spine",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Normal vertebral alignment and disc spaces; no fracture, spondylolisthesis, or degenerative change; sacroiliac joints intact.",
			},
			{
				name: "X-Ray - Facial Bones",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"No fracture or bony abnormality identified; paranasal sinuses are clear; orbits and soft tissues appear normal.",
			},
			{
				name: "CT - Pulmonary Angiogram (CTPA)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The pulmonary arteries are well opacified with no filling defects to suggest pulmonary embolism; the heart size and mediastinal contours are normal, the lungs are clear without focal consolidation or effusion, and there is no evidence of right heart strain or other acute thoracic abnormality.",
			},
			{
				name: "CT - Chest",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The lungs are clear with no consolidation, mass, or pleural effusion; the mediastinum and thoracic vessels are normal, and no significant osseous or soft-tissue abnormality is seen.",
			},
			{
				name: "CT - Abdomen and Pelvis (CTAP)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The abdominal and pelvic organs demonstrate normal morphology and attenuation with no calcifications, masses, or collections; no acute abnormality identified.",
			},
			{
				name: "CT - Abdomen and Pelvis with Contrast (CTAP with Contrast)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The solid organs, bowel, and vasculature opacify normally with no evidence of mass, inflammation, obstruction, or free fluid; appearances are within normal limits.",
			},
			{
				name: "CT - Kidney Ureter and Bladder (CTKUB)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The kidneys, ureters, and bladder are normal in appearance with no renal or ureteric calculi, hydronephrosis, or perinephric stranding; no acute abnormality identified.",
			},
			{
				name: "CT - Head",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"No evidence of acute intracranial haemorrhage, mass effect, or territorial infarction; ventricular size and midline structures are normal, consistent with a normal non-contrast study.",
			},
			{
				name: "CT - Head with Contrast",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The intracranial structures enhance normally with no abnormal mass, haemorrhage, infarct, or hydrocephalus; appearances are within normal limits.",
			},
			{
				name: "CT - Angiogram Aorta",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The thoracic and abdominal aorta are of normal calibre with smooth walls and no dissection, aneurysm, or significant atheroma; branch vessels are patent.",
			},
			{
				name: "CT - Angiogram Carotid",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The carotid and vertebral arteries are patent with no stenosis, occlusion, or dissection; appearances are within normal limits.",
			},
			{
				name: "CT - Angiogram Coronary",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The coronary arteries are widely patent with no significant stenosis, plaque, or anomaly; cardiac chambers and great vessels are normal in size and configuration.",
			},
			{
				name: "CT - Trauma",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"No acute intracranial, thoracic, abdominal, pelvic, or osseous injury identified; appearances are within normal limits for a trauma protocol CT.",
			},
			{
				name: "CT - Spine",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Vertebral alignment and height are maintained with normal intervertebral disc spaces and no evidence of fracture, canal compromise, or paraspinal abnormality.",
			},
			{
				name: "CT - Sinuses",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The paranasal sinuses are clear with patent drainage pathways and no mucosal thickening, fluid level, or bony abnormality; appearances are normal.",
			},
			{
				name: "Ultrasound - Abdomen",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The liver, gallbladder, pancreas, spleen, kidneys, and aorta appear normal with no focal lesions, biliary dilatation, or free fluid; findings are within normal limits.",
			},
			{
				name: "Ultrasound - Pelvis Transabdominal",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The uterus and ovaries are normal in size and appearance with no adnexal mass or free fluid; appearances are within normal limits.",
			},
			{
				name: "Ultrasound - Pelvis Transvaginal",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The endometrium and adnexae are normal in morphology with no cyst, mass, or fluid collection; appearances are unremarkable.",
			},
			{
				name: "Doppler Ultrasound - Carotid",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Normal arterial wall appearance with no atheroma or stenosis; normal antegrade flow demonstrated bilaterally.",
			},
			{
				name: "Doppler Ultrasound - Lower Limb (L)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Normal venous compressibility and flow; no evidence of deep vein thrombosis or venous reflux.",
			},
			{
				name: "Doppler Ultrasound - Lower Limb (R)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Normal venous compressibility and flow; no evidence of deep vein thrombosis or venous reflux.",
			},
			{
				name: "MRI - Brain",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result: "",
			},
			{
				name: "MRI - Spine",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"No evidence of intracranial mass, haemorrhage, infarction, or demyelination; ventricles, midline structures, and parenchymal signal are normal, consistent with a normal MRI brain.",
			},
			{
				name: "MRI scan",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Normal vertebral alignment and marrow signal; intervertebral discs of normal height and signal; no canal or foraminal stenosis; spinal cord signal normal.",
			},
			{
				name: "MRI - Knee (L)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Intact menisci and ligaments; normal articular cartilage and bone marrow signal; no effusion or soft tissue abnormality.",
			},
			{
				name: "MRI - Knee (R)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Intact menisci and ligaments; normal articular cartilage and bone marrow signal; no effusion or soft tissue abnormality.",
			},
			{
				name: "MRI - Shoulder (L)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Rotator cuff, labrum, and bony structures appear normal; no tear, effusion, or impingement; muscle bulk preserved.",
			},
			{
				name: "MRI - Shoulder (R)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Rotator cuff, labrum, and bony structures appear normal; no tear, effusion, or impingement; muscle bulk preserved.",
			},
			{
				name: "NM - Vertiation Perfusion (V/Q)",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"Ventilation and perfusion are well matched throughout both lungs with no segmental or subsegmental perfusion defects; no scintigraphic evidence of pulmonary embolism.",
			},
			{
				name: "Echocardiogram",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The cardiac chambers are normal in size and function with good global systolic performance, normal valve morphology and motion, and no pericardial effusion or structural abnormality.",
			},
			{
				name: "Mammogram",
				type: InvestigationType.IMAGING,
				category: InvestigationCategory.RADIOLOGY,
				duration: null,
				default_result:
					"The breast parenchyma is symmetrically distributed with no suspicious mass, distortion, or microcalcifications; appearances are consistent with a normal mammogram (BI-RADS 1).",
			},
			{
				name: "12-lead electrocardiogram (ECG)",
				type: InvestigationType.DEFAULT,
				category: InvestigationCategory.OTHERS,
				duration: null,
				default_result:
					"Normal sinus rhythm with normal axis, intervals, and wave morphology; no evidence of ischaemia, arrhythmia, or conduction abnormality.",
			},
			{
				name: "Urine dip",
				type: InvestigationType.DEFAULT,
				category: InvestigationCategory.OTHERS,
				duration: null,
				default_result:
					"Clear appearance; negative for protein, blood, glucose, ketones, nitrites, and leukocytes.",
			},
			{
				name: "Urine culture (MCS)",
				type: InvestigationType.DEFAULT,
				category: InvestigationCategory.OTHERS,
				duration: null,
				default_result: "No bacterial growth; microscopy normal.",
			},
			{
				name: "Stool culture",
				type: InvestigationType.DEFAULT,
				category: InvestigationCategory.OTHERS,
				duration: null,
				default_result:
					"No pathogenic organisms isolated; normal coliform flora present.",
			},
			{
				name: "Urine beta HCG",
				type: InvestigationType.DEFAULT,
				category: InvestigationCategory.OTHERS,
				duration: null,
				default_result: "Negative",
			},
			{
				name: "Covid-19 swab",
				type: InvestigationType.DEFAULT,
				category: InvestigationCategory.OTHERS,
				duration: null,
				default_result: "SARS-CoV-2 RNA not detected.",
			},
			{
				name: "Throat swab",
				type: InvestigationType.DEFAULT,
				category: InvestigationCategory.OTHERS,
				duration: null,
				default_result:
					"No significant bacterial growth; normal commensal flora present.",
			},
			{
				name: "Culture swab",
				type: InvestigationType.DEFAULT,
				category: InvestigationCategory.OTHERS,
				duration: null,
				default_result: "No pathogenic growth.",
			},
			{
				name: "MRSA skin swab",
				type: InvestigationType.DEFAULT,
				category: InvestigationCategory.OTHERS,
				duration: null,
				default_result: "MRSA not detected.",
			},
			{
				name: "Sputum culture",
				type: InvestigationType.DEFAULT,
				category: InvestigationCategory.OTHERS,
				duration: null,
				default_result:
					"No pathogenic organisms isolated; normal respiratory flora present.",
			},
		];

		if (investigationCount.count === 0) {
			const { error } = await this.supabase
				.from("investigations")
				.insert(investigations);

			if (error) {
				console.error("Error seeding investigations:", error);
				throw new Error("Failed to seed investigations");
			}
		}
	}
}
