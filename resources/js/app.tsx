import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';
import { configureEcho, echo } from '@laravel/echo-react';

const reverbKey = import.meta.env.VITE_REVERB_APP_KEY as string | undefined;

if (typeof window !== 'undefined' && reverbKey) {
    const scheme = (import.meta.env.VITE_REVERB_SCHEME as string | undefined) ?? 'http';
    const port = Number(import.meta.env.VITE_REVERB_PORT ?? 8080);

    configureEcho({
        broadcaster: 'reverb',
        key: reverbKey,
        wsHost: (import.meta.env.VITE_REVERB_HOST as string | undefined) ?? 'localhost',
        wsPort: port,
        wssPort: port,
        forceTLS: scheme === 'https',
        enabledTransports: ['ws', 'wss'],
        namespace: false,
    });

    router.on('before', (event) => {
        try {
            const sid = echo().socketId();
            if (sid) {
                event.detail.visit.headers = {
                    ...event.detail.visit.headers,
                    'X-Socket-ID': sid,
                };
            }
        } catch {
            // Ignore when WebSocket is not connected yet
        }
    });
}

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#6366f1',
    },
});

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}
