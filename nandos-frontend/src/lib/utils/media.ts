/**
 * Checks if a given URL points to a video file based on its file extension
 * @param url - The URL to check
 * @returns true if the URL is a video, false otherwise
 */
export function isVideoUrl(url: string): boolean {
	if (!url) return false;

	// Remove query parameters and fragments from URL
	const cleanUrl = url.split('?')[0].split('#')[0];

	// Extract file extension
	const extension = cleanUrl.split('.').pop()?.toLowerCase();

	// List of supported video extensions
	const videoExtensions = ['mp4', 'webm', 'mov', 'avi', 'ogg'];

	return extension ? videoExtensions.includes(extension) : false;
}
