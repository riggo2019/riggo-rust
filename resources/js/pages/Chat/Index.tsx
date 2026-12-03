import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import {
    echoIsConfigured,
    useConnectionStatus,
    useEcho,
    useEchoPresence,
} from '@laravel/echo-react';
import {
    Check,
    Info,
    LogOut,
    MessageSquarePlus,
    MessageSquareText,
    Plus,
    Reply,
    Search,
    Send,
    Settings,
    Smile,
    Trash2,
    Users,
    Wifi,
    WifiOff,
    X,
} from 'lucide-react';
import { useThemeSync } from '../../components/ThemeSync';
import { UserAvatar } from '../../components/UserAvatar';
import {
    ACCENT_PALETTES,
    type ConversationSummary,
    type MessagePayload,
    type ReplyPreview,
    type SharedProps,
    type ThemeColor,
    type UserSummary,
} from '../../types/chat';

interface ChatIndexProps {
    conversations: ConversationSummary[];
    directory: UserSummary[];
    active_conversation: ConversationSummary | null;
    messages: MessagePayload[];
}

interface MessageSentEvent {
    conversation_id: number;
    message: MessagePayload;
}

interface MessageDeletedEvent {
    conversation_id: number;
    message_id: number;
}

interface ConversationUpdatedEvent {
    conversation_id: number;
    sender: UserSummary;
    preview: string;
    updated_at: string;
}

interface TypingWhisper {
    id: number;
    name: string;
    username: string;
}

const QUICK_REACTIONS = ['👍', '❤️', '😂', '🎉', '🔥', '🚀', '☕', '👏'];

function formatClockTime(iso: string): string {
    try {
        const d = new Date(iso);
        return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    } catch {
        return '';
    }
}

function formatSidebarTime(iso: string): string {
    try {
        const d = new Date(iso);
        const now = new Date();
        if (d.toDateString() === now.toDateString()) {
            return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        }
        return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
    } catch {
        return '';
    }
}

function GlobalRealtimeBridge({
    userId,
    activeConversationId,
    onOnlineChange,
    onConversationUpdated,
    onStatusChange,
}: {
    userId: number;
    activeConversationId: number | null;
    onOnlineChange: (ids: Set<number>) => void;
    onConversationUpdated: (event: ConversationUpdatedEvent) => void;
    onStatusChange: (status: string) => void;
}) {
    const status = useConnectionStatus();
    const { channel } = useEchoPresence<unknown>('chat');

    useEffect(() => {
        onStatusChange(status);
    }, [status, onStatusChange]);

    useEffect(() => {
        const presence = channel();
        if (!presence) {
            return;
        }

        const currentIds = new Set<number>();

        presence
            .here((members: UserSummary[]) => {
                currentIds.clear();
                for (const m of members) {
                    currentIds.add(Number(m.id));
                }
                onOnlineChange(new Set(currentIds));
            })
            .joining((member: UserSummary) => {
                currentIds.add(Number(member.id));
                onOnlineChange(new Set(currentIds));
            })
            .leaving((member: UserSummary) => {
                currentIds.delete(Number(member.id));
                onOnlineChange(new Set(currentIds));
            });
    }, [channel, onOnlineChange]);

    useEcho<ConversationUpdatedEvent>(
        `users.${userId}`,
        'ConversationUpdated',
        (event) => {
            onConversationUpdated(event);
            if (event.conversation_id === activeConversationId) {
                router.post(
                    `/conversations/${event.conversation_id}/read`,
                    {},
                    { preserveScroll: true, preserveState: true },
                );
            }
        },
        [activeConversationId, onConversationUpdated],
    );

    return null;
}

function ConversationRealtimeBridge({
    conversationId,
    currentUserId,
    onMessageSent,
    onMessageDeleted,
    onTyping,
    whisperRef,
}: {
    conversationId: number;
    currentUserId: number;
    onMessageSent: (message: MessagePayload) => void;
    onMessageDeleted: (messageId: number) => void;
    onTyping: (typer: TypingWhisper) => void;
    whisperRef: React.MutableRefObject<((payload: TypingWhisper) => void) | null>;
}) {
    const { channel } = useEchoPresence<MessageSentEvent>(
        `conversations.${conversationId}`,
        'MessageSent',
        (event) => {
            if (event.conversation_id === conversationId) {
                onMessageSent(event.message);
            }
        },
        [conversationId],
    );

    useEchoPresence<MessageDeletedEvent>(
        `conversations.${conversationId}`,
        'MessageDeleted',
        (event) => {
            if (event.conversation_id === conversationId) {
                onMessageDeleted(event.message_id);
            }
        },
        [conversationId],
    );

    useEffect(() => {
        const presence = channel();
        if (!presence) {
            whisperRef.current = null;
            return;
        }

        whisperRef.current = (payload: TypingWhisper) => {
            try {
                presence.whisper('typing', payload);
            } catch {
                // Ignore transient WebSocket state errors
            }
        };

        presence.listenForWhisper('typing', (data: unknown) => {
            const typer = data as TypingWhisper;
            if (typer && typeof typer.id === 'number' && typer.id !== currentUserId) {
                onTyping(typer);
            }
        });

        return () => {
            whisperRef.current = null;
        };
    }, [channel, conversationId, currentUserId, onTyping, whisperRef]);

    return null;
}

