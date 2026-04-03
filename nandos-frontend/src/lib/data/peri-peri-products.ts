// PERi-PERi Product Data

// Hero background images - Desktop
import LemonHerbHeroBg from '$lib/assets/images/peri-peri/product-bg/PERi-PERi Sauces/Lemon and Herb.webp';
import HoneySoyHeroBg from '$lib/assets/images/peri-peri/product-bg/PERi-PERi Sauces/Honey and Soy.webp';
import MediumHeroBg from '$lib/assets/images/peri-peri/product-bg/PERi-PERi Sauces/Medium.webp';
import GarlicHeroBg from '$lib/assets/images/peri-peri/product-bg/PERi-PERi Sauces/Garlic.webp';
import HotHeroBg from '$lib/assets/images/peri-peri/product-bg/PERi-PERi Sauces/Hot.webp';
import ExtraHotHeroBg from '$lib/assets/images/peri-peri/product-bg/PERi-PERi Sauces/Extra Hot.webp';
import ExtraExtraHotHeroBg from '$lib/assets/images/peri-peri/product-bg/PERi-PERi Sauces/Extra Extra Hot.webp';

// Hero background images - Mobile
import LemonHerbHeroBgMobile from '$lib/assets/images/peri-peri/product-bg/PERi-PERi Sauces/Lemon and Herb (M).webp';
import HoneySoyHeroBgMobile from '$lib/assets/images/peri-peri/product-bg/PERi-PERi Sauces/Honey and Soy (M).webp';
import MediumHeroBgMobile from '$lib/assets/images/peri-peri/product-bg/PERi-PERi Sauces/Medium (M).webp';
import GarlicHeroBgMobile from '$lib/assets/images/peri-peri/product-bg/PERi-PERi Sauces/Garlic (M).webp';
import HotHeroBgMobile from '$lib/assets/images/peri-peri/product-bg/PERi-PERi Sauces/Hot (M).webp';
import ExtraHotHeroBgMobile from '$lib/assets/images/peri-peri/product-bg/PERi-PERi Sauces/Extra Hot (M).webp';
import ExtraExtraHotHeroBgMobile from '$lib/assets/images/peri-peri/product-bg/PERi-PERi Sauces/Extra Extra Hot (M).webp';

// PERinaise hero backgrounds
import GarlicNaiseHeroBg from '$lib/assets/images/peri-peri/product-bg/PERinaise/Garlic.webp';
import HotNaiseHeroBg from '$lib/assets/images/peri-peri/product-bg/PERinaise/Hot.webp';
import GarlicNaiseHeroBgMobile from '$lib/assets/images/peri-peri/product-bg/PERinaise/Garlic (M).webp';
import HotNaiseHeroBgMobile from '$lib/assets/images/peri-peri/product-bg/PERinaise/Hot (M).webp';

// Bag & Bake hero backgrounds
import LemonBagBakeHeroBg from '$lib/assets/images/peri-peri/product-bg/Bag & Bake/Lemon and Herb.webp';
import GarlicBagBakeHeroBg from '$lib/assets/images/peri-peri/product-bg/Bag & Bake/Garlic.webp';
import HotBagBakeHeroBg from '$lib/assets/images/peri-peri/product-bg/Bag & Bake/Hot.webp';
import LemonBagBakeHeroBgMobile from '$lib/assets/images/peri-peri/product-bg/Bag & Bake/Lemon and Herb (M).webp';
import GarlicBagBakeHeroBgMobile from '$lib/assets/images/peri-peri/product-bg/Bag & Bake/Garlic (M).webp';
import HotBagBakeHeroBgMobile from '$lib/assets/images/peri-peri/product-bg/Bag & Bake/Hot (M).webp';

// Product images
import LemonSauce from '$lib/assets/images/peri-peri/sauces/lemon.png';
import HoneySauce from '$lib/assets/images/peri-peri/sauces/honey.png';
import MediumSauce from '$lib/assets/images/peri-peri/sauces/medium.png';
import GarlicSauce from '$lib/assets/images/peri-peri/sauces/garlic.png';
import HotSauce from '$lib/assets/images/peri-peri/sauces/hot.png';
import ExtraHotSauce from '$lib/assets/images/peri-peri/sauces/extra-hot.png';
import ExtraExtraHotSauce from '$lib/assets/images/peri-peri/sauces/extra-extra-hot.png';
import GarlicNaise from '$lib/assets/images/peri-peri/naise/garlic.png';
import HotNaise from '$lib/assets/images/peri-peri/naise/hot.png';
import LemonBagBake from '$lib/assets/images/peri-peri/bag&bake/lemon.png';
import GarlicBagBake from '$lib/assets/images/peri-peri/bag&bake/garlic.png';
import HotBagBake from '$lib/assets/images/peri-peri/bag&bake/hot.png';

