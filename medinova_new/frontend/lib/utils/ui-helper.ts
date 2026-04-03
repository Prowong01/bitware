export const formatCategory = (category?: string | null) => {
    if (!category) return "Unknown";
    // replace underscores with spaces, normalize extra spaces, only capitalise the first word
    const withSpaces = category.replace(/_/g, " ").trim().replace(/\s+/g, " ");
    const lower = withSpaces.toLowerCase();
    const firstSpace = lower.indexOf(" ");
    if (firstSpace === -1) {
        return lower.charAt(0).toUpperCase() + lower.slice(1);
    }
    const first = lower.slice(0, firstSpace);
    const rest = lower.slice(firstSpace + 1);
    return first.charAt(0).toUpperCase() + first.slice(1) + " " + rest;
};

export const getCategoryColor = (category?: string | null) => {
    if (!category) return "bg-gray-50 text-gray-800 border-gray-100";

    // normalize to the enum/string values used in the codebase
    const key = category.toLowerCase();

    switch (key) {
        case "acute_and_emergency":
            return "bg-red-50 text-red-800 border-red-100";
        case "cancer":
            return "bg-pink-50 text-pink-800 border-pink-100";
        case "cardiovascular":
            return "bg-rose-50 text-rose-800 border-rose-100";
        case "child_health":
            return "bg-amber-50 text-amber-800 border-amber-100";
        case "clinical_haematology":
            return "bg-violet-50 text-violet-800 border-violet-100";
        case "clinical_imaging":
            return "bg-sky-50 text-sky-800 border-sky-100";
        case "dermatology":
            return "bg-yellow-50 text-yellow-800 border-yellow-100";
        case "ear_nose_and_throat":
            return "bg-lime-50 text-lime-800 border-lime-100";
        case "endocrine_and_metabolic":
            return "bg-emerald-50 text-emerald-800 border-emerald-100";
        case "gastrointestinal_including_liver":
            return "bg-cyan-50 text-cyan-800 border-cyan-100";
        case "general_practice_and_primary_healthcare":
            return "bg-slate-50 text-slate-800 border-slate-100";
        case "infection":
            return "bg-rose-50 text-rose-800 border-rose-100";
        case "medicine_of_older_adult":
            return "bg-stone-50 text-stone-800 border-stone-100";
        case "mental_health":
            return "bg-purple-50 text-purple-800 border-purple-100";
        case "musculoskeletal":
            return "bg-fuchsia-50 text-fuchsia-800 border-fuchsia-100";
        case "neurosciences":
            return "bg-indigo-50 text-indigo-800 border-indigo-100";
        case "obstetrics_and_gynaecology":
            return "bg-rose-50 text-rose-800 border-rose-100";
        case "ophthalmology":
            return "bg-sky-50 text-sky-800 border-sky-100";
        case "palliative_and_end_of_life_care":
            return "bg-amber-50 text-amber-800 border-amber-100";
        case "perioperative_medicine_and_anaesthesia":
            return "bg-emerald-50 text-emerald-800 border-emerald-100";
        case "renal_and_urology":
            return "bg-cyan-50 text-cyan-800 border-cyan-100";
        case "respiratory":
            return "bg-sky-50 text-sky-800 border-sky-100";
        case "sexual_health":
            return "bg-pink-50 text-pink-800 border-pink-100";
        case "thoracic_surgery":
            return "bg-rose-50 text-rose-800 border-rose-100";
        case "general_surgery":
            return "bg-orange-50 text-orange-800 border-orange-100";
        case "plastic_surgery":
            return "bg-fuchsia-50 text-fuchsia-800 border-fuchsia-100";
        case "breast_surgery":
            return "bg-pink-50 text-pink-800 border-pink-100";
        case "oral_and_maxillofacial_surgery":
            return "bg-amber-50 text-amber-800 border-amber-100";
        case "transplantation_surgery":
            return "bg-lime-50 text-lime-800 border-lime-100";
        default:
            return "bg-gray-50 text-gray-800 border-gray-100";
    }
};

export const getDifficultyLevel = (difficulty?: string) => {
    if (!difficulty) return 0;
    switch (difficulty.toLowerCase()) {
        case "beginner":
            return 1;
        case "intermediate":
            return 2;
        case "advanced":
            return 3;
        default:
            return 0;
    }
};

export const getDifficultyDotColor = (difficulty?: string) => {
    if (!difficulty) return "bg-gray-300";
    switch (difficulty.toLowerCase()) {
        case "beginner":
            return "bg-brand-green";
        case "intermediate":
            return "bg-brand-yellow";
        case "advanced":
            return "bg-brand-red";
        default:
            return "bg-gray-300";
    }
};

// Example usage:
// import { formatCategory, getCategoryColor } from "@/lib/utils/category";
// <span className={`text-xs rounded px-2 py-1 border ${getCategoryColor(item.case_category)}`}>
//   {formatCategory(item.case_category)}
// </span>