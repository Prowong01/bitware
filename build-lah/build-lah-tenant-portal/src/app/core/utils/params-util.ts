import { HttpParams } from '@angular/common/http';

export const convertModelToHttpParams = (model: any) => {
	let params = new HttpParams();

	Object.entries(model).forEach(([key, value]) => {
		if (value == null) return;

		if (Array.isArray(value) && value.length > 0) {
			value.forEach((v) => {
				if (v instanceof Date) {
					params = params.append(key, v.toISOString());
				}
				params = params.append(key, v.toString());
			});
		} else if (value instanceof Date) {
			params = params.append(key, value.toISOString());
		} else {
			params = params.append(key, value.toString());
		}
	});
	return params;
};

export const convertModelToFormData = (model: any) => {
	const formData = new FormData();

	const appendToFormData = (key: string, value: any) => {
		if (value == null) return;

		// 1. Handle Files and Blobs
		if (value instanceof File || value instanceof Blob) {
			formData.append(key, value);
		}
		// 2. Handle Dates
		else if (value instanceof Date) {
			formData.append(key, value.toISOString());
		}
		// 3. Handle Arrays (Objects or Primitives)
		else if (Array.isArray(value)) {
			// Special handling for file arrays - append each file with the same key (for multiple file uploads)
			if (value.length > 0 && (value[0] instanceof File || value[0] instanceof Blob)) {
				value.forEach((file) => {
					formData.append(key, file);
				});
			} else {
				value.forEach((element, index) => {
					// Construct the indexed key: "rows[0]"
					const arrayKey = `${key}[${index}]`;

					if (
						typeof element === 'object' &&
						!(element instanceof File) &&
						!(element instanceof Date)
					) {
						// If it's an object inside an array, recurse to get "rows[0].property"
						Object.entries(element).forEach(([subKey, subValue]) => {
							appendToFormData(`${arrayKey}.${subKey}`, subValue);
						});
					} else {
						// If it's a primitive or file inside an array
						appendToFormData(arrayKey, element);
					}
				});
			}
		}
		// 4. Handle Nested Objects (Non-Arrays)
		else if (typeof value === 'object') {
			Object.entries(value).forEach(([subKey, subValue]) => {
				appendToFormData(`${key}.${subKey}`, subValue);
			});
		}
		// 5. Handle Primitives (string, number, boolean)
		else {
			formData.append(key, value);
		}
	};

	Object.entries(model).forEach(([key, value]) => {
		appendToFormData(key, value);
	});

	return formData;
};
