import { useEffect } from 'react';
import type { ThemeMode } from '../types/chat';

export function useThemeSync(mode: ThemeMode = 'dark') {
    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        const root = document.documentElement;
        const media = window.matchMedia('(prefers-color-scheme: dark)');

        const apply = () => {
            const shouldBeDark = mode === 'dark' || (mode === 'system' && media.matches);
            root.classList.toggle('dark', shouldBeDark);
        };

        apply();
        media.addEventListener('change', apply);
        return () => media.removeEventListener('change', apply);
    }, [mode]);
}
