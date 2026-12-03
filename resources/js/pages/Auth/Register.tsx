import { useState } from 'react';
import { Form, Head, Link } from '@inertiajs/react';
import { ArrowRight, MessageSquareText, Moon, Monitor, Sparkles, Sun } from 'lucide-react';
import { useThemeSync } from '../../components/ThemeSync';
import { UserAvatar } from '../../components/UserAvatar';
import {
    ACCENT_PALETTES,
    STATUS_EMOJIS,
    type ThemeColor,
    type ThemeMode,
} from '../../types/chat';

export default function Register() {
    const [previewName, setPreviewName] = useState('');
    const [previewUsername, setPreviewUsername] = useState('');
    const [previewBio, setPreviewBio] = useState('');
    const [statusEmoji, setStatusEmoji] = useState('👋');
    const [statusText, setStatusText] = useState('Sẵn sàng trò chuyện');
    const [themeColor, setThemeColor] = useState<ThemeColor>('indigo');
    const [themeMode, setThemeMode] = useState<ThemeMode>('dark');

    useThemeSync(themeMode);
    const accent = ACCENT_PALETTES[themeColor];

    return (
        <>
            <Head title="Tạo tài khoản cá nhân hóa — Riggo Chat" />

            <div className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                <div className="mx-auto max-w-5xl">
                    <div className="mb-8 flex items-center justify-between">
                        <Link href="/" className="inline-flex items-center gap-2.5">
                            <div
                                className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br ${accent.gradient} text-white shadow-md`}
                            >
                                <MessageSquareText className="h-5 w-5" />
                            </div>
                            <span className="text-lg font-bold tracking-tight">Riggo Chat</span>
                        </Link>
                        <Link
                            href="/login"
                            className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                        >
                            Đã có tài khoản? <span className={accent.text}>Đăng nhập</span>
                        </Link>
                    </div>

                    <div className="grid gap-8 lg:grid-cols-12">
                        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
                            <div className="mb-6">
                                <h1 className="text-2xl font-bold tracking-tight">
                                    Tạo tài khoản & Cá nhân hóa
                                </h1>
                                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                                    Thiết lập danh tính, trạng thái và màu chủ đề riêng ngay từ bước đầu tiên.
                                </p>
                            </div>

                            <Form action="/register" method="post" className="space-y-5">
                                {({ errors, processing }) => (
                                    <>
                                        <input type="hidden" name="theme_color" value={themeColor} />
                                        <input type="hidden" name="theme_mode" value={themeMode} />
                                        <input type="hidden" name="status_emoji" value={statusEmoji} />

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <label
                                                    htmlFor="name"
                                                    className="mb-1.5 block text-sm font-medium"
                                                >
                                                    Tên hiển thị
                                                </label>
                                                <input
                                                    id="name"
                                                    name="name"
                                                    type="text"
                                                    required
                                                    value={previewName}
                                                    onChange={(e) => setPreviewName(e.target.value)}
                                                    placeholder="Nguyễn Minh Khôi"
                                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800/80 dark:focus:bg-slate-800"
                                                />
                                                {errors.name && (
                                                    <p className="mt-1 text-xs text-rose-500">{errors.name}</p>
                                                )}
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="username"
                                                    className="mb-1.5 block text-sm font-medium"
                                                >
                                                    Username định danh
                                                </label>
                                                <div className="relative">
                                                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-slate-400">
                                                        @
                                                    </span>
                                                    <input
                                                        id="username"
                                                        name="username"
                                                        type="text"
                                                        required
                                                        value={previewUsername}
                                                        onChange={(e) =>
                                                            setPreviewUsername(
                                                                e.target.value
                                                                    .toLowerCase()
                                                                    .replace(/[^a-z0-9_-]/g, ''),
                                                            )
                                                        }
                                                        placeholder="minh_khoi"
                                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pr-3.5 pl-8 text-sm outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800/80 dark:focus:bg-slate-800"
                                                    />
                                                </div>
                                                {errors.username && (
                                                    <p className="mt-1 text-xs text-rose-500">{errors.username}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
                                                Địa chỉ Email
                                            </label>
                                            <input
                                                id="email"
                                                name="email"
                                                type="email"
                                                required
                                                placeholder="minhkhoi@example.com"
                                                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800/80 dark:focus:bg-slate-800"
                                            />
                                            {errors.email && (
                                                <p className="mt-1 text-xs text-rose-500">{errors.email}</p>
                                            )}
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <label
                                                    htmlFor="password"
                                                    className="mb-1.5 block text-sm font-medium"
                                                >
                                                    Mật khẩu (tối thiểu 8 ký tự)
                                                </label>
                                                <input
                                                    id="password"
                                                    name="password"
                                                    type="password"
                                                    required
                                                    placeholder="••••••••"
                                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800/80 dark:focus:bg-slate-800"
                                                />
                                                {errors.password && (
                                                    <p className="mt-1 text-xs text-rose-500">{errors.password}</p>
                                                )}
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="password_confirmation"
                                                    className="mb-1.5 block text-sm font-medium"
                                                >
                                                    Nhập lại mật khẩu
                                                </label>
                                                <input
                                                    id="password_confirmation"
                                                    name="password_confirmation"
                                                    type="password"
                                                    required
                                                    placeholder="••••••••"
                                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800/80 dark:focus:bg-slate-800"
                                                />
                                            </div>
                                        </div>

                                        <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                                            <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                                                <Sparkles className="h-3.5 w-3.5" />
                                                Tùy chỉnh dấu ấn cá nhân
                                            </div>

                                            <div className="space-y-4">
                                                <div>
                                                    <label className="mb-1.5 block text-sm font-medium">
                                                        Trạng thái hiện tại
                                                    </label>
                                                    <div className="mb-2 flex flex-wrap gap-1.5">
                                                        {STATUS_EMOJIS.map((emoji) => (
                                                            <button
                                                                key={emoji}
                                                                type="button"
                                                                onClick={() => setStatusEmoji(emoji)}
                                                                className={`flex h-8 w-8 items-center justify-center rounded-lg border text-base transition ${
                                                                    statusEmoji === emoji
                                                                        ? `${accent.border} ${accent.softBg}`
                                                                        : 'border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800'
                                                                }`}
                                                            >
                                                                {emoji}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    <input
                                                        name="status_text"
                                                        type="text"
                                                        value={statusText}
                                                        onChange={(e) => setStatusText(e.target.value)}
                                                        placeholder="Đang tập trung làm việc..."
                                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800/80"
                                                    />
                                                </div>

                                                <div>
                                                    <label
                                                        htmlFor="bio"
                                                        className="mb-1.5 block text-sm font-medium"
                                                    >
                                                        Giới thiệu ngắn (Bio)
                                                    </label>
                                                    <textarea
                                                        id="bio"
                                                        name="bio"
                                                        rows={2}
                                                        value={previewBio}
                                                        onChange={(e) => setPreviewBio(e.target.value)}
                                                        placeholder="Yêu thích lập trình hệ thống, cà phê sữa đá và những cuộc trò chuyện thú vị."
                                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800/80"
                                                    />
                                                </div>

                                                <div className="grid gap-4 sm:grid-cols-2">
                                                    <div>
                                                        <label className="mb-2 block text-sm font-medium">
                                                            Màu chủ đề yêu thích
                                                        </label>
                                                        <div className="flex flex-wrap gap-2">
                                                            {(Object.keys(ACCENT_PALETTES) as ThemeColor[]).map(
                                                                (color) => (
                                                                    <button
                                                                        key={color}
                                                                        type="button"
                                                                        title={ACCENT_PALETTES[color].label}
                                                                        onClick={() => setThemeColor(color)}
                                                                        className={`h-8 w-8 rounded-full ${ACCENT_PALETTES[color].dot} transition ${
                                                                            themeColor === color
                                                                                ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                                                                                : 'opacity-75 hover:opacity-100'
                                                                        }`}
                                                                    />
                                                                ),
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <label className="mb-2 block text-sm font-medium">
                                                            Giao diện hiển thị
                                                        </label>
                                                        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-800">
                                                            {(
                                                                [
                                                                    ['light', Sun, 'Sáng'],
                                                                    ['dark', Moon, 'Tối'],
                                                                    ['system', Monitor, 'Tự động'],
                                                                ] as const
                                                            ).map(([mode, Icon, label]) => (
                                                                <button
                                                                    key={mode}
                                                                    type="button"
                                                                    onClick={() => setThemeMode(mode)}
                                                                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                                                                        themeMode === mode
                                                                            ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                                                                            : 'text-slate-600 dark:text-slate-400'
                                                                    }`}
                                                                >
                                                                    <Icon className="h-3.5 w-3.5" />
                                                                    {label}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-md transition ${accent.bg} ${accent.bgHover} disabled:opacity-60`}
                                        >
                                            {processing ? 'Đang khởi tạo tài khoản...' : 'Hoàn tất & Vào trò chuyện'}
                                            <ArrowRight className="h-4 w-4" />
                                        </button>
                                    </>
                                )}
                            </Form>
                        </div>

                        <div className="space-y-4 lg:col-span-5">
                            <div className="sticky top-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                                <p className="mb-4 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                                    Xem trước thẻ hồ sơ của bạn
                                </p>

                                <div
                                    className={`h-24 rounded-2xl bg-gradient-to-r ${accent.gradient} opacity-90`}
                                />

                                <div className="-mt-10 px-3">
                                    <UserAvatar
                                        name={previewName || 'Bạn Mới'}
                                        color={themeColor}
                                        online={true}
                                        size="xl"
                                    />

                                    <div className="mt-3">
                                        <h2 className="text-lg font-bold">
                                            {previewName || 'Tên hiển thị của bạn'}
                                        </h2>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            @{previewUsername || 'username'}
                                        </p>
                                    </div>

                                    <div
                                        className={`mt-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${accent.border} ${accent.softBg}`}
                                    >
                                        <span>{statusEmoji}</span>
                                        <span>{statusText || 'Sẵn sàng trò chuyện'}</span>
                                    </div>

                                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                        {previewBio ||
                                            'Tiểu sử ngắn của bạn sẽ hiển thị tại đây khi mọi người xem thông tin trò chuyện.'}
                                    </p>

                                    <div className="mt-5 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/70">
                                        <p className="mb-2 text-xs text-slate-400">Xem trước bong bóng tin nhắn</p>
                                        <div className="flex justify-end">
                                            <div
                                                className={`rounded-2xl rounded-tr-sm px-3.5 py-2 text-sm shadow-xs ${accent.bubble}`}
                                            >
                                                Xin chào mọi người! Mình vừa tham gia Riggo Chat 👋
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
