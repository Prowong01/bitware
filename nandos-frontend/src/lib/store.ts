import { writable } from 'svelte/store';
import { FabState } from './types/enum';

// Create a writable store to hold the current breakpoint
const getBreakpoint = () => {
	if (typeof window === 'undefined') return 'sm';
	const width = window.innerWidth;
	if (width < 768) return 'sm'; // small
	if (width < 1024) return 'md'; // medium
	return 'lg'; // large
};

export const breakpoint = writable(getBreakpoint());

// Update the breakpoint whenever the window is resized
if (typeof window !== 'undefined') {
	window.addEventListener('resize', () => {
		breakpoint.set(getBreakpoint());
	});
}

// Add Mew Write Store
export const fabState = writable(FabState.HIDDEN);
export const isSgFoodAggregatorOpen = writable(false);
