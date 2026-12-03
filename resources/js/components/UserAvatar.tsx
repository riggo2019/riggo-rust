import { Users } from 'lucide-react';
import { ACCENT_PALETTES, PRESET_AVATARS, type ThemeColor } from '../types/chat';

interface UserAvatarProps {
    name: string;
    avatarUrl?: string | null;
    color?: ThemeColor;
    isGroup?: boolean;
    online?: boolean;
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarProps['size']>, string> = {
    xs: 'h-7 w-7 text-xs',
    sm: 'h-9 w-9 text-sm',
    md: 'h-11 w-11 text-base',
    lg: 'h-14 w-14 text-lg',
    xl: 'h-20 w-20 text-2xl',
};

const DOT_CLASSES: Record<NonNullable<UserAvatarProps['size']>, string> = {
    xs: 'h-2 w-2 ring-1',
    sm: 'h-2.5 w-2.5 ring-2',
    md: 'h-3 w-3 ring-2',
    lg: 'h-3.5 w-3.5 ring-2',
    xl: 'h-4 w-4 ring-2',
};

export function UserAvatar({
    name,
    avatarUrl,
    color = 'indigo',
    isGroup = false,
    online,
    size = 'md',
}: UserAvatarProps) {
    const palette = ACCENT_PALETTES[color] ?? ACCENT_PALETTES.indigo;
    const preset = avatarUrl?.startsWith('preset:')
        ? PRESET_AVATARS.find((item) => item.id === avatarUrl)
        : undefined;

    const initials = name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('') || '?';

    return (
        <div className="relative inline-flex shrink-0">
            {avatarUrl && !avatarUrl.startsWith('preset:') ? (
                <img
                    src={avatarUrl}
                    alt={name}
                    className={`${SIZE_CLASSES[size]} rounded-full object-cover ring-1 ring-black/10 dark:ring-white/10`}
                />
            ) : preset ? (
                <div
                    className={`${SIZE_CLASSES[size]} flex items-center justify-center rounded-full bg-gradient-to-br ${preset.gradient} text-white shadow-xs`}
                >
                    <span>{preset.emoji}</span>
                </div>
            ) : (
                <div
                    className={`${SIZE_CLASSES[size]} flex items-center justify-center rounded-full bg-gradient-to-br ${palette.gradient} font-semibold text-white shadow-xs`}
                >
                    {isGroup ? <Users className="h-1/2 w-1/2" /> : <span>{initials}</span>}
                </div>
            )}

            {typeof online === 'boolean' && !isGroup && (
                <span
                    className={`absolute right-0 bottom-0 rounded-full ring-white dark:ring-slate-900 ${DOT_CLASSES[size]} ${
                        online ? 'bg-emerald-500' : 'bg-slate-400 dark:bg-slate-600'
                    }`}
                />
            )}
        </div>
    );
}
