import { writable } from "svelte/store";

// Create a writable store to hold the current breakpoint
// sm = mobile (< 768px), md = tablet (768px - 1024px), lg = desktop (>= 1024px)
const getBreakpoint = () => {
    if (typeof window === "undefined") return "lg";
    const width = window.innerWidth;
    if (width < 768) return "sm"; // mobile
    if (width < 1024) return "md"; // tablet
    return "lg"; // desktop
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
export const isSidebarOpen = writable<boolean>(true);
export const alertMessage = writable<string | null>(null);