import { Form, Head, Link } from '@inertiajs/react';
import { ArrowRight, KeyRound, MessageSquareText, UserCheck } from 'lucide-react';
import { useThemeSync } from '../../components/ThemeSync';

export default function Login() {
    useThemeSync('dark');

    return (
        <>
            <Head title="Đăng nhập — Riggo Chat" />

            <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                <div className="mx-auto w-full max-w-md">
                    <div className="mb-8 text-center">
                        <Link href="/" className="inline-flex items-center gap-2.5">
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
                                <MessageSquareText className="h-5 w-5" />
                            </div>
                            <span className="text-xl font-bold tracking-tight">Riggo Chat</span>
                        </Link>
                        <h1 className="mt-5 text-2xl font-bold tracking-tight">Chào mừng bạn quay lại</h1>
                        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                            Đăng nhập bằng địa chỉ email hoặc tên định danh{' '}
                            <code className="rounded bg-slate-200/80 px-1.5 py-0.5 text-xs dark:bg-slate-800">
                                @username
                            </code>
                        </p>
                    </div>

                    <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                        <Form action="/login" method="post" className="space-y-5">
                            {({ errors, processing }) => (
                                <>
                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                                        >
                                            Email hoặc @username
                                        </label>
                                        <div className="relative">
                                            <UserCheck className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <input
                                                id="email"
                                                name="email"
                                                type="text"
                                                required
                                                autoFocus
                                                autoComplete="username"
                                                placeholder="ban@example.com hoặc @minh_dev"
                                                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pr-4 pl-10 text-sm transition outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-800/80 dark:focus:bg-slate-800"
                                            />
                                        </div>
                                        {errors.email && (
                                            <p className="mt-1.5 text-xs font-medium text-rose-500">{errors.email}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="password"
                                            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                                        >
                                            Mật khẩu
                                        </label>
                                        <div className="relative">
                                            <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <input
                                                id="password"
                                                name="password"
                                                type="password"
                                                required
                                                autoComplete="current-password"
                                                placeholder="••••••••"
                                                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pr-4 pl-10 text-sm transition outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-800/80 dark:focus:bg-slate-800"
                                            />
                                        </div>
                                        {errors.password && (
                                            <p className="mt-1.5 text-xs font-medium text-rose-500">
                                                {errors.password}
                                            </p>
                                        )}
                                    </div>

                                    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600 dark:text-slate-400">
                                        <input
                                            type="checkbox"
                                            name="remember"
                                            defaultChecked
                                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                                        />
                                        <span>Ghi nhớ đăng nhập trên thiết bị này</span>
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:bg-indigo-500 disabled:opacity-60"
                                    >
                                        {processing ? 'Đang đăng nhập...' : 'Đăng nhập vào Riggo Chat'}
                                        <ArrowRight className="h-4 w-4" />
                                    </button>
                                </>
                            )}
                        </Form>

                        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
                            Chưa có tài khoản?{' '}
                            <Link
                                href="/register"
                                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                            >
                                Đăng ký & cá nhân hóa ngay
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
