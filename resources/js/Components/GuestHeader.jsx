import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function GuestHeader() {
    return (
        <header className="sticky top-0 z-30 border-b border-[rgb(128_128_128_/_23%)] bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-[18px] py-3">
                <Link href="/" className="shrink-0">
                    <ApplicationLogo />
                </Link>

                <nav className="flex items-center gap-2.5 text-xs font-semibold sm:text-sm">
                    <Link
                        href={route('login')}
                        className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white px-4 py-2 text-[#111827] transition hover:bg-[#fff]"
                    >
                        Sign in
                    </Link>
                    <Link
                        href={route('register')}
                        className="rounded-[4px] bg-[#6366F1] px-4 py-2 text-[#fff] transition hover:bg-[#4F46E5]"
                    >
                        Create Account
                    </Link>
                </nav>
            </div>
        </header>
    );
}
