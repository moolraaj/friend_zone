import GuestFooter from '@/Components/GuestFooter';
import GuestHeader from '@/Components/GuestHeader';
import InputError from '@/Components/InputError';
import PasswordInput from '@/Components/PasswordInput';
import { Head, Link, useForm } from '@inertiajs/react';

const inputClass =
    'mt-1 block w-full rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-white px-[18px] py-2 text-sm text-[#111827] placeholder-gray-400 focus:border-[rgb(128_128_128_/_23%)] focus:outline-none focus:ring-0';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('login'), {
            onSuccess: () => reset('password'),
        });
    };

    return (
        <div className="flex min-h-screen flex-col justify-between bg-[#fafafa]">
            <Head title="Sign In — Friend Zone" />

            <GuestHeader />

            <main className="flex flex-1 items-center justify-center py-10">
                <div className="w-full max-w-[1500px] px-[18px]">
                    <div className="mx-auto max-w-[600px] rounded-[6px] border border-[rgb(128_128_128_/_23%)] bg-white p-7 shadow-sm sm:p-9">
                        <div className="mb-5">
                            <h1 className="font-heading text-xl font-bold uppercase tracking-wide text-[#6366F1]">
                                Sign In
                            </h1>
                            <p className="mt-1 text-xs text-[#111827]">
                                Welcome back to Friend Zone.
                            </p>
                        </div>

                    {status && (
                        <div className="mb-4 rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                            {status}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-[#111827]"
                            >
                                Your email
                            </label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={data.email}
                                autoComplete="username"
                                autoFocus
                                onChange={(e) => setData('email', e.target.value)}
                                className={inputClass}
                                required
                            />
                            <InputError message={errors.email} className="mt-1" />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium text-[#111827]"
                            >
                                Password
                            </label>
                            <PasswordInput
                                id="password"
                                name="password"
                                value={data.password}
                                autoComplete="current-password"
                                onChange={(e) => setData('password', e.target.value)}
                                required
                            />
                            <InputError message={errors.password} className="mt-1" />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <label className="flex cursor-pointer items-center gap-2">
                                <input
                                    type="checkbox"
                                    name="remember"
                                    checked={data.remember}
                                    onChange={(e) =>
                                        setData('remember', e.target.checked)
                                    }
                                    className="h-4 w-4 rounded-[2px] border border-[rgb(128_128_128_/_23%)] text-[#111827] focus:ring-[#6366F1]"
                                />
                                <span className="text-sm text-[#111827]">
                                    Remember me
                                </span>
                            </label>

                            {canResetPassword && (
                                <Link
                                    href={route('password.request')}
                                    className="text-sm font-medium text-[#111827] hover:underline"
                                >
                                    Forgot password?
                                </Link>
                            )}
                        </div>

                        <div className="space-y-3 pt-2">
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full rounded-[4px] bg-[#6366F1] px-7 py-2.5 text-base font-semibold uppercase tracking-wide text-[#fff] transition hover:bg-[#4F46E5] disabled:opacity-50"
                            >
                                {processing ? 'Signing in...' : 'Sign In'}
                            </button>

                            <p className="text-center text-sm text-[#111827]">
                                New user?{' '}
                                <Link
                                    href={route('register')}
                                    className="font-semibold text-[#111827] hover:underline"
                                >
                                    Create an account
                                </Link>
                            </p>
                        </div>
                    </form>
                    </div>
                </div>
            </main>

            <GuestFooter />
        </div>
    );
}
