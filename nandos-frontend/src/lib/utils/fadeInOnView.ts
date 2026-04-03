import type { Action } from 'svelte/action';

interface FadeInOnViewAttributes {
	onenterview?: (event: CustomEvent) => void;
}

interface FadeInOnViewParams {
	/** If true, only triggers once then stops observing. Default: true */
	once?: boolean;
	/** Threshold for intersection (0-1). Default: 0.9 */
	threshold?: number;
	/** Root element for intersection (null = viewport). For scrollable containers, pass the container */
	root?: HTMLElement | null;
}

export const fadeInOnView: Action<HTMLElement, FadeInOnViewParams, FadeInOnViewAttributes> = (
	node,
	params = {}
) => {
	const { once = true, threshold = 0.9, root = null } = params;

	let hasIntersected = false;

	let observer: IntersectionObserver;

	const setup = () => {
		observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					// Only check hasIntersected if once=true
					if (once && hasIntersected) return;

					hasIntersected = true;
					node.dispatchEvent(new CustomEvent('enterview'));

					// Only unobserve if once=true
					if (once) {
						observer.unobserve(node);
					}
				}
			},
			{
				threshold,
				root, // Important: use the scroll container as root
				rootMargin: '0px'
			}
		);

		observer.observe(node);
	};

	setup();

	return {
		update(newParams: FadeInOnViewParams = {}) {
			// Re-setup observer with new params
			observer.disconnect();
			hasIntersected = false;
			Object.assign(params, newParams);
			setup();
		},
		destroy() {
			observer.disconnect();
		}
	};
};
