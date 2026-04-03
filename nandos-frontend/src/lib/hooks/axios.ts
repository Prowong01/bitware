import { CountryCode, Language } from '$lib/types/enum';
import type { Cookies } from '@sveltejs/kit';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

export const createApiClientForAPI = (countryCode: CountryCode, lang: string) => {
	const apiClient = axios.create({
		baseURL: `${process.env.STRAPI_URL_BACKEND}`,
		timeout: 5000
	});

	// Request interceptor to add auth token
	apiClient.interceptors.request.use(
		(config) => {
			const token = process.env.STRAPI_API_TOKEN;
			if (token) {
				config.headers.Authorization = `Bearer ${token}`;
			}
			config.params = {
				...config.params,
				locale: lang,
				'filters[country][$eq]': countryCode
			};
			return config;
		},
		(error) => {
			return Promise.reject(error);
		}
	);

	// Response interceptor

	apiClient.interceptors.response.use(
		(response) => {
			// Handle successful responses
			return response;
		},
		(error) => {
			// Handle errors globally (e.g., redirect on 401)
			if (error.response?.status === 401) {
				// Redirect to login or refresh token
			}
			return Promise.reject(error);
		}
	);

	return apiClient;
};

export const createApiClientForServer = (cookies: Cookies, url: URL) => {
	const countryCode = url.hostname.endsWith('.sg') ? CountryCode.SG : CountryCode.MY;
	// const countryCode = CountryCode.SG;

	const apiClient = axios.create({
		baseURL: `${process.env.STRAPI_URL_BACKEND}`,
		timeout: 5000
	});

	// Request interceptor to add auth token
	apiClient.interceptors.request.use(
		(config) => {
			const token = process.env.STRAPI_API_TOKEN;
			if (token) {
				config.headers.Authorization = `Bearer ${token}`;
			}

			const lang = cookies.get('i18n-lang') || Language.EN;

			config.params = {
				...config.params,
				locale: lang
			};

			const item = config.url?.split('/').pop();

			if (item === 'singapore-menu-urls') {
				// Do nothing, no country filter
			} else {
				config.params = {
					...config.params,
					'filters[country][$eq]': countryCode
				};
			}

			return config;
		},
		(error) => {
			return Promise.reject(error);
		}
	);

	// Response interceptor
	apiClient.interceptors.response.use(
		(response) => {
			// Handle successful responses
			return response;
		},
		(error) => {
			// Handle errors globally (e.g., redirect on 401)
			if (error.response?.status === 401) {
				// Redirect to login or refresh token
			}
			return Promise.reject(error);
		}
	);

	return apiClient;
};

export const createApiClientForClient = (cookies: Cookies, countryCode: CountryCode) => {
	const apiClient = axios.create({
		baseURL:
			countryCode === CountryCode.MY
				? process.env.STRAPI_URL_FRONTEND_MY
				: process.env.STRAPI_URL_FRONTEND_SG,
		timeout: 5000
	});

	// Request interceptor to add auth token
	apiClient.interceptors.request.use(
		(config) => {
			const token = process.env.STRAPI_API_TOKEN;
			if (token) {
				config.headers.Authorization = `Bearer ${token}`;
			}

			const lang = cookies.get('i18n-lang') || Language.EN;

			config.params = {
				...config.params,
				locale: lang
			};
			config.params = {
				...config.params,
				'filters[country][$eq]': countryCode
			};

			return config;
		},
		(error) => {
			return Promise.reject(error);
		}
	);

	// Response interceptor
	apiClient.interceptors.response.use(
		(response) => {
			// Handle successful responses
			return response;
		},
		(error) => {
			// Handle errors globally (e.g., redirect on 401)
			if (error.response?.status === 401) {
				// Redirect to login or refresh token
			}
			return Promise.reject(error);
		}
	);

	return apiClient;
};
