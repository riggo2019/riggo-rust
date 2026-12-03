import { useState } from 'react';
import { Form, Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Camera,
    Check,
    KeyRound,
    LogOut,
    Monitor,
    Moon,
    Save,
    Sun,
    Trash2,
} from 'lucide-react';
import { useThemeSync } from '../../components/ThemeSync';
import { UserAvatar } from '../../components/UserAvatar';
import {
    ACCENT_PALETTES,
    PRESET_AVATARS,
    STATUS_EMOJIS,
    type SharedProps,
    type ThemeColor,
    type ThemeMode,
    type UserProfile,
} from '../../types/chat';

export default function Profile({ profile }: { profile: UserProfile }) {
    const { status } = usePage<SharedProps>().props;

    const [name, setName] = useState(profile.name);
    const [username, setUsername] = useState(profile.username);
    const [email, setEmail] = useState(profile.email);
    const [bio, setBio] = useState(profile.bio ?? '');
    const [statusEmoji, setStatusEmoji] = useState(profile.status_emoji ?? '👋');
    const [statusText, setStatusText] = useState(profile.status_text ?? '');
    const [themeColor, setThemeColor] = useState<ThemeColor>(profile.theme_color);
    const [themeMode, setThemeMode] = useState<ThemeMode>(profile.theme_mode);
    const [selectedPreset, setSelectedPreset] = useState<string>(
        profile.avatar_url?.startsWith('preset:') ? profile.avatar_url : '',
    );
    const [localFilePreview, setLocalFilePreview] = useState<string | null>(null);
    const [removeAvatar, setRemoveAvatar] = useState(false);

    useThemeSync(themeMode);
    const accent = ACCENT_PALETTES[themeColor] ?? ACCENT_PALETTES.indigo;

    const previewAvatarUrl = removeAvatar
        ? null
        : localFilePreview ?? (selectedPreset || profile.avatar_url);

    return (
        <>
            <Head title="Cá nhân hóa hồ sơ — Riggo Chat" />

            <div className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                <div className="mx-auto max-w-5xl space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <Link
                                href="/chat"
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium shadow-xs transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Quay lại khung chat
                            </Link>
                            <h1 className="text-xl font-bold tracking-tight">Hồ sơ & Cá nhân hóa</h1>
                        </div>

                        <Form action="/logout" method="post">
                            <button
                                type="submit"
                                className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-400"
                            >
                                <LogOut className="h-4 w-4" />
                                Đăng xuất
                            </button>
                        </Form>
                    </div>

                    {typeof status === 'string' && status.length > 0 && (
                        <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                            <Check className="h-4 w-4 shrink-0" />
                            <span>{status}</span>
                        </div>
                    )}

                    <div className="grid gap-6 lg:grid-cols-12">
                        <div className="space-y-6 lg:col-span-8">
                            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <h2 className="mb-5 text-lg font-bold">Thông tin định danh & Giao diện</h2>

                                <Form
                                    action="/settings/profile"
                                    method="patch"
                                    encType="multipart/form-data"
                                    className="space-y-5"
                                >
                                    {({ errors, processing }) => (
                                        <>
                                            <input type="hidden" name="theme_color" value={themeColor} />
                                            <input type="hidden" name="theme_mode" value={themeMode} />
                                            <input type="hidden" name="status_emoji" value={statusEmoji} />
                                            <input
                                                type="hidden"
                                                name="avatar_preset"
                                                value={selectedPreset}
                                            />
                                            {removeAvatar && (
                                                <input type="hidden" name="remove_avatar" value="1" />
                                            )}

                                            <div>
                                                <label className="mb-2 block text-sm font-medium">
                                                    Ảnh đại diện (Tải ảnh lên hoặc chọn nhân vật)
                                                </label>
                                                <div className="flex flex-wrap items-center gap-4">
                                                    <UserAvatar
                                                        name={name || profile.name}
                                                        avatarUrl={previewAvatarUrl}
                                                        color={themeColor}
                                                        size="lg"
                                                    />

                                                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700">
                                                        <Camera className="h-4 w-4" />
                                                        <span>Tải ảnh mới (tối đa 2MB)</span>
                                                        <input
                                                            type="file"
                                                            name="avatar"
                                                            accept="image/*"
                                                            className="hidden"
                                                            onChange={(e) => {
                                                                const file = e.target.files?.[0];
                                                                if (file) {
                                                                    setRemoveAvatar(false);
                                                                    setSelectedPreset('');
                                                                    setLocalFilePreview(
                                                                        URL.createObjectURL(file),
                                                                    );
                                                                }
                                                            }}
                                                        />
                                                    </label>

                                                    {previewAvatarUrl && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setRemoveAvatar(true);
                                                                setSelectedPreset('');
                                                                setLocalFilePreview(null);
                                                            }}
                                                            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-500 hover:bg-rose-500/10"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                            Dùng chữ cái tên
                                                        </button>
                                                    )}
                                                </div>

                                                <div className="mt-3 flex flex-wrap gap-2">
                                                    {PRESET_AVATARS.map((preset) => (
                                                        <button
                                                            key={preset.id}
                                                            type="button"
                                                            title={preset.label}
                                                            onClick={() => {
                                                                setRemoveAvatar(false);
                                                                setLocalFilePreview(null);
                                                                setSelectedPreset(preset.id);
                                                            }}
                                                            className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${preset.gradient} text-lg transition ${
                                                                selectedPreset === preset.id && !localFilePreview
                                                                    ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                                                                    : 'opacity-80 hover:opacity-100'
                                                            }`}
                                                        >
                                                            {preset.emoji}
                                                        </button>
                                                    ))}
                                                </div>
                                                {errors.avatar && (
                                                    <p className="mt-1.5 text-xs text-rose-500">{errors.avatar}</p>
                                                )}
                                            </div>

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
                                                        value={name}
                                                        onChange={(e) => setName(e.target.value)}
                                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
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
                                                        Username (@handle)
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
                                                            value={username}
                                                            onChange={(e) =>
                                                                setUsername(
                                                                    e.target.value
                                                                        .toLowerCase()
                                                                        .replace(/[^a-z0-9_-]/g, ''),
                                                                )
                                                            }
                                                            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pr-3.5 pl-8 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                                                        />
                                                    </div>
                                                    {errors.username && (
                                                        <p className="mt-1 text-xs text-rose-500">
                                                            {errors.username}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div>
                                                <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
                                                    Email đăng nhập
                                                </label>
                                                <input
                                                    id="email"
                                                    name="email"
                                                    type="email"
                                                    required
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                                                />
                                                {errors.email && (
                                                    <p className="mt-1 text-xs text-rose-500">{errors.email}</p>
                                                )}
                                            </div>

                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium">
                                                    Dòng trạng thái & Biểu tượng cảm xúc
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
                                                    placeholder="Đang làm việc, sẵn sàng phản hồi..."
                                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                                                />
                                            </div>

                                            <div>
                                                <label htmlFor="bio" className="mb-1.5 block text-sm font-medium">
                                                    Tiểu sử (Bio)
                                                </label>
                                                <textarea
                                                    id="bio"
                                                    name="bio"
                                                    rows={3}
                                                    value={bio}
                                                    onChange={(e) => setBio(e.target.value)}
                                                    placeholder="Chia sẻ đôi điều về bạn..."
                                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                                                />
                                                {errors.bio && (
                                                    <p className="mt-1 text-xs text-rose-500">{errors.bio}</p>
                                                )}
                                            </div>

                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div>
                                                    <label className="mb-2 block text-sm font-medium">
                                                        Màu chủ đề tin nhắn
                                                    </label>
                                                    <div className="flex flex-wrap gap-2.5">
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
                                                        Chế độ Sáng / Tối
                                                    </label>
                                                    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-800">
                                                        {(
                                                            [
                                                                ['light', Sun, 'Sáng'],
                                                                ['dark', Moon, 'Tối'],
                                                                ['system', Monitor, 'Hệ thống'],
                                                            ] as const
                                                        ).map(([mode, Icon, label]) => (
                                                            <button
                                                                key={mode}
                                                                type="button"
                                                                onClick={() => setThemeMode(mode)}
                                                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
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

                                            <div className="pt-2">
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition ${accent.bg} ${accent.bgHover} disabled:opacity-60`}
                                                >
                                                    <Save className="h-4 w-4" />
                                                    {processing ? 'Đang lưu...' : 'Lưu thay đổi hồ sơ'}
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </Form>
                            </div>

                            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="mb-4 flex items-center gap-2">
                                    <KeyRound className="h-5 w-5 text-slate-400" />
                                    <h2 className="text-lg font-bold">Đổi mật khẩu bảo mật</h2>
                                </div>

                                <Form action="/settings/password" method="put" resetOnSuccess className="space-y-4">
                                    {({ errors, processing }) => (
                                        <>
                                            <div>
                                                <label
                                                    htmlFor="current_password"
                                                    className="mb-1.5 block text-sm font-medium"
                                                >
                                                    Mật khẩu hiện tại
                                                </label>
                                                <input
                                                    id="current_password"
                                                    name="current_password"
                                                    type="password"
                                                    required
                                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                                                />
                                                {errors.current_password && (
                                                    <p className="mt-1 text-xs text-rose-500">
                                                        {errors.current_password}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div>
                                                    <label
                                                        htmlFor="new_password"
                                                        className="mb-1.5 block text-sm font-medium"
                                                    >
                                                        Mật khẩu mới
                                                    </label>
                                                    <input
                                                        id="new_password"
                                                        name="password"
                                                        type="password"
                                                        required
                                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                                                    />
                                                    {errors.password && (
                                                        <p className="mt-1 text-xs text-rose-500">
                                                            {errors.password}
                                                        </p>
                                                    )}
                                                </div>

                                                <div>
                                                    <label
                                                        htmlFor="password_confirmation"
                                                        className="mb-1.5 block text-sm font-medium"
                                                    >
                                                        Xác nhận mật khẩu mới
                                                    </label>
                                                    <input
                                                        id="password_confirmation"
                                                        name="password_confirmation"
                                                        type="password"
                                                        required
                                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                                                    />
                                                </div>
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:border-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                                            >
                                                {processing ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                                            </button>
                                        </>
                                    )}
                                </Form>
                            </div>
                        </div>

                        <div className="lg:col-span-4">
                            <div className="sticky top-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <p className="mb-3 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                                    Thẻ hiển thị trực tiếp
                                </p>
                                <div className={`h-20 rounded-2xl bg-gradient-to-r ${accent.gradient}`} />
                                <div className="-mt-9 px-2">
                                    <UserAvatar
                                        name={name || profile.name}
                                        avatarUrl={previewAvatarUrl}
                                        color={themeColor}
                                        online={true}
                                        size="xl"
                                    />
                                    <h3 className="mt-3 text-lg font-bold">{name || profile.name}</h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        @{username || profile.username}
                                    </p>

                                    {(statusEmoji || statusText) && (
                                        <div
                                            className={`mt-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${accent.border} ${accent.softBg}`}
                                        >
                                            <span>{statusEmoji}</span>
                                            <span>{statusText || 'Đang trực tuyến'}</span>
                                        </div>
                                    )}

                                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                        {bio || 'Chưa cập nhật tiểu sử cá nhân.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
