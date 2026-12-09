import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Dashboard() {
    const { auth } = usePage().props;
    const user = auth.user;
    const role = auth.roles?.[0] ?? 'user';
    const isAdmin = role === 'admin';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="font-heading text-xl font-bold uppercase text-[#6366F1]">
                        {isAdmin ? 'Admin Profile' : 'My Profile'}
                    </h2>
                </div>
            }
        >
            <Head title="Profile" />

            <div className="py-10">
                <div className="mx-auto grid max-w-[1500px] gap-6 px-[18px] lg:grid-cols-3">
                    {/* Profile Card */}
                    <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[rgb(128_128_128_/_23%)] bg-[#6366F1]/25 text-2xl font-bold text-[#111827]">
                                {user.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h3 className="font-heading text-lg font-bold text-[#6366F1]">
                                    {user.name}
                                </h3>
                                <p className="text-sm text-[#111827]">{user.email}</p>
                                {user.phone && (
                                    <p className="text-xs text-gray-500">{user.phone}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6 lg:col-span-2">
                        <h3 className="font-heading text-lg font-bold text-[#6366F1]">
                            Welcome, {user.name}
                        </h3>
                        <p className="mt-2 text-sm text-[#111827]">
                            {isAdmin
                                ? 'You are logged in as Admin. You can view all user activities and moderate posts.'
                                : 'You are logged in as a standard user. Share photos, like posts, and comment on the public feed.'}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-3">
                            <Link
                                href={route('home')}
                                className="rounded-[4px] bg-[#6366F1] px-5 py-2 text-sm font-semibold text-[#fff] hover:bg-[#4F46E5]"
                            >
                                Go to Instagram Feed
                            </Link>
                            {isAdmin && (
                                <Link
                                    href={route('admin.activities')}
                                    className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white px-5 py-2 text-sm font-semibold text-[#111827] hover:bg-[#6366F1]/5"
                                >
                                    Open Admin Activities
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