export type ProductCategory = 'sauces' | 'perinaise' | 'bagbake';
export type SpiceLevel = 1 | 2 | 3 | 4 | 5;

export interface NutritionalInfo {
	energyPerServing: string;
	energyPer100g: string;
	fatTotalPerServing: string;
	fatTotalPer100g: string;
	carbohydratePerServing: string;
	carbohydratePer100g: string;
	fatSaturatedPerServing: string;
	fatSaturatedPer100g: string;
	sugarPerServing: string;
	sugarPer100g: string;
	proteinPerServing: string;
	proteinPer100g: string;
	sodiumPerServing: string;
	sodiumPer100g: string;
}

export interface PeriPeriProduct {
	id: string;
	slug: string;
	category: ProductCategory;
	nameKey: string;
	shortNameKey: string;
	descriptionKey: string;
	usageKey: string;
	spiceDescriptionKey: string;
	spiceLevel: SpiceLevel;
	heroImageDesktop: string;
	heroImageMobile: string;
	productImage: string;
	shopeeLink: string;
	lazadaLink: string;
	// Additional product info
	badges: string[];
	nutritionalInfo: NutritionalInfo;
	ingredients: string;
	packageFormat: string;
	servingsPerBottle: number;
	servingSize: string;
	storageInfo: string;
}

