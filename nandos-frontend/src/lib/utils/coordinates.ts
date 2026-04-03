/**
 * Map default utilities for country-based positioning.
 */

/**
 * Get default map center based on country
 */
export function getDefaultMapCenter(countryCode: 'MY' | 'SG'): { latitude: number; longitude: number } {
	if (countryCode === 'SG') {
		return { latitude: 1.3521, longitude: 103.8198 }; // Singapore
	}
	return { latitude: 4.2105, longitude: 101.9758 }; // Malaysia
}

/**
 * Get default zoom level based on country
 */
export function getDefaultZoom(countryCode: 'MY' | 'SG'): number {
	if (countryCode === 'SG') {
		return 11; // Singapore is smaller, zoom in more
	}
	return 7; // Malaysia needs wider view
}
