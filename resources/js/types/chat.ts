export type ThemeColor = 'indigo' | 'emerald' | 'rose' | 'amber' | 'violet' | 'cyan';
export type ThemeMode = 'light' | 'dark' | 'system';
export type ConversationKind = 'direct' | 'group';
export type ParticipantRole = 'owner' | 'member';

export interface UserProfile {
    id: number;
    name: string;
    username: string;
    email: string;
    avatar_url: string | null;
    bio: string | null;
    status_emoji: string | null;
    status_text: string | null;
    theme_color: ThemeColor;
    theme_mode: ThemeMode;
    created_at: string;
    updated_at: string;
}

export interface UserSummary {
    id: number;
    name: string;
    username: string;
    avatar_url: string | null;
    bio: string | null;
    status_emoji: string | null;
    status_text: string | null;
    theme_color: ThemeColor;
}

export interface ParticipantSummary extends UserSummary {
    role: ParticipantRole;
}

export interface ConversationSummary {
    id: number;
    kind: ConversationKind;
    title: string;
    subtitle: string | null;
    description: string | null;
    avatar_url: string | null;
    avatar_color: ThemeColor;
    peer: UserSummary | null;
    participants: ParticipantSummary[];
    last_message_preview: string | null;
    last_message_sender: string | null;
    updated_at: string;
    unread_count: number;
}

export interface ReplyPreview {
    id: number;
    body: string;
    sender_name: string;
}

export interface MessagePayload {
    id: number;
    conversation_id: number;
    body: string;
    created_at: string;
    sender: UserSummary;
    reply_to: ReplyPreview | null;
}

export interface SharedProps {
    name: string;
    status?: string | null;
    auth: {
        user: UserProfile | null;
    };
    [key: string]: unknown;
}

export interface AccentPalette {
    label: string;
    dot: string;
    bg: string;
    bgHover: string;
    softBg: string;
    text: string;
    ring: string;
    border: string;
    bubble: string;
    gradient: string;
}

export const ACCENT_PALETTES: Record<ThemeColor, AccentPalette> = {
    indigo: {
        label: 'Indigo',
        dot: 'bg-indigo-500',
        bg: 'bg-indigo-600',
        bgHover: 'hover:bg-indigo-500',
        softBg: 'bg-indigo-500/12 dark:bg-indigo-500/18',
        text: 'text-indigo-600 dark:text-indigo-400',
        ring: 'focus:ring-indigo-500/40',
        border: 'border-indigo-500/40',
        bubble: 'bg-indigo-600 text-white',
        gradient: 'from-indigo-500 to-blue-600',
    },
    emerald: {
        label: 'Ngọc lục bảo',
        dot: 'bg-emerald-500',
        bg: 'bg-emerald-600',
        bgHover: 'hover:bg-emerald-500',
        softBg: 'bg-emerald-500/12 dark:bg-emerald-500/18',
        text: 'text-emerald-600 dark:text-emerald-400',
        ring: 'focus:ring-emerald-500/40',
        border: 'border-emerald-500/40',
        bubble: 'bg-emerald-600 text-white',
        gradient: 'from-emerald-500 to-teal-600',
    },
    rose: {
        label: 'Hồng san hô',
        dot: 'bg-rose-500',
        bg: 'bg-rose-600',
        bgHover: 'hover:bg-rose-500',
        softBg: 'bg-rose-500/12 dark:bg-rose-500/18',
        text: 'text-rose-600 dark:text-rose-400',
        ring: 'focus:ring-rose-500/40',
        border: 'border-rose-500/40',
        bubble: 'bg-rose-600 text-white',
        gradient: 'from-rose-500 to-pink-600',
    },
    amber: {
        label: 'Hổ phách',
        dot: 'bg-amber-500',
        bg: 'bg-amber-500',
        bgHover: 'hover:bg-amber-400',
        softBg: 'bg-amber-500/12 dark:bg-amber-500/18',
        text: 'text-amber-600 dark:text-amber-400',
        ring: 'focus:ring-amber-500/40',
        border: 'border-amber-500/40',
        bubble: 'bg-amber-500 text-slate-950 font-medium',
        gradient: 'from-amber-400 to-orange-500',
    },
    violet: {
        label: 'Tím cực quang',
        dot: 'bg-violet-500',
        bg: 'bg-violet-600',
        bgHover: 'hover:bg-violet-500',
        softBg: 'bg-violet-500/12 dark:bg-violet-500/18',
        text: 'text-violet-600 dark:text-violet-400',
        ring: 'focus:ring-violet-500/40',
        border: 'border-violet-500/40',
        bubble: 'bg-violet-600 text-white',
        gradient: 'from-violet-500 to-purple-600',
    },
    cyan: {
        label: 'Xanh đại dương',
        dot: 'bg-cyan-500',
        bg: 'bg-cyan-600',
        bgHover: 'hover:bg-cyan-500',
        softBg: 'bg-cyan-500/12 dark:bg-cyan-500/18',
        text: 'text-cyan-600 dark:text-cyan-400',
        ring: 'focus:ring-cyan-500/40',
        border: 'border-cyan-500/40',
        bubble: 'bg-cyan-600 text-white',
        gradient: 'from-cyan-500 to-sky-600',
    },
};

export const PRESET_AVATARS: { id: string; emoji: string; gradient: string; label: string }[] = [
    { id: 'preset:astronaut', emoji: '🧑‍🚀', gradient: 'from-indigo-500 to-purple-600', label: 'Phi hành gia' },
    { id: 'preset:fox', emoji: '🦊', gradient: 'from-orange-500 to-rose-600', label: 'Cáo lửa' },
    { id: 'preset:cat', emoji: '🐱', gradient: 'from-amber-400 to-pink-500', label: 'Mèo mây' },
    { id: 'preset:robot', emoji: '🤖', gradient: 'from-cyan-500 to-blue-600', label: 'Robot AI' },
    { id: 'preset:panda', emoji: '🐼', gradient: 'from-emerald-500 to-teal-600', label: 'Gấu trúc' },
    { id: 'preset:unicorn', emoji: '🦄', gradient: 'from-fuchsia-500 to-violet-600', label: 'Kỳ lân' },
    { id: 'preset:dragon', emoji: '🐲', gradient: 'from-teal-500 to-emerald-700', label: 'Rồng xanh' },
    { id: 'preset:owl', emoji: '🦉', gradient: 'from-slate-600 to-indigo-700', label: 'Cú đêm' },
];

export const STATUS_EMOJIS = ['👋', '🚀', '💻', '☕', '🎧', '🔥', '🎯', '🌙', '🏖️', '🤫'];
