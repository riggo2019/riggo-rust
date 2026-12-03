import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    MessageSquareText,
    Palette,
    ShieldCheck,
    Sparkles,
    Users,
    Zap,
} from 'lucide-react';
import { useThemeSync } from '../components/ThemeSync';
import { ACCENT_PALETTES, type SharedProps } from '../types/chat';

export default function Welcome({ authenticated }: { authenticated: boolean }) {
    const { auth } = usePage<SharedProps>().props;
    useThemeSync(auth?.user?.theme_mode ?? 'dark');
    const accent = ACCENT_PALETTES[auth?.user?.theme_color ?? 'indigo'];

    return (
        <>
            <Head title="Riggo Chat — Nhắn tin Real-time trên Laravel Rust" />

            <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-500 selection:text-white dark:bg-slate-950 dark:text-slate-100">
                <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
                    <div className="flex items-center gap-3">
                        <div
                            className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${accent.gradient} text-white shadow-md`}
                        >
                            <MessageSquareText className="h-5 w-5" />
                        </div>
                        <div>
                            <span className="text-lg font-bold tracking-tight">Riggo Chat</span>
                            <span className="ml-2 rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                                Laravel Rust + Reverb
                            </span>
                        </div>
                    </div>

                    <nav className="flex items-center gap-3">
                        {authenticated ? (
                            <Link
                                href="/chat"
                                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition ${accent.bg} ${accent.bgHover}`}
                            >
                                Mở phòng trò chuyện
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    Đăng nhập
                                </Link>
                                <Link
                                    href="/register"
                                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
                                >
                                    Tạo tài khoản
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <main className="mx-auto max-w-6xl px-6 pt-12 pb-24">
                    <div className="grid items-center gap-12 lg:grid-cols-12">
                        <div className="space-y-6 lg:col-span-7">
                            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-300">
                                <Sparkles className="h-3.5 w-3.5" />
                                Tốc độ biên dịch gốc Rust · Độ trễ siêu thấp với Reverb WebSockets
                            </div>

                            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:leading-tight">
                                Trò chuyện{' '}
                                <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
                                    thời gian thực
                                </span>{' '}
                                mang đậm dấu ấn cá nhân của bạn.
                            </h1>

                            <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
                                Nhắn tin 1-1 và tạo nhóm trò chuyện tức thì, theo dõi ai đang trực tuyến, hiển thị
                                trạng thái đang nhập tin nhắn, kèm hồ sơ cá nhân hóa đầy đủ từ{' '}
                                <code className="rounded bg-slate-200/80 px-1.5 py-0.5 text-xs dark:bg-slate-800">
                                    @username
                                </code>
                                , avatar cho đến bảng màu giao diện riêng.
                            </p>

                            <div className="flex flex-wrap items-center gap-4 pt-2">
                                {authenticated ? (
                                    <Link
                                        href="/chat"
                                        className={`inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition ${accent.bg} ${accent.bgHover}`}
                                    >
                                        Vào khung chat ngay
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href="/register"
                                            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-500"
                                        >
                                            Bắt đầu miễn phí
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                        <Link
                                            href="/login"
                                            className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                                        >
                                            Tôi đã có tài khoản
                                        </Link>
                                    </>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-4 sm:grid-cols-3">
                                {[
                                    'Nhắn tin 1-1 & Nhóm',
                                    'Báo Online & Đang gõ',
                                    'Trả lời & Thu hồi tin',
                                    'Upload & Preset Avatar',
                                    '6 màu chủ đề + Dark/Light',
                                    'Đăng nhập bằng @username',
                                ].map((feature) => (
                                    <div
                                        key={feature}
                                        className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400"
                                    >
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                                        <span>{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="lg:col-span-5">
                            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900/90">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                                    <div className="flex items-center gap-3">
                                        <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-lg">
                                            🦊
                                            <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold">Nhóm Kỹ Thuật Rust</p>
                                            <p className="text-xs text-emerald-500">● 4 thành viên đang online</p>
                                        </div>
                                    </div>
                                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                        Live WebSocket
                                    </span>
                                </div>

                                <div className="space-y-4 py-5 text-sm">
                                    <div className="flex items-start gap-2.5">
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-xs font-bold text-white">
                                            LA
                                        </div>
                                        <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-2.5 dark:bg-slate-800">
                                            <p className="text-xs font-semibold text-rose-500">Lan Anh · @lan_anh</p>
                                            <p className="mt-0.5 text-slate-700 dark:text-slate-200">
                                                Mọi người thử tính năng chọn màu chủ đề mới trên Riggo Chat chưa? Mượt
                                                cực kỳ luôn! 🎨
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex justify-end">
                                        <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-indigo-600 px-4 py-2.5 text-white shadow-sm">
                                            <p>
                                                Mình vừa đổi sang màu Ngọc lục bảo với trạng thái 🚀 Đang code Rust!
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                        <span className="inline-flex gap-1">
                                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500" />
                                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:150ms]" />
                                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:300ms]" />
                                        </span>
                                        <span>Minh Khôi đang nhập tin nhắn...</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            {
                                icon: Zap,
                                title: 'Phát sóng tức thì',
                                desc: 'Tin nhắn, thu hồi tin và bộ đếm chưa đọc đồng bộ ngay lập tức qua Laravel Reverb.',
                            },
                            {
                                icon: Users,
                                title: 'Chat 1-1 & Phòng nhóm',
                                desc: 'Tạo hội thoại riêng không trùng lặp hoặc lập nhóm nhiều thành viên chỉ với vài cú nhấp.',
                            },
                            {
                                icon: Palette,
                                title: 'Cá nhân hóa sâu',
                                desc: 'Tùy chỉnh @username, tải ảnh đại diện hoặc chọn nhân vật, dòng trạng thái và màu chủ đề.',
                            },
                            {
                                icon: ShieldCheck,
                                title: 'Bảo mật & Phân quyền',
                                desc: 'Xác thực phiên an toàn, mã hóa lịch sử trang, chống dò mật khẩu và kiểm soát kênh riêng tư.',
                            },
                        ].map(({ icon: Icon, title, desc }) => (
                            <div
                                key={title}
                                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/90 dark:bg-slate-900/60"
                            >
                                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <h3 className="font-semibold">{title}</h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                    {desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </main>
            </div>
        </>
    );
}