export default function ChatIndex({
    conversations: initialConversations,
    directory,
    active_conversation,
    messages: initialMessages,
}: ChatIndexProps) {
    const { auth } = usePage<SharedProps>().props;
    const currentUser = auth.user!;

    useThemeSync(currentUser.theme_mode);
    const accent = ACCENT_PALETTES[currentUser.theme_color] ?? ACCENT_PALETTES.indigo;

    const [conversations, setConversations] = useState<ConversationSummary[]>(initialConversations);
    const [messages, setMessages] = useState<MessagePayload[]>(initialMessages);
    const [onlineIds, setOnlineIds] = useState<Set<number>>(() => new Set([currentUser.id]));
    const [wsStatus, setWsStatus] = useState<string>('connecting');
    const [typingUsers, setTypingUsers] = useState<Record<number, string>>({});

    const [sidebarTab, setSidebarTab] = useState<'all' | 'direct' | 'group' | 'contacts'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [draft, setDraft] = useState('');
    const [sending, setSending] = useState(false);
    const [replyingTo, setReplyingTo] = useState<ReplyPreview | null>(null);
    const [showEmojiBar, setShowEmojiBar] = useState(false);
    const [showInfoDrawer, setShowInfoDrawer] = useState(true);
    const [showGroupModal, setShowGroupModal] = useState(false);

    const [groupName, setGroupName] = useState('');
    const [groupDescription, setGroupDescription] = useState('');
    const [groupColor, setGroupColor] = useState<ThemeColor>(currentUser.theme_color);
    const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);

    const messagesEndRef = useRef<HTMLDivElement | null>(null);
    const whisperRef = useRef<((payload: TypingWhisper) => void) | null>(null);
    const lastWhisperSentAt = useRef<number>(0);
    const typingTimers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});

    const echoReady = typeof window !== 'undefined' && echoIsConfigured();

    useEffect(() => {
        setConversations(initialConversations);
    }, [initialConversations]);

    useEffect(() => {
        setMessages(initialMessages);
        setReplyingTo(null);
        setTypingUsers({});
    }, [active_conversation?.id, initialMessages]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages.length, active_conversation?.id]);

    const handleConversationUpdated = useCallback(
        (event: ConversationUpdatedEvent) => {
            setConversations((prev) => {
                const exists = prev.some((c) => c.id === event.conversation_id);
                if (!exists) {
                    router.reload({ only: ['conversations'] });
                    return prev;
                }

                const updated = prev.map((c) => {
                    if (c.id !== event.conversation_id) {
                        return c;
                    }
                    const isActive = active_conversation?.id === c.id;
                    return {
                        ...c,
                        last_message_preview: event.preview,
                        last_message_sender: event.sender.name,
                        updated_at: event.updated_at,
                        unread_count: isActive ? 0 : c.unread_count + 1,
                    };
                });

                return [...updated].sort(
                    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
                );
            });
        },
        [active_conversation?.id],
    );

    const handleMessageSent = useCallback((incoming: MessagePayload) => {
        setMessages((prev) => {
            if (prev.some((m) => m.id === incoming.id)) {
                return prev;
            }
            return [...prev, incoming];
        });

        setTypingUsers((prev) => {
            const copy = { ...prev };
            delete copy[incoming.sender.id];
            return copy;
        });
    }, []);

    const handleMessageDeleted = useCallback((messageId: number) => {
        setMessages((prev) => prev.filter((m) => m.id !== messageId));
    }, []);

    const handleTyping = useCallback((typer: TypingWhisper) => {
        setTypingUsers((prev) => ({ ...prev, [typer.id]: typer.name }));

        if (typingTimers.current[typer.id]) {
            clearTimeout(typingTimers.current[typer.id]);
        }

        typingTimers.current[typer.id] = setTimeout(() => {
            setTypingUsers((prev) => {
                const copy = { ...prev };
                delete copy[typer.id];
                return copy;
            });
        }, 2600);
    }, []);

    const emitTypingWhisper = () => {
        const now = Date.now();
        if (now - lastWhisperSentAt.current < 900) {
            return;
        }
        lastWhisperSentAt.current = now;
        whisperRef.current?.({
            id: currentUser.id,
            name: currentUser.name,
            username: currentUser.username,
        });
    };

    const filteredConversations = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return conversations.filter((conv) => {
            if (sidebarTab === 'direct' && conv.kind !== 'direct') return false;
            if (sidebarTab === 'group' && conv.kind !== 'group') return false;
            if (!q) return true;
            return (
                conv.title.toLowerCase().includes(q) ||
                conv.peer?.username.toLowerCase().includes(q) ||
                conv.last_message_preview?.toLowerCase().includes(q)
            );
        });
    }, [conversations, sidebarTab, searchQuery]);

    const filteredDirectory = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return directory;
        return directory.filter(
            (u) => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q),
        );
    }, [directory, searchQuery]);

    const submitMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!active_conversation || !draft.trim() || sending) {
            return;
        }

        const body = draft.trim();
        const replyId = replyingTo?.id ?? null;
        setSending(true);
        setDraft('');
        setReplyingTo(null);
        setShowEmojiBar(false);

        router.post(
            `/conversations/${active_conversation.id}/messages`,
            {
                body,
                ...(replyId ? { reply_to_id: replyId } : {}),
            },
            {
                preserveScroll: true,
                onFinish: () => setSending(false),
            },
        );
    };

    const startDirectChat = (recipientId: number) => {
        router.post('/direct-conversations', { recipient_id: recipientId });
    };

    const toggleGroupMember = (userId: number) => {
        setSelectedMemberIds((prev) =>
            prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
        );
    };

    const typingNames = Object.values(typingUsers);
    const activePeerOnline = active_conversation?.peer
        ? onlineIds.has(active_conversation.peer.id)
        : false;
    const activeGroupOnlineCount = active_conversation
        ? active_conversation.participants.filter(
              (p) => p.id === currentUser.id || onlineIds.has(p.id),
          ).length
        : 0;

    return (
        <>
            <Head
                title={
                    active_conversation
                        ? `${active_conversation.title} — Riggo Chat`
                        : 'Tin nhắn — Riggo Chat'
                }
            />

            {echoReady && (
                <GlobalRealtimeBridge
                    userId={currentUser.id}
                    activeConversationId={active_conversation?.id ?? null}
                    onOnlineChange={setOnlineIds}
                    onConversationUpdated={handleConversationUpdated}
                    onStatusChange={setWsStatus}
                />
            )}

            {echoReady && active_conversation && (
                <ConversationRealtimeBridge
                    key={active_conversation.id}
                    conversationId={active_conversation.id}
                    currentUserId={currentUser.id}
                    onMessageSent={handleMessageSent}
                    onMessageDeleted={handleMessageDeleted}
                    onTyping={handleTyping}
                    whisperRef={whisperRef}
                />
            )}

            <div className="flex h-screen overflow-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                {/* LEFT SIDEBAR */}
                <aside
                    className={`${
                        active_conversation ? 'hidden md:flex' : 'flex'
                    } w-full flex-col border-r border-slate-200 bg-white md:w-88 lg:w-96 dark:border-slate-800 dark:bg-slate-900`}
                >
                    {/* Current User Personalized Header */}
                    <div className="border-b border-slate-200 p-4 dark:border-slate-800">
                        <div className="flex items-center justify-between gap-2">
                            <Link
                                href="/settings/profile"
                                className="flex min-w-0 items-center gap-3 rounded-xl p-1 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <UserAvatar
                                    name={currentUser.name}
                                    avatarUrl={currentUser.avatar_url}
                                    color={currentUser.theme_color}
                                    online={true}
                                    size="md"
                                />
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold">{currentUser.name}</p>
                                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                        {currentUser.status_emoji ? `${currentUser.status_emoji} ` : ''}
                                        {currentUser.status_text || `@${currentUser.username}`}
                                    </p>
                                </div>
                            </Link>

                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    title="Tạo nhóm trò chuyện mới"
                                    onClick={() => setShowGroupModal(true)}
                                    className={`rounded-xl p-2 text-white shadow-xs transition ${accent.bg} ${accent.bgHover}`}
                                >
                                    <Plus className="h-4 w-4" />
                                </button>
                                <Link
                                    href="/settings/profile"
                                    title="Cài đặt hồ sơ & cá nhân hóa"
                                    className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                                >
                                    <Settings className="h-4 w-4" />
                                </Link>
                                <Form action="/logout" method="post">
                                    <button
                                        type="submit"
                                        title="Đăng xuất"
                                        className="rounded-xl p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-500 dark:text-slate-400"
                                    >
                                        <LogOut className="h-4 w-4" />
                                    </button>
                                </Form>
                            </div>
                        </div>

                        {/* Search Input */}
                        <div className="relative mt-3">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Tìm hội thoại, @username hoặc thành viên..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-800/70 dark:focus:bg-slate-800"
                            />
                        </div>

                        {/* Tabs */}
                        <div className="mt-3 grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
                            {(
                                [
                                    ['all', 'Tất cả'],
                                    ['direct', '1-1'],
                                    ['group', 'Nhóm'],
                                    ['contacts', 'Danh bạ'],
                                ] as const
                            ).map(([tab, label]) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setSidebarTab(tab)}
                                    className={`rounded-lg py-1.5 text-xs font-medium transition ${
                                        sidebarTab === tab
                                            ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                                            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Conversations or Contacts List */}
                    <div className="grow overflow-y-auto p-2">
                        {sidebarTab === 'contacts' ? (
                            <div className="space-y-1">
                                <p className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase">
                                    Thành viên trên hệ thống ({filteredDirectory.length})
                                </p>
                                {filteredDirectory.length === 0 ? (
                                    <div className="px-4 py-10 text-center text-sm text-slate-500">
                                        Chưa có người dùng nào khác. Hãy mở thêm một trình duyệt ẩn danh và đăng ký
                                        tài khoản thứ 2 để thử nhắn tin real-time!
                                    </div>
                                ) : (
                                    filteredDirectory.map((person) => (
                                        <button
                                            key={person.id}
                                            type="button"
                                            onClick={() => startDirectChat(person.id)}
                                            className="flex w-full items-center justify-between gap-3 rounded-2xl p-2.5 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800/70"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <UserAvatar
                                                    name={person.name}
                                                    avatarUrl={person.avatar_url}
                                                    color={person.theme_color}
                                                    online={onlineIds.has(person.id)}
                                                    size="md"
                                                />
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold">{person.name}</p>
                                                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                                        @{person.username}
                                                        {person.status_emoji ? ` · ${person.status_emoji}` : ''}
                                                    </p>
                                                </div>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium ${accent.softBg} ${accent.text}`}
                                            >
                                                Nhắn tin
                                            </span>
                                        </button>
                                    ))
                                )}
                            </div>
                        ) : filteredConversations.length === 0 ? (
                            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                                <div
                                    className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl ${accent.softBg} ${accent.text}`}
                                >
                                    <MessageSquarePlus className="h-6 w-6" />
                                </div>
                                <p className="text-sm font-semibold">Chưa có cuộc trò chuyện nào</p>
                                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                    Chuyển sang thẻ <strong>Danh bạ</strong> để bắt đầu nhắn tin 1-1 hoặc tạo một nhóm
                                    trò chuyện mới.
                                </p>
                                <div className="mt-4 flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setSidebarTab('contacts')}
                                        className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                                    >
                                        Mở danh bạ
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowGroupModal(true)}
                                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold text-white ${accent.bg}`}
                                    >
                                        + Tạo nhóm
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {filteredConversations.map((conv) => {
                                    const isSelected = active_conversation?.id === conv.id;
                                    const isPeerOnline = conv.peer ? onlineIds.has(conv.peer.id) : undefined;

                                    return (
                                        <Link
                                            key={conv.id}
                                            href={`/chat/${conv.id}`}
                                            className={`flex items-center gap-3 rounded-2xl p-3 transition ${
                                                isSelected
                                                    ? `${accent.softBg} ring-1 ${accent.border}`
                                                    : 'hover:bg-slate-100 dark:hover:bg-slate-800/60'
                                            }`}
                                        >
                                            <UserAvatar
                                                name={conv.title}
                                                avatarUrl={conv.avatar_url}
                                                color={conv.avatar_color}
                                                isGroup={conv.kind === 'group'}
                                                online={isPeerOnline}
                                                size="md"
                                            />

                                            <div className="min-w-0 grow">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="truncate text-sm font-semibold">{conv.title}</p>
                                                    <span className="shrink-0 text-[11px] text-slate-400">
                                                        {formatSidebarTime(conv.updated_at)}
                                                    </span>
                                                </div>

                                                <div className="mt-0.5 flex items-center justify-between gap-2">
                                                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                                        {conv.last_message_preview ? (
                                                            conv.kind === 'group' && conv.last_message_sender ? (
                                                                <>
                                                                    <span className="font-medium">
                                                                        {conv.last_message_sender}:
                                                                    </span>{' '}
                                                                    {conv.last_message_preview}
                                                                </>
                                                            ) : (
                                                                conv.last_message_preview
                                                            )
                                                        ) : (
                                                            <span className="italic">Chưa có tin nhắn</span>
                                                        )}
                                                    </p>

                                                    {conv.unread_count > 0 && (
                                                        <span
                                                            className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold text-white ${accent.bg}`}
                                                        >
                                                            {conv.unread_count}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Footer WebSocket Connection Status */}
                    <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2.5 text-xs dark:border-slate-800">
                        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                            {wsStatus === 'connected' ? (
                                <>
                                    <Wifi className="h-3.5 w-3.5 text-emerald-500" />
                                    <span>Reverb Real-time: Đã kết nối</span>
                                </>
                            ) : (
                                <>
                                    <WifiOff className="h-3.5 w-3.5 text-amber-500" />
                                    <span>Reverb: {echoReady ? wsStatus : 'Chế độ chuẩn'}</span>
                                </>
                            )}
                        </div>
                        <span className="text-[11px] text-slate-400">@{currentUser.username}</span>
                    </div>
                </aside>

                {/* MAIN CHAT AREA */}
                <main
                    className={`${
                        active_conversation ? 'flex' : 'hidden md:flex'
                    } min-w-0 grow flex-col bg-slate-50 dark:bg-slate-950`}
                >
                    {!active_conversation ? (
                        <div className="flex grow flex-col items-center justify-center p-8 text-center">
                            <div
                                className={`mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br ${accent.gradient} text-white shadow-lg`}
                            >
                                <MessageSquareText className="h-8 w-8" />
                            </div>
                            <h2 className="text-xl font-bold">Xin chào, {currentUser.name}!</h2>
                            <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                                Chọn một cuộc trò chuyện ở thanh bên trái, bắt đầu nhắn tin riêng với một thành viên
                                trong danh bạ hoặc tạo nhóm chat mới.
                            </p>

                            {directory.length > 0 && (
                                <div className="mt-6 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                    <p className="mb-3 text-xs font-semibold text-slate-400 uppercase">
                                        Gợi ý bắt đầu trò chuyện nhanh
                                    </p>
                                    <div className="space-y-2">
                                        {directory.slice(0, 4).map((person) => (
                                            <button
                                                key={person.id}
                                                type="button"
                                                onClick={() => startDirectChat(person.id)}
                                                className="flex w-full items-center justify-between rounded-xl p-2 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <UserAvatar
                                                        name={person.name}
                                                        avatarUrl={person.avatar_url}
                                                        color={person.theme_color}
                                                        online={onlineIds.has(person.id)}
                                                        size="sm"
                                                    />
                                                    <div>
                                                        <p className="text-sm font-medium">{person.name}</p>
                                                        <p className="text-xs text-slate-400">@{person.username}</p>
                                                    </div>
                                                </div>
                                                <span className={`text-xs font-semibold ${accent.text}`}>
                                                    Nhắn ngay →
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            {/* Conversation Header */}
                            <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex min-w-0 items-center gap-3">
                                    <Link
                                        href="/chat"
                                        className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 md:hidden dark:hover:bg-slate-800"
                                    >
                                        ←
                                    </Link>
                                    <UserAvatar
                                        name={active_conversation.title}
                                        avatarUrl={active_conversation.avatar_url}
                                        color={active_conversation.avatar_color}
                                        isGroup={active_conversation.kind === 'group'}
                                        online={
                                            active_conversation.kind === 'direct' ? activePeerOnline : undefined
                                        }
                                        size="md"
                                    />
                                    <div className="min-w-0">
                                        <h2 className="truncate text-sm font-bold sm:text-base">
                                            {active_conversation.title}
                                        </h2>
                                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                            {active_conversation.kind === 'direct' ? (
                                                activePeerOnline ? (
                                                    <span className="font-medium text-emerald-500">
                                                        ● Đang trực tuyến
                                                        {active_conversation.subtitle
                                                            ? ` · ${active_conversation.subtitle}`
                                                            : ''}
                                                    </span>
                                                ) : (
                                                    <span>
                                                        Ngoại tuyến
                                                        {active_conversation.subtitle
                                                            ? ` · ${active_conversation.subtitle}`
                                                            : ''}
                                                    </span>
                                                )
                                            ) : (
                                                <span>
                                                    {active_conversation.participants.length} thành viên ·{' '}
                                                    <span className="text-emerald-500">
                                                        {activeGroupOnlineCount} online
                                                    </span>
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setShowInfoDrawer((v) => !v)}
                                    title="Thông tin hội thoại"
                                    className={`rounded-xl p-2 transition ${
                                        showInfoDrawer
                                            ? `${accent.softBg} ${accent.text}`
                                            : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    <Info className="h-5 w-5" />
                                </button>
                            </header>

                            {/* Messages Stream */}
                            <div className="grow space-y-3 overflow-y-auto px-4 py-5 sm:px-6">
                                {messages.length === 0 ? (
                                    <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
                                        <p className="text-sm font-medium">
                                            Hãy gửi lời chào đầu tiên tới {active_conversation.title}! 👋
                                        </p>
                                    </div>
                                ) : (
                                    messages.map((msg, idx) => {
                                        const isMine = msg.sender.id === currentUser.id;
                                        const prevMsg = idx > 0 ? messages[idx - 1] : null;
                                        const showSenderHeader =
                                            !isMine &&
                                            active_conversation.kind === 'group' &&
                                            prevMsg?.sender.id !== msg.sender.id;

                                        return (
                                            <div
                                                key={msg.id}
                                                className={`group flex items-end gap-2.5 ${
                                                    isMine ? 'justify-end' : 'justify-start'
                                                }`}
                                            >
                                                {!isMine && (
                                                    <UserAvatar
                                                        name={msg.sender.name}
                                                        avatarUrl={msg.sender.avatar_url}
                                                        color={msg.sender.theme_color}
                                                        size="xs"
                                                    />
                                                )}

                                                <div
                                                    className={`max-w-[78%] sm:max-w-[68%] ${
                                                        isMine ? 'items-end' : 'items-start'
                                                    } flex flex-col`}
                                                >
                                                    {showSenderHeader && (
                                                        <span className="mb-1 ml-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                                            {msg.sender.name} · @{msg.sender.username}
                                                        </span>
                                                    )}

                                                    <div
                                                        className={`rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                                                            isMine
                                                                ? `${accent.bubble} rounded-br-xs`
                                                                : 'rounded-bl-xs border border-slate-200/80 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
                                                        }`}
                                                    >
                                                        {msg.reply_to && (
                                                            <div
                                                                className={`mb-2 rounded-xl border-l-2 px-2.5 py-1.5 text-xs ${
                                                                    isMine
                                                                        ? 'border-white/70 bg-black/15'
                                                                        : 'border-indigo-500 bg-slate-100 dark:bg-slate-800'
                                                                }`}
                                                            >
                                                                <p className="font-semibold">
                                                                    {msg.reply_to.sender_name}
                                                                </p>
                                                                <p className="line-clamp-1 opacity-85">
                                                                    {msg.reply_to.body}
                                                                </p>
                                                            </div>
                                                        )}

                                                        <p className="whitespace-pre-wrap break-words leading-relaxed">
                                                            {msg.body}
                                                        </p>
                                                    </div>

                                                    <div className="mt-1 flex items-center gap-2 px-1 text-[11px] text-slate-400">
                                                        <span>{formatClockTime(msg.created_at)}</span>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setReplyingTo({
                                                                    id: msg.id,
                                                                    body: msg.body,
                                                                    sender_name: msg.sender.name,
                                                                })
                                                            }
                                                            className="opacity-0 transition group-hover:opacity-100 hover:text-slate-700 dark:hover:text-slate-200"
                                                            title="Trả lời tin nhắn"
                                                        >
                                                            <Reply className="h-3.5 w-3.5" />
                                                        </button>

                                                        {isMine && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    router.delete(`/messages/${msg.id}`, {
                                                                        preserveScroll: true,
                                                                    })
                                                                }
                                                                className="opacity-0 transition group-hover:opacity-100 hover:text-rose-500"
                                                                title="Thu hồi tin nhắn"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}

                                {typingNames.length > 0 && (
                                    <div className="flex items-center gap-2 pl-2 text-xs text-slate-500 dark:text-slate-400">
                                        <span className="inline-flex gap-1">
                                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500" />
                                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:150ms]" />
                                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:300ms]" />
                                        </span>
                                        <span>{typingNames.join(', ')} đang nhập tin nhắn...</span>
                                    </div>
                                )}

                                <div ref={messagesEndRef} />
                            </div>

                            {/* Composer */}
                            <div className="border-t border-slate-200 bg-white p-3 sm:px-6 sm:py-4 dark:border-slate-800 dark:bg-slate-900">
                                {replyingTo && (
                                    <div className="mb-2.5 flex items-center justify-between rounded-xl border-l-4 border-indigo-500 bg-slate-100 px-3 py-2 text-xs dark:bg-slate-800">
                                        <div className="min-w-0">
                                            <p className="font-semibold text-indigo-600 dark:text-indigo-400">
                                                Đang trả lời {replyingTo.sender_name}
                                            </p>
                                            <p className="truncate text-slate-600 dark:text-slate-300">
                                                {replyingTo.body}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setReplyingTo(null)}
                                            className="ml-2 rounded-lg p-1 hover:bg-slate-200 dark:hover:bg-slate-700"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                )}

                                {showEmojiBar && (
                                    <div className="mb-2.5 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-800/80">
                                        {QUICK_REACTIONS.map((emoji) => (
                                            <button
                                                key={emoji}
                                                type="button"
                                                onClick={() => setDraft((prev) => `${prev}${emoji}`)}
                                                className="rounded-lg px-2 py-1 text-lg transition hover:bg-slate-200 dark:hover:bg-slate-700"
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                <form onSubmit={submitMessage} className="flex items-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowEmojiBar((v) => !v)}
                                        className="rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                                        title="Chèn biểu tượng cảm xúc"
                                    >
                                        <Smile className="h-5 w-5" />
                                    </button>

                                    <textarea
                                        rows={1}
                                        value={draft}
                                        onChange={(e) => {
                                            setDraft(e.target.value);
                                            emitTypingWhisper();
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                submitMessage(e);
                                            }
                                        }}
                                        placeholder={`Nhắn tin tới ${active_conversation.title}... (Enter để gửi)`}
                                        className="max-h-32 grow resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:focus:bg-slate-800"
                                    />

                                    <button
                                        type="submit"
                                        disabled={!draft.trim() || sending}
                                        className={`inline-flex items-center justify-center rounded-2xl p-3 text-white shadow-sm transition ${accent.bg} ${accent.bgHover} disabled:opacity-45`}
                                        title="Gửi tin nhắn"
                                    >
                                        <Send className="h-4 w-4" />
                                    </button>
                                </form>
                            </div>
                        </>
                    )}
                </main>

                {/* RIGHT INFO DRAWER */}
                {active_conversation && showInfoDrawer && (
                    <aside className="hidden w-76 shrink-0 flex-col border-l border-slate-200 bg-white p-5 xl:flex dark:border-slate-800 dark:bg-slate-900">
                        <div className="text-center">
                            <div className="flex justify-center">
                                <UserAvatar
                                    name={active_conversation.title}
                                    avatarUrl={active_conversation.avatar_url}
                                    color={active_conversation.avatar_color}
                                    isGroup={active_conversation.kind === 'group'}
                                    online={
                                        active_conversation.kind === 'direct' ? activePeerOnline : undefined
                                    }
                                    size="xl"
                                />
                            </div>
                            <h3 className="mt-3 text-base font-bold">{active_conversation.title}</h3>

                            {active_conversation.peer ? (
                                <>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        @{active_conversation.peer.username}
                                    </p>
                                    {(active_conversation.peer.status_emoji ||
                                        active_conversation.peer.status_text) && (
                                        <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs dark:bg-slate-800">
                                            <span>{active_conversation.peer.status_emoji}</span>
                                            <span>{active_conversation.peer.status_text}</span>
                                        </div>
                                    )}
                                    {active_conversation.peer.bio && (
                                        <p className="mt-3 rounded-2xl bg-slate-50 p-3 text-left text-xs leading-relaxed text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                                            {active_conversation.peer.bio}
                                        </p>
                                    )}
                                </>
                            ) : (
                                active_conversation.description && (
                                    <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                        {active_conversation.description}
                                    </p>
                                )
                            )}
                        </div>

                        <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
                            <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase">
                                <Users className="h-3.5 w-3.5" />
                                Thành viên ({active_conversation.participants.length})
                            </div>

                            <div className="space-y-2.5 overflow-y-auto">
                                {active_conversation.participants.map((member) => {
                                    const online =
                                        member.id === currentUser.id || onlineIds.has(member.id);
                                    return (
                                        <div
                                            key={member.id}
                                            className="flex items-center justify-between gap-2"
                                        >
                                            <div className="flex min-w-0 items-center gap-2.5">
                                                <UserAvatar
                                                    name={member.name}
                                                    avatarUrl={member.avatar_url}
                                                    color={member.theme_color}
                                                    online={online}
                                                    size="sm"
                                                />
                                                <div className="min-w-0">
                                                    <p className="truncate text-xs font-semibold">
                                                        {member.name}
                                                        {member.id === currentUser.id ? ' (Bạn)' : ''}
                                                    </p>
                                                    <p className="truncate text-[11px] text-slate-400">
                                                        @{member.username}
                                                    </p>
                                                </div>
                                            </div>

                                            {member.role === 'owner' && (
                                                <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                                                    Trưởng nhóm
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </aside>
                )}
            </div>

            {/* CREATE GROUP MODAL */}
            {showGroupModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-bold">Tạo nhóm trò chuyện mới</h3>
                            <button
                                type="button"
                                onClick={() => setShowGroupModal(false)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <Form
                            action="/conversations"
                            method="post"
                            onSuccess={() => {
                                setShowGroupModal(false);
                                setGroupName('');
                                setGroupDescription('');
                                setSelectedMemberIds([]);
                            }}
                            className="space-y-4"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <input type="hidden" name="avatar_color" value={groupColor} />
                                    {selectedMemberIds.map((id, i) => (
                                        <input
                                            key={id}
                                            type="hidden"
                                            name={`member_ids[${i}]`}
                                            value={id}
                                        />
                                    ))}

                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium">
                                            Tên nhóm
                                        </label>
                                        <input
                                            name="name"
                                            type="text"
                                            required
                                            value={groupName}
                                            onChange={(e) => setGroupName(e.target.value)}
                                            placeholder="VD: Team Phát Triển Sản Phẩm"
                                            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                                        />
                                        {errors.name && (
                                            <p className="mt-1 text-xs text-rose-500">{errors.name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium">
                                            Mô tả nhóm (tuỳ chọn)
                                        </label>
                                        <input
                                            name="description"
                                            type="text"
                                            value={groupDescription}
                                            onChange={(e) => setGroupDescription(e.target.value)}
                                            placeholder="Kênh trao đổi nhanh công việc hàng ngày"
                                            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium">
                                            Màu biểu tượng nhóm
                                        </label>
                                        <div className="flex gap-2">
                                            {(Object.keys(ACCENT_PALETTES) as ThemeColor[]).map((c) => (
                                                <button
                                                    key={c}
                                                    type="button"
                                                    onClick={() => setGroupColor(c)}
                                                    className={`h-7 w-7 rounded-full ${ACCENT_PALETTES[c].dot} ${
                                                        groupColor === c
                                                            ? 'ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                                                            : 'opacity-70'
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium">
                                            Chọn thành viên tham gia ({selectedMemberIds.length})
                                        </label>
                                        <div className="max-h-48 space-y-1 overflow-y-auto rounded-2xl border border-slate-200 p-2 dark:border-slate-800">
                                            {directory.length === 0 ? (
                                                <p className="p-3 text-center text-xs text-slate-400">
                                                    Cần ít nhất 1 thành viên khác trong danh bạ để lập nhóm.
                                                </p>
                                            ) : (
                                                directory.map((person) => {
                                                    const checked = selectedMemberIds.includes(person.id);
                                                    return (
                                                        <button
                                                            key={person.id}
                                                            type="button"
                                                            onClick={() => toggleGroupMember(person.id)}
                                                            className={`flex w-full items-center justify-between rounded-xl p-2 text-left transition ${
                                                                checked
                                                                    ? `${accent.softBg}`
                                                                    : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                                                            }`}
                                                        >
                                                            <div className="flex items-center gap-2.5">
                                                                <UserAvatar
                                                                    name={person.name}
                                                                    avatarUrl={person.avatar_url}
                                                                    color={person.theme_color}
                                                                    size="xs"
                                                                />
                                                                <div>
                                                                    <p className="text-xs font-semibold">
                                                                        {person.name}
                                                                    </p>
                                                                    <p className="text-[11px] text-slate-400">
                                                                        @{person.username}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <div
                                                                className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                                                                    checked
                                                                        ? `${accent.bg} border-transparent text-white`
                                                                        : 'border-slate-300 dark:border-slate-600'
                                                                }`}
                                                            >
                                                                {checked && <Check className="h-3.5 w-3.5" />}
                                                            </div>
                                                        </button>
                                                    );
                                                })
                                            )}
                                        </div>
                                        {errors.member_ids && (
                                            <p className="mt-1 text-xs text-rose-500">{errors.member_ids}</p>
                                        )}
                                    </div>

                                    <div className="flex justify-end gap-2 pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setShowGroupModal(false)}
                                            className="rounded-xl px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                                        >
                                            Huỷ
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={processing || selectedMemberIds.length === 0}
                                            className={`rounded-xl px-5 py-2 text-sm font-semibold text-white transition ${accent.bg} ${accent.bgHover} disabled:opacity-50`}
                                        >
                                            {processing ? 'Đang tạo...' : 'Tạo nhóm ngay'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </div>
                </div>
            )}
        </>
    );
}
