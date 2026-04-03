/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Action } from 'svelte/action';
import { alertMessage } from './store';

export const fadeInOnView: Action<HTMLElement> = (node) => {
    let hasIntersected = false;

    const observer = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting && !hasIntersected) {
                hasIntersected = true;
                node.dispatchEvent(new CustomEvent('enterview'));
                observer.unobserve(node);
            }
        },
        { threshold: 0.1 }
    );

    observer.observe(node);

    return {
        destroy() {
            observer.unobserve(node);
        },
    };
}

export const onEnhance = () => {
	return async (event: any) => {
        if (event?.result?.data?.error) {
            alertMessage.set(event?.result?.data?.error);
            return;
        }

        window.location.reload();
    }
}