import { useState, useEffect } from 'react';

/**
 * A hook that syncs state to localStorage.
 * @param {string} key - The localStorage key.
 * @param {any} initialValue - The initial value if no data is found in storage.
 */
export function usePersistentState(key, initialValue) {
    const [state, setState] = useState(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.warn(`Error reading localStorage key "${key}":`, error);
            return initialValue;
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem(key, JSON.stringify(state));
        } catch (error) {
            console.warn(`Error writing to localStorage key "${key}":`, error);
        }
    }, [key, state]);

    return [state, setState];
}