export const periPeriProducts: PeriPeriProduct[] = [
	// PERi-PERi Sauces
	{
		id: 'lemon',
		slug: 'lemon-herb',
		category: 'sauces',
		nameKey: 'peri_peri_product_lemon_sauce',
		shortNameKey: 'peri_peri_product_lemon_short',
		descriptionKey: 'peri_peri_product_lemon_sauce_desc',
		usageKey: 'peri_peri_product_lemon_sauce_usage',
		spiceDescriptionKey: 'peri_peri_product_lemon_spice_desc',
		spiceLevel: 1,
		heroImageDesktop: LemonHerbHeroBg,
		heroImageMobile: LemonHerbHeroBgMobile,
		productImage: LemonSauce,
		shopeeLink: 'https://my.shp.ee/36Ybf5n',
		lazadaLink: 'https://s.lazada.com.my/s.GInmC',
		badges: [
			'gluten_free',
			'kosher',
			'no_msg',
			'vegetarian',
			'no_preservatives',
			'no_colours',
			'no_flavours',
			'halal'
		],
		nutritionalInfo: {
			energyPerServing: '38 kJ',
			energyPer100g: '189 kJ',
			fatTotalPerServing: '0.8 g',
			fatTotalPer100g: '3.9 g',
			carbohydratePerServing: '0.3 g',
			carbohydratePer100g: '1.3 g',
			fatSaturatedPerServing: '0.1 g',
			fatSaturatedPer100g: '0.5 g',
			sugarPerServing: '0.2 g',
			sugarPer100g: '1.1 g',
			proteinPerServing: '0.1 g',
			proteinPer100g: '0.6 g',
			sodiumPerServing: '103 mg',
			sodiumPer100g: '515 mg'
		},
		ingredients:
			"Water, Vinegar, Onion Puree (6%), Lemon Puree (4%), Sunflower Seed Oil, Garlic Puree (2%), Salt, Spices and Herb (Chilli, Paprika, Parsley, African Bird's Eye Chilli), Stabilisers (Xanthan Gum, Propylene Glycol Alginate), Dextrose, Antioxidant (Ascorbic Acid), Rosemary Extract, Colour (Paprika Oleoresin).",
		packageFormat: 'Glass bottle with metal screw cap and tamper proof seal.',
		servingsPerBottle: 12,
		servingSize: '20g',
		storageInfo:
			'Shake well before use, the bottle too. Once opened, refrigerate and use within 3 months.'
	},
	{
		id: 'honey',
		slug: 'honey-soy',
		category: 'sauces',
		nameKey: 'peri_peri_product_honey_sauce',
		shortNameKey: 'peri_peri_product_honey_short',
		descriptionKey: 'peri_peri_product_honey_sauce_desc',
		usageKey: 'peri_peri_product_honey_sauce_usage',
		spiceDescriptionKey: 'peri_peri_product_honey_spice_desc',
		spiceLevel: 1,
		heroImageDesktop: HoneySoyHeroBg,
		heroImageMobile: HoneySoyHeroBgMobile,
		productImage: HoneySauce,
		shopeeLink: 'https://my.shp.ee/7A7o339',
		lazadaLink: 'https://s.lazada.com.my/s.GInLh',
		badges: [
			'gluten_free',
			'kosher',
			'no_msg',
			'vegetarian',
			'no_preservatives',
			'no_colours',
			'no_flavours',
			'halal'
		],
		nutritionalInfo: {
			energyPerServing: '82 kJ',
			energyPer100g: '411 kJ',
			fatTotalPerServing: '0.9 g',
			fatTotalPer100g: '4.5 g',
			carbohydratePerServing: '2.5 g',
			carbohydratePer100g: '12.5 g',
			fatSaturatedPerServing: '0.1 g',
			fatSaturatedPer100g: '0.6 g',
			sugarPerServing: '2.5 g',
			sugarPer100g: '12.5 g',
			proteinPerServing: '0.3 g',
			proteinPer100g: '1.3 g',
			sodiumPerServing: '406 mg',
			sodiumPer100g: '2030 mg'
		},
		ingredients:
			"Water, Vinegar, Sugar, Honey (5%), Salt, Onion Puree, Soy Sauce (4%), Sunflower Seed Oil, Garlic Puree (3%), Spices (Paprika, Ginger, Cayenne Pepper, African Bird's Eye Chilli), Serrano Chilli, Hydrolysed Vegetable Protein (Soy), Stabilisers (Xanthan Gum, Propylene Glycol Alginate), Natural Colour (Caramel1), Lemon Puree (0.3%), Antioxidant (Ascorbic Acid), Rosemary Extract.",
		packageFormat: 'Glass bottle with metal screw cap and tamper proof seal.',
		servingsPerBottle: 12,
		servingSize: '20g',
		storageInfo:
			'Shake well before use, the bottle too. Once opened, refrigerate and use within 3 months.'
	},
	{
		id: 'medium',
		slug: 'medium',
		category: 'sauces',
		nameKey: 'peri_peri_product_medium_sauce',
		shortNameKey: 'peri_peri_product_medium_short',
		descriptionKey: 'peri_peri_product_medium_sauce_desc',
		usageKey: 'peri_peri_product_medium_sauce_usage',
		spiceDescriptionKey: 'peri_peri_product_medium_spice_desc',
		spiceLevel: 2,
		heroImageDesktop: MediumHeroBg,
		heroImageMobile: MediumHeroBgMobile,
		productImage: MediumSauce,
		shopeeLink: 'https://my.shp.ee/g9J2KT9',
		lazadaLink: 'https://s.lazada.com.my/s.GInNw',
		badges: [
			'gluten_free',
			'kosher',
			'no_msg',
			'vegetarian',
			'no_preservatives',
			'no_colours',
			'no_flavours',
			'halal'
		],
		nutritionalInfo: {
			energyPerServing: '47 kJ',
			energyPer100g: '233 kJ',
			fatTotalPerServing: '1 g',
			fatTotalPer100g: '4.9 g',
			carbohydratePerServing: '0.2 g',
			carbohydratePer100g: '1.1 g',
			fatSaturatedPerServing: '0.1 g',
			fatSaturatedPer100g: '0.6 g',
			sugarPerServing: '0.1 g',
			sugarPer100g: '0.7 g',
			proteinPerServing: '0.2 g',
			proteinPer100g: '0.8 g',
			sodiumPerServing: '430 mg',
			sodiumPer100g: '2150 mg'
		},
		ingredients:
			"Water, Vinegar, Onion Puree (11%), Salt, Lemon Puree (4%), Sunflower Seed Oil, Spices (Cayenne Pepper, Africa Bird's Eye Chilli, Paprika), Serrano Chilli, Garlic Puree, Stabilisers (Xanthan Gum, Propylene Glycol Alginate), Antioxidant (Ascorbic Acid), Rosemary Extract.",
		packageFormat: 'Glass bottle with metal screw cap and tamper proof seal.',
		servingsPerBottle: 12,
		servingSize: '20g',
		storageInfo:
			'Shake well before use, the bottle too. Once opened, refrigerate and use within 3 months.'
	},
	{
		id: 'garlic',
		slug: 'garlic',
		category: 'sauces',
		nameKey: 'peri_peri_product_garlic_sauce',
		shortNameKey: 'peri_peri_product_garlic_short',
		descriptionKey: 'peri_peri_product_garlic_sauce_desc',
		usageKey: 'peri_peri_product_garlic_sauce_usage',
		spiceDescriptionKey: 'peri_peri_product_garlic_spice_desc',
		spiceLevel: 2,
		heroImageDesktop: GarlicHeroBg,
		heroImageMobile: GarlicHeroBgMobile,
		productImage: GarlicSauce,
		shopeeLink: 'https://my.shp.ee/VmzWN6G',
		lazadaLink: 'https://s.lazada.com.my/s.GInlf',
		badges: [
			'gluten_free',
			'kosher',
			'no_msg',
			'vegetarian',
			'no_preservatives',
			'no_colours',
			'no_flavours',
			'halal'
		],
		nutritionalInfo: {
			energyPerServing: '47 kJ',
			energyPer100g: '234 kJ',
			fatTotalPerServing: '0.8 g',
			fatTotalPer100g: '4.2 g',
			carbohydratePerServing: '0.5 g',
			carbohydratePer100g: '2.6 g',
			fatSaturatedPerServing: '0.1 g',
			fatSaturatedPer100g: '0.6 g',
			sugarPerServing: '0.5 g',
			sugarPer100g: '2.4 g',
			proteinPerServing: '0.2 g',
			proteinPer100g: '1 g',
			sodiumPerServing: '376 mg',
			sodiumPer100g: '1880 mg'
		},
		ingredients:
			"Water, Vinegar, Onion Puree (11%), Salt, Lemon Puree (5%), Garlic Puree (4%), Sunflower Seed Oil, Spices (Cayenne Pepper, African Bird's Eye Chilli, Paprika), Serrano Chilli, Stabilisers (Xanthan Gum, Propylene Glycol Alginate), Antioxidant (Ascorbic Acid), Rosemary Extract.",
		packageFormat: 'Glass bottle with metal screw cap and tamper proof seal.',
		servingsPerBottle: 12,
		servingSize: '20g',
		storageInfo:
			'Shake well before use, the bottle too. Once opened, refrigerate and use within 3 months.'
	},
	{
		id: 'hot',
		slug: 'hot',
		category: 'sauces',
		nameKey: 'peri_peri_product_hot_sauce',
		shortNameKey: 'peri_peri_product_hot_short',
		descriptionKey: 'peri_peri_product_hot_sauce_desc',
		usageKey: 'peri_peri_product_hot_sauce_usage',
		spiceDescriptionKey: 'peri_peri_product_hot_spice_desc',
		spiceLevel: 3,
		heroImageDesktop: HotHeroBg,
		heroImageMobile: HotHeroBgMobile,
		productImage: HotSauce,
		shopeeLink: 'https://my.shp.ee/8MdgL5p',
		lazadaLink: 'https://s.lazada.com.my/s.GInOz',
		badges: [
			'gluten_free',
			'kosher',
			'no_msg',
			'vegetarian',
			'no_preservatives',
			'no_colours',
			'no_flavours',
			'halal'
		],
		nutritionalInfo: {
			energyPerServing: '40 kJ',
			energyPer100g: '199 kJ',
			fatTotalPerServing: '0.7 g',
			fatTotalPer100g: '3.6 g',
			carbohydratePerServing: '0.4 g',
			carbohydratePer100g: '1.8 g',
			fatSaturatedPerServing: '0.1 g',
			fatSaturatedPer100g: '0.5 g',
			sugarPerServing: '0.3 g',
			sugarPer100g: '1.6 g',
			proteinPerServing: '0.2 g',
			proteinPer100g: '0.9 g',
			sodiumPerServing: '574 mg',
			sodiumPer100g: '2870 mg'
		},
		ingredients:
			"Water, Vinegar, Lemon Puree (6%), Onion Puree (6%), Salt, Spices (Cayenne Pepper, African Bird's Eye Chilli, Paprika), Serrano Chilli, Sunflower Seed Oil, Garlic Puree, Stabilisers (Xanthan Gum, Propylene Glycol Alginate), Antioxidant (Ascorbic Acid), Rosemary Extract.",
		packageFormat: 'Glass bottle with metal screw cap and tamper proof seal.',
		servingsPerBottle: 12,
		servingSize: '20g',
		storageInfo:
			'Shake well before use, the bottle too. Once opened, refrigerate and use within 3 months.'
	},
	{
		id: 'extra-hot',
		slug: 'extra-hot',
		category: 'sauces',
		nameKey: 'peri_peri_product_extra_hot_sauce',
		shortNameKey: 'peri_peri_product_extra_hot_short',
		descriptionKey: 'peri_peri_product_extra_hot_sauce_desc',
		usageKey: 'peri_peri_product_extra_hot_sauce_usage',
		spiceDescriptionKey: 'peri_peri_product_extra_hot_spice_desc',
		spiceLevel: 4,
		heroImageDesktop: ExtraHotHeroBg,
		heroImageMobile: ExtraHotHeroBgMobile,
		productImage: ExtraHotSauce,
		shopeeLink: 'https://my.shp.ee/moTFWnc',
		lazadaLink: 'https://s.lazada.com.my/s.GInEz',
		badges: [
			'gluten_free',
			'kosher',
			'no_msg',
			'vegetarian',
			'no_preservatives',
			'no_colours',
			'no_flavours',
			'halal'
		],
		nutritionalInfo: {
			energyPerServing: '51 kJ',
			energyPer100g: '253 kJ',
			fatTotalPerServing: '0.9 g',
			fatTotalPer100g: '4.7 g',
			carbohydratePerServing: '0.4 g',
			carbohydratePer100g: '2 g',
			fatSaturatedPerServing: '0.1 g',
			fatSaturatedPer100g: '0.7 g',
			sugarPerServing: '0.4 g',
			sugarPer100g: '1.9 g',
			proteinPerServing: '0.3 g',
			proteinPer100g: '1.3 g',
			sodiumPerServing: '500 mg',
			sodiumPer100g: '2500 mg'
		},
		ingredients:
			"Water, Vinegar, Salt, Spices (African Bird's Eye Chilli, Cayenne Pepper, Paprika), Lemon Puree (5%), Serrano Chilli, Onion Puree (3%), Sunflower Seed Oil, Stabilisers (Xanthan Gum, Propylene Glycol Alginate), Garlic Puree, Antioxidant (Ascorbic Acid), Rosemary Extract.",
		packageFormat: 'Glass bottle with metal screw cap and tamper proof seal.',
		servingsPerBottle: 12,
		servingSize: '20g',
		storageInfo:
			'Shake well before use, the bottle too. Once opened, refrigerate and use within 3 months.'
	},
	{
		id: 'extra-extra-hot',
		slug: 'extra-extra-hot',
		category: 'sauces',
		nameKey: 'peri_peri_product_extra_extra_hot_sauce',
		shortNameKey: 'peri_peri_product_extra_extra_hot_short',
		descriptionKey: 'peri_peri_product_extra_extra_hot_sauce_desc',
		usageKey: 'peri_peri_product_extra_extra_hot_sauce_usage',
		spiceDescriptionKey: 'peri_peri_product_extra_extra_hot_spice_desc',
		spiceLevel: 5,
		heroImageDesktop: ExtraExtraHotHeroBg,
		heroImageMobile: ExtraExtraHotHeroBgMobile,
		productImage: ExtraExtraHotSauce,
		shopeeLink: 'https://my.shp.ee/mZsvrKm',
		lazadaLink: 'https://s.lazada.com.my/s.GInMO',
		badges: [
			'gluten_free',
			'kosher',
			'no_msg',
			'vegetarian',
			'no_preservatives',
			'no_colours',
			'no_flavours',
			'halal'
		],
		nutritionalInfo: {
			energyPerServing: '40 kJ',
			energyPer100g: '198 kJ',
			fatTotalPerServing: '0.4 g',
			fatTotalPer100g: '1.9 g',
			carbohydratePerServing: '0.8 g',
			carbohydratePer100g: '4 g',
			fatSaturatedPerServing: '0.1 g',
			fatSaturatedPer100g: '0.3 g',
			sugarPerServing: '0.5 g',
			sugarPer100g: '2.7 g',
			proteinPerServing: '0.4 g',
			proteinPer100g: '1.8 g',
			sodiumPerServing: '344 mg',
			sodiumPer100g: '1720 mg'
		},
		ingredients:
			"Water, Vinegar, Spices (African Bird's Eye Chilli, Cayenne Pepper, Paprika), Lemon Puree (5%), Salt, Onion Puree (3%), Sunflower Seed Oil, Serrano Chilli, Stabilisers (Xanthan Gum, Propylene Glycol Alginate), Garlic Puree, Thickener (Modified Maize Starch), Antioxidant (Ascorbic Acid), Rosemary Extract.",
		packageFormat: 'Glass bottle with metal screw cap and tamper proof seal.',
		servingsPerBottle: 12,
		servingSize: '20g',
		storageInfo:
			'Shake well before use, the bottle too. Once opened, refrigerate and use within 3 months.'
	},
	// PERinaise
	{
		id: 'garlic-naise',
		slug: 'garlic-perinaise',
		category: 'perinaise',
		nameKey: 'peri_peri_product_garlic_naise',
		shortNameKey: 'peri_peri_product_garlic_naise_short',
		descriptionKey: 'peri_peri_product_garlic_naise_desc',
		usageKey: 'peri_peri_product_garlic_naise_usage',
		spiceDescriptionKey: 'peri_peri_product_garlic_naise_spice_desc',
		spiceLevel: 3,
		heroImageDesktop: GarlicNaiseHeroBg,
		heroImageMobile: GarlicNaiseHeroBgMobile,
		productImage: GarlicNaise,
		shopeeLink: 'https://my.shp.ee/4LvAF7V',
		lazadaLink: 'https://s.lazada.com.my/s.uYhnJ',
		badges: ['gluten_free', 'vegetarian', 'no_colours', 'no_flavours', 'free_range_eggs'],
		nutritionalInfo: {
			energyPerServing: '192 kJ / 47 kcal',
			energyPer100g: '1283 kJ / 310 kcal',
			fatTotalPerServing: '4.2 g',
			fatTotalPer100g: '28.3 g',
			carbohydratePerServing: '1.9 g',
			carbohydratePer100g: '12.4 g',
			fatSaturatedPerServing: '0.4 g',
			fatSaturatedPer100g: '2.5 g',
			sugarPerServing: '1.4 g',
			sugarPer100g: '9.1 g',
			proteinPerServing: '0.1 g',
			proteinPer100g: '0.7 g',
			sodiumPerServing: '0.34 g',
			sodiumPer100g: '2.24 g'
		},
		ingredients:
			"Water, Rapeseed Oil (27%), Vinegar, Sugar, Cornflour, Garlic Puree (3%) (Garlic, Sea Salt, Acidity Regulator (Citric Acid)), Salt, Egg Yolk, Apple Vinegar, Spices (Red Chilli Pepper, African Bird's Eye Chilli, Paprika, White Pepper, Black Pepper), Thickeners (Guar Gum, Xanthan Gum, Propylene Glycol Alginate), Onion Puree, Preservative (Potassium Sorbate), Lemon Puree, Green Chillies, Natural Flavouring, Antioxidants (Calcium Disodium EDTA, Ascorbic Acid), Rosemary Extract.",
		packageFormat: '265g',
		servingsPerBottle: 17,
		servingSize: '15g',
		storageInfo:
			'Refrigerate below 4˚C once opened and use within 3 weeks. Colour may vary due to the nature of some ingredients.'
	},
	{
		id: 'hot-naise',
		slug: 'hot-perinaise',
		category: 'perinaise',
		nameKey: 'peri_peri_product_hot_naise',
		shortNameKey: 'peri_peri_product_hot_naise_short',
		descriptionKey: 'peri_peri_product_hot_naise_desc',
		usageKey: 'peri_peri_product_hot_naise_usage',
		spiceDescriptionKey: 'peri_peri_product_hot_naise_spice_desc',
		spiceLevel: 4,
		heroImageDesktop: HotNaiseHeroBg,
		heroImageMobile: HotNaiseHeroBgMobile,
		productImage: HotNaise,
		shopeeLink: 'https://my.shp.ee/PBkQLhJ',
		lazadaLink: 'https://s.lazada.com.my/s.uYhLr',
		badges: [
			'gluten_free',
			'kosher',
			'no_msg',
			'no_colours',
			'no_flavours',
			'halal',
			'free_range_eggs'
		],
		nutritionalInfo: {
			energyPerServing: '203 kJ / 49 kcal',
			energyPer100g: '1351 kJ / 327 kcal',
			fatTotalPerServing: '4.3 g',
			fatTotalPer100g: '29 g',
			carbohydratePerServing: '2.1 g',
			carbohydratePer100g: '14 g',
			fatSaturatedPerServing: '0.3 g',
			fatSaturatedPer100g: '2.2 g',
			sugarPerServing: '1.7 g',
			sugarPer100g: '11 g',
			proteinPerServing: '0.1 g',
			proteinPer100g: '0.5 g',
			sodiumPerServing: '0.5 g',
			sodiumPer100g: '3.2 g'
		},
		ingredients:
			"Water, Rapeseed Oil, Vinegar, Sugar, Cornflour, Egg yolk, Spices (African Bird's Eye Chilli, Cayenne Pepper, Paprika, Black Pepper, White Pepper), Salt, Apple Vinegar (Sulphite), Thickeners (Guar Gum, Xanthan Gum, Propylene Glycol Alginate), Mustard Flour, Preservatives (Potassium Sorbate), Lemon Puree, Onion Puree, Green Chillies, Garlic Puree, Antioxidant (Calcium Disodium EDTA), Rosemary Extract Powder, Colour (Paprika Extract) Acidity Regulator (Ascorbic Acid).",
		packageFormat: '265g',
		servingsPerBottle: 17,
		servingSize: '15g',
		storageInfo:
			'Refrigerate below 4˚C once opened and use within 3 weeks. Colour may vary due to the nature of some ingredients.'
	},
	// Bag & Bake
	{
		id: 'lemon-bagbake',
		slug: 'lemon-herb-bagbake',
		category: 'bagbake',
		nameKey: 'peri_peri_product_lemon_bagbake',
		shortNameKey: 'peri_peri_product_lemon_bagbake_short',
		descriptionKey: 'peri_peri_product_lemon_bagbake_desc',
		usageKey: 'peri_peri_product_lemon_bagbake_usage',
		spiceDescriptionKey: 'peri_peri_product_lemon_bagbake_spice_desc',
		spiceLevel: 3,
		heroImageDesktop: LemonBagBakeHeroBg,
		heroImageMobile: LemonBagBakeHeroBgMobile,
		productImage: LemonBagBake,
		shopeeLink: 'https://my.shp.ee/eWVprTp',
		lazadaLink: 'https://s.lazada.com.my/s.uYhAa',
		badges: ['no_preservatives', 'no_colours', 'no_flavours'],
		nutritionalInfo: {
			energyPerServing: '234 kJ / 55 kcal',
			energyPer100g: '1169 kJ / 276 kcal',
			fatTotalPerServing: '0.2 g',
			fatTotalPer100g: '1 g',
			carbohydratePerServing: '11.9 g',
			carbohydratePer100g: '59.7 g',
			fatSaturatedPerServing: '0 g',
			fatSaturatedPer100g: '0.1 g',
			sugarPerServing: '8.7 g',
			sugarPer100g: '43.4 g',
			proteinPerServing: '0.9 g',
			proteinPer100g: '4.4 g',
			sodiumPerServing: '3.5 g',
			sodiumPer100g: '17.5 g'
		},
		ingredients:
			"Sugar, Salt, Potato Starch, Modified Maize Starch, Dextrose, Acidity regulator (Citric Acid, Sodium Acetate), Yeast Extract (Barley), Herb (Parsley), Spices (African Bird's Eye Chilli), Anti-Caking Agents (Calcium Phosphate, Silicon Dioxide), Flavour (Lemon), Sunflower oil, Turmeric Extract.",
		packageFormat: 'Recyclable box containing 1 x 20 g spice sachet and 1 x parchment bag.',
		servingsPerBottle: 1,
		servingSize: '20g',
		storageInfo:
			'Store in a cool dry place. Use all contents immediately once opened. Do not use in a gas oven. Bag is flammable. Ensure grill is off at all times. Do not exceed the temperature specified. Bag expands during cooking. Do not allow the bag to touch open flames, the sides or the top of the oven. Use caution when opening the bag as the contents will be hot. Do not reuse the bag. Do not use in microwave.'
	},
	{
		id: 'garlic-bagbake',
		slug: 'garlic-bagbake',
		category: 'bagbake',
		nameKey: 'peri_peri_product_garlic_bagbake',
		shortNameKey: 'peri_peri_product_garlic_bagbake_short',
		descriptionKey: 'peri_peri_product_garlic_bagbake_desc',
		usageKey: 'peri_peri_product_garlic_bagbake_usage',
		spiceDescriptionKey: 'peri_peri_product_garlic_bagbake_spice_desc',
		spiceLevel: 1,
		heroImageDesktop: GarlicBagBakeHeroBg,
		heroImageMobile: GarlicBagBakeHeroBgMobile,
		productImage: GarlicBagBake,
		shopeeLink: 'https://my.shp.ee/QKVmwPt',
		lazadaLink: 'https://s.lazada.com.my/s.uYS0i',
		badges: ['no_preservatives', 'no_colours', 'no_flavours'],
		nutritionalInfo: {
			energyPerServing: '268 kJ / 65 kcal',
			energyPer100g: '1339 kJ / 326 kcal',
			fatTotalPerServing: '0.6 g',
			fatTotalPer100g: '2.9 g',
			carbohydratePerServing: '13 g',
			carbohydratePer100g: '65 g',
			fatSaturatedPerServing: '0.06 g',
			fatSaturatedPer100g: '0.3 g',
			sugarPerServing: '6.2 g',
			sugarPer100g: '31.1 g',
			proteinPerServing: '0.8 g',
			proteinPer100g: '3.9 g',
			sodiumPerServing: '3.3 g',
			sodiumPer100g: '16.4 g'
		},
		ingredients:
			"Sugar, Salt, Potato Starch, Modified Maize Starch, Herbs and Spices (Chilli, African Bird's Eye Chilli, Parsley, Paprika), Yeast Extract, Maltodextrin, Acidity Regulators (Citric Acid, Sodium Diacetate), Flavourings (Garlic, Lemon, Nutmeg), Sunflower Seed Oil, Anti-Caking Agent (Silicon Dioxide), Paprika Extract.",
		packageFormat: 'Recyclable box containing 1 x 20 g spice sachet and 1 x parchment bag.',
		servingsPerBottle: 1,
		servingSize: '20g',
		storageInfo:
			'Store in a cool dry place. Use all contents immediately once opened. Do not use in a gas oven. Bag is flammable. Ensure grill is off at all times. Do not exceed the temperature specified. Bag expands during cooking. Do not allow the bag to touch open flames, the sides or the top of the oven. Use caution when opening the bag as the contents will be hot. Do not reuse the bag. Do not use in microwave.'
	},
	{
		id: 'hot-bagbake',
		slug: 'hot-bagbake',
		category: 'bagbake',
		nameKey: 'peri_peri_product_hot_bagbake',
		shortNameKey: 'peri_peri_product_hot_bagbake_short',
		descriptionKey: 'peri_peri_product_hot_bagbake_desc',
		usageKey: 'peri_peri_product_hot_bagbake_usage',
		spiceDescriptionKey: 'peri_peri_product_hot_bagbake_spice_desc',
		spiceLevel: 4,
		heroImageDesktop: HotBagBakeHeroBg,
		heroImageMobile: HotBagBakeHeroBgMobile,
		productImage: HotBagBake,
		shopeeLink: 'https://my.shp.ee/fJs5z4r',
		lazadaLink: 'https://s.lazada.com.my/s.uYSZK',
		badges: ['no_preservatives', 'no_colours', 'no_flavours'],
		nutritionalInfo: {
			energyPerServing: '243 kJ / 58 kcal',
			energyPer100g: '1217 kJ / 288 kcal',
			fatTotalPerServing: '0.3 g',
			fatTotalPer100g: '1.3 g',
			carbohydratePerServing: '11.9 g',
			carbohydratePer100g: '59.7 g',
			fatSaturatedPerServing: '0 g',
			fatSaturatedPer100g: '0.2 g',
			sugarPerServing: '6.2 g',
			sugarPer100g: '31 g',
			proteinPerServing: '1 g',
			proteinPer100g: '4.8 g',
			sodiumPerServing: '3.7 g',
			sodiumPer100g: '18.4 g'
		},
		ingredients:
			"Sugar, Salt, Modified Maize Starch, Potato Starch, Spices (Paprika, African Bird's Eye Chilli), Herb (Parsley), Yeast Extract (Barley), Acidity Regulator (Citric Acid, Sodium Acetate), Sunflower Oil, Anti-Caking Agent (Silicon Dioxide), Tomato, Flavourings (Lemon, Nutmeg), Capsicum Extract, Garlic.",
		packageFormat: 'Recyclable box containing 1 x 20 g spice sachet and 1 x parchment bag.',
		servingsPerBottle: 1,
		servingSize: '20g',
		storageInfo:
			'Store in a cool dry place. Use all contents immediately once opened. Do not use in a gas oven. Bag is flammable. Ensure grill is off at all times. Do not exceed the temperature specified. Bag expands during cooking. Do not allow the bag to touch open flames, the sides or the top of the oven. Use caution when opening the bag as the contents will be hot. Do not reuse the bag. Do not use in microwave.'
	}
];

export function getProductBySlug(slug: string): PeriPeriProduct | undefined {
	return periPeriProducts.find((p) => p.slug === slug);
}

export function getProductsByCategory(category: ProductCategory): PeriPeriProduct[] {
	return periPeriProducts.filter((p) => p.category === category);
}

export function getAllProducts(): PeriPeriProduct[] {
	return periPeriProducts;
}
