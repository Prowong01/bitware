import { writable } from "svelte/store";

// Create a writable store to hold the current breakpoint
const getBreakpoint = () => {
    if (typeof window === "undefined") return "lg";
    const width = window.innerWidth;
    if (width < 640) return "sm"; // small
    if (width < 1024) return "md"; // medium
    return "lg"; // large
};

export const breakpoint = writable(getBreakpoint());

// Update the breakpoint whenever the window is resized
if (typeof window !== 'undefined') {
    window.addEventListener('resize', () => {
      breakpoint.set(getBreakpoint());
    });
}

// Add Mew Write Store
export const activeMenu = writable<string | null>(null);
export const alertMessage = writable<string | null>(null);
