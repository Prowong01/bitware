import {
	ExternalProductGroup,
	NandosProduct,
	PriceGroup,
	ProductGroup,
	SubProductGroup,
} from "../models/product-model";
import { NandosPromotion } from "../models/promotion-model";
import { ProductIngredientData } from "../models/topping-model";

const axios = require("axios");

module.exports = ({ strapi }) => ({
	async syncData() {
		const startTime = Date.now();
		strapi.log.info("Starting data synchronization with external API");

		try {
			const apiCalls = [
				axios.get(
					"http://211.24.90.67:8090/eios_nando_integration/api/product/getProducts",
				),
				// axios.get(
				// 	"http://211.24.90.67:8090/eios_nando_integration/api/product/getToppings",
				// ),
				axios.get(
					"http://211.24.90.67:8090/eios_nando_integration/api/product/getPromotions",
				),
			];

			const [productResponse, promotionsResponse] = await Promise.all(apiCalls);

			const existingProducts = await strapi
				.documents("api::menu-item.menu-item")
				.findMany({
					status: "published",
					limit: -1, // Fetch all records
				});
			const products: NandosProduct[] = productResponse.data["Product Price"];
			// const toppings: ProductIngredientData[] =
			// 	toppingsResponse.data["ToppingSetup"];
			const promotions: NandosPromotion[] =
				promotionsResponse.data["Promo Price"];

			const uniquePromotions = promotions.filter(
				(p, index, self) =>
					p.PromoImage !==
						"http://211.24.90.67:8090/EIOS_Nando_Integration/Images/" &&
					!p.PromoGroup.includes("GRAB ONLY") &&
					!p.PromoGroup.includes("GRAB") &&
					(p.PromoType === "PERi-PERi-Chicken" ||
						p.PromoType === "Burgers-Wraps" ||
						p.PromoType === "SHARING") &&
					self.findIndex((promo) => promo.PromoName === p.PromoName) === index,
			);

			// group products count by ProductGroup
			const groupedProducts = products.reduce(
				(groups, product) => {
					const group = product.ProductGroup;
					if (!groups[group]) {
						groups[group] = [];
					}
					groups[group].push(product);
					return groups;
				},
				{} as Record<ExternalProductGroup, NandosProduct[]>,
			);

			let created = 0;
			let updated = 0;
			let errors = 0;

			const directConvertGroup = [
				ExternalProductGroup.PERi_PERi_Chicken,
				ExternalProductGroup.PERi_PERi_Wings,
				ExternalProductGroup.PERi_PERi_Bowls,
				ExternalProductGroup.Burgers_Wraps,
				ExternalProductGroup.Designer_Drinks_More,
				ExternalProductGroup.Bottomless_Cool_Drinks,
				ExternalProductGroup.Add_Ons,
				ExternalProductGroup.Nandinos,
				ExternalProductGroup.Beverage,
				ExternalProductGroup.Desserts,
			];

			const SubGroupToSkip = [
				SubProductGroup.Add_On_Upper,
				SubProductGroup.Bottomless_Coffee_Tea_Choco,
				SubProductGroup.Bottomless_Cool_Drinks,
				SubProductGroup.Designer_Drinks_For_2,
				SubProductGroup.Designer_Drinks_More,
				SubProductGroup.Members_Birthday_Carafe_Drink,
				SubProductGroup.Members_Chicken_Meal_Rewards,
				SubProductGroup.Peri_BBQ,
				SubProductGroup.PERi_PERi_Wings,
			];

			const externalToInternalGroupMap = {
				[ExternalProductGroup.PERi_PERi_Chicken]: ProductGroup.PeriPeri_Chicken,
				[ExternalProductGroup.PERi_PERi_Wings]: ProductGroup.PeriPeri_Wings,
				[ExternalProductGroup.PERi_PERi_Bowls]: ProductGroup.PeriPeri_Bowls,
				[ExternalProductGroup.Burgers_Wraps]: ProductGroup.Burgers_and_Wraps,
				[ExternalProductGroup.Designer_Drinks_More]:
					ProductGroup.Designer_Drinks,
				[ExternalProductGroup.Bottomless_Cool_Drinks]:
					ProductGroup.Bottomless_Drinks,
				[ExternalProductGroup.Add_Ons]: ProductGroup.Add_ons,
				[ExternalProductGroup.Nandinos]: ProductGroup.Snacks,
				[ExternalProductGroup.Beverage]: ProductGroup.More_Drinks,
				[ExternalProductGroup.Desserts]: ProductGroup.Desserts,
				[SubProductGroup.Seasonal_Sides]: ProductGroup.Seasonal_Sides,
				[SubProductGroup.Snacks]: ProductGroup.Snacks,
				[SubProductGroup.Sides]: ProductGroup.Sides,
			};

			const getPriceGroup = (product: NandosProduct): PriceGroup[] => {
				return product.Size?.map((s) => {
					const price = s.Price.find(
						(p) =>
							(p.ValidFor.includes("DINEIN") || p.ValidFor.includes("EATIN")) &&
							p.ProductTierNo.toString() === "1" &&
							p.ExcludeFromAlaCarte !== "Y",
					);
					if (!price) {
						return null; // No valid price found
					}

					return {
						Description: s.SizeCode,
						Price: price.ProductPrice,
					};
				}).filter((p) => p !== null) as PriceGroup[];
			};

			const getPromotionPrice = (product: NandosProduct): PriceGroup[] => {
				if (
					product.ProductGroup !== ExternalProductGroup.Burgers_Wraps &&
					product.ProductGroup !== ExternalProductGroup.PERi_PERi_Chicken
				) {
					return [];
				}

				let referencePromos: NandosPromotion[] = [];

				if (product.ProductGroup === ExternalProductGroup.Burgers_Wraps) {
					referencePromos = uniquePromotions.filter(
						(promo) => promo.PromoType === "Burgers-Wraps",
					);
				} else if (
					product.ProductGroup === ExternalProductGroup.PERi_PERi_Chicken
				) {
					referencePromos = uniquePromotions.filter(
						(promo) => promo.PromoType === "PERi-PERi-Chicken",
					);
				}

				const promotions = referencePromos.filter((promo) =>
					promo.PromoName.toLowerCase().includes(
						product.ProductName.toLowerCase(),
					),
				);
				if (promotions.length === 0) {
					return [];
				}

				const promoPrices = promotions.map((promo) => {
					const price = promo.Prices.find(
						(p) => p.Tier.toString() === "1" && p.ValidFor.includes("DINEIN"),
					);

					if (!price) {
						return null; // No valid price found			return null; // No valid price found
					}

					return {
						Description: promo.PromoName.replace(product.ProductName + " ", ""),
						Price: parseFloat(price.Price),
					};
				});

				return promoPrices.filter((p) => p !== null);
			};

			const createItem = async (
				product: NandosProduct,
				group: any,
				priceGroup?: PriceGroup[],
			) => {
				if (!priceGroup || priceGroup.length === 0) {
					return; // Skip creating items without valid price group
				}

				await strapi.documents("api::menu-item.menu-item").create({
					data: {
						productCode: product.ProductCode,
						productName: product.ProductName,
						productDescription: product.PRODUCT_DESC,
						imageUrl: product.Product_Img,
						productGroup: externalToInternalGroupMap[group],
						priceGroup: priceGroup
							? JSON.stringify(priceGroup.filter((p) => p !== null))
							: null,
						country: "MY",
						// Add other fields as necessary
					},
					status: "published",
				});
				created++;
			};

			const updateItem = async (
				existing: any,
				product: NandosProduct,
				group: any,
				priceGroup?: PriceGroup[],
			) => {
				await strapi.documents("api::menu-item.menu-item").update({
					documentId: existing.documentId,
					data: {
						productName: product.ProductName,
						productDescription: product.PRODUCT_DESC,
						imageUrl: product.Product_Img,
						productGroup: externalToInternalGroupMap[group],
						priceGroup: priceGroup
							? JSON.stringify(priceGroup.filter((p) => p !== null))
							: null,
						country: "MY",
						// Add other fields as necessary
					},
					status: "published",
				});
				updated++;
			};

			const processedProductCodes = new Set<string>();

			for (const group of Object.keys(groupedProducts)) {
				if (directConvertGroup.includes(group as ExternalProductGroup)) {
					for (const product of groupedProducts[group]) {
						try {
							if (
								product.Product_Img ===
								"http://211.24.90.67:8090/EIOS_Nando_Integration/Images/"
							)
								continue; // Skip products with empty image URL

							const price: PriceGroup[] = getPriceGroup(product);

							const promotionsPrice: PriceGroup[] = getPromotionPrice(product);

							const existing = existingProducts.find(
								(item) => item.productCode === product.ProductCode,
							);

							if (existing) {
								await updateItem(existing, product, group, [
									...price,
									...promotionsPrice,
								]);
								strapi.log.info(
									`Updated product: ${product.ProductCode} - ${product.ProductName}`,
								);
							} else {
								// Create new record
								await createItem(product, group, [
									...price,
									...promotionsPrice,
								]);
								strapi.log.info(
									`Created product: ${product.ProductCode} - ${product.ProductName}`,
								);
							}

							processedProductCodes.add(product.ProductCode);
						} catch (itemError) {
							strapi.log.error(
								`Error processing item ${product.ProductCode}:`,
								itemError,
							);
							errors++;
						}
					}
				} else if (group === ExternalProductGroup.Sides) {
					for (const product of groupedProducts[group]) {
						try {
							if (
								product.Product_Img ===
								"http://211.24.90.67:8090/EIOS_Nando_Integration/Images/"
							)
								continue; // Skip products with empty image URL

							const price: PriceGroup[] = getPriceGroup(product);

							if (SubGroupToSkip.includes(product.ProductSub)) {
								continue; // Skip unwanted SubGroups
							}

							const existing = existingProducts.find(
								(ep) => ep.productCode === product.ProductCode,
							);

							if (existing) {
								await updateItem(existing, product, product.ProductSub, price);
								strapi.log.info(
									`Updated product: ${product.ProductCode} - ${product.ProductName}`,
								);
							} else {
								// Create new record
								await createItem(product, product.ProductSub, price);
								strapi.log.info(
									`Created product: ${product.ProductCode} - ${product.ProductName}`,
								);
							}

							processedProductCodes.add(product.ProductCode);
						} catch (itemError) {
							strapi.log.error(
								`Error processing item ${product.ProductCode}:`,
								itemError,
							);
							errors++;
						}
					}
				}
			}

			for (const sharing of uniquePromotions.filter(
				(p) => p.PromoType === "SHARING",
			)) {
				try {
					const existing = existingProducts.find(
						(ep) => ep.productCode === sharing.PromoCode,
					);

					if (existing) {
						await strapi.documents("api::menu-item.menu-item").update({
							documentId: existing.documentId,
							data: {
								productName: sharing.PromoName,
								productDescription: sharing.PromoName2,
								imageUrl: sharing.PromoImage,
								productGroup: ProductGroup.PeriPeri_Chicken,
								priceGroup: JSON.stringify(
									sharing.Prices.map((p) => {
										if (
											sharing.Prices.length > 1 &&
											!p.ValidFor.includes("DINEIN")
										) {
											return null;
										}
										return {
											Description: `Tier ${p.Tier}`,
											Price: parseFloat(p.Price),
										};
									}).filter((p) => p !== null),
								),
								isSharing: true,
								country: "MY",
							},
						});

						updated++;

						strapi.log.info(
							`Updated sharing promo: ${sharing.PromoCode} - ${sharing.PromoName}`,
						);
					} else {
						await strapi.documents("api::menu-item.menu-item").create({
							data: {
								productCode: sharing.PromoCode,
								productName: sharing.PromoName,
								productDescription: sharing.PromoName2,
								imageUrl: sharing.PromoImage,
								productGroup: ProductGroup.PeriPeri_Chicken,
								priceGroup: JSON.stringify(
									sharing.Prices.map((p) => {
										if (
											sharing.Prices.length > 1 &&
											!p.ValidFor.includes("DINEIN")
										) {
											return null;
										}

										return {
											Description: `Tier ${p.Tier}`,
											Price: parseFloat(p.Price),
										};
									}).filter((p) => p !== null),
								),
								isSharing: true,
								country: "MY",
							},
							status: "published",
						});

						created++;

						strapi.log.info(
							`Created sharing promo: ${sharing.PromoCode} - ${sharing.PromoName}`,
						);
					}

					processedProductCodes.add(sharing.PromoCode);
				} catch (itemError) {
					strapi.log.error(
						`Error processing sharing promo ${sharing.PromoCode}:`,
						itemError,
					);
					errors++;
				}
			}

			// Delete obsolete products
			for (const existing of existingProducts) {
				if (
					!processedProductCodes.has(existing.productCode) ||
					existing.priceGroup.length === 0
				) {
					await strapi.documents("api::menu-item.menu-item").delete({
						documentId: existing.documentId,
					});
					strapi.log.info(`Deleted obsolete product: ${existing.productCode}`);
				}
			}

			const endTime = Date.now();
			const duration = ((endTime - startTime) / 1000).toFixed(2);

			strapi.log.info(`Data synchronization completed in ${duration} seconds`);
			strapi.log.info(
				`✅ External API sync completed: ${created} created, ${updated} updated, ${errors} errors.`,
			);
		} catch (error) {
			strapi.log.error("❌ External API sync failed:", error.message);
			throw error;
		}
	},
});
