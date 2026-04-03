export interface Ingredient {
	ingr_code: string;
	ingr_name: string;
}

export interface ProductIngredientData {
	product_type: string;
	product_id: string;
	product_code: string;
	BaseIngredient: Ingredient[];
	/** * Optional as it is missing in some product definitions
	 */
	OptionalIngredient?: Ingredient[];
}
