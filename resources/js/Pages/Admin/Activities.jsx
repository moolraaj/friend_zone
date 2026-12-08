import ConfirmModal from '@/Components/ConfirmModal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Activities({
    stats,
    activities = [],
    users = [],
    posts = [],
}) {
    const [deleteTargetId, setDeleteTargetId] = useState(null);

    const confirmDeletePost = () => {
        if (!deleteTargetId) return;
        router.delete(route('posts.destroy', deleteTargetId), {
            preserveScroll: true,
            onFinish: () => setDeleteTargetId(null),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="font-heading text-xl font-bold uppercase tracking-wide text-[#0ea5e9]">
                            Admin Activity Monitor
                        </h2>
                        <p className="text-xs text-[#222222]">
                            All user registrations, posts, likes, and comments in one place.
                        </p>
                    </div>
                    <Link
                        href="/"
                        className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white px-4 py-2 text-xs font-semibold text-[#222222] hover:bg-gray-50"
                    >
                        ← Back to Feed
                    </Link>
                </div>
            }
        >
            <Head title="Admin Activities" />

            <div className="py-8">
                <div className="mx-auto max-w-[1500px] space-y-6 px-[18px]">
                    {/* Summary Cards */}
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-5">
                            <div className="text-xs font-semibold uppercase text-gray-500">
                                Total Users
                            </div>
                            <div className="mt-1 font-heading text-3xl font-bold text-[#0ea5e9]">
                                {stats.users}
                            </div>
                        </div>
                        <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-5">
                            <div className="text-xs font-semibold uppercase text-gray-500">
                                Total Posts
                            </div>
                            <div className="mt-1 font-heading text-3xl font-bold text-[#0ea5e9]">
                                {stats.posts}
                            </div>
                        </div>
                        <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-5">
                            <div className="text-xs font-semibold uppercase text-gray-500">
                                Total Likes
                            </div>
                            <div className="mt-1 font-heading text-3xl font-bold text-[#0ea5e9]">
                                {stats.likes}
                            </div>
                        </div>
                        <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-5">
                            <div className="text-xs font-semibold uppercase text-gray-500">
                                Total Comments
                            </div>
                            <div className="mt-1 font-heading text-3xl font-bold text-[#0ea5e9]">
                                {stats.comments}
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                        {/* Recent Activity Log */}
                        <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                            <h3 className="font-heading text-base font-bold uppercase text-[#0ea5e9]">
                                Recent Activities
                            </h3>
                            {activities.length === 0 ? (
                                <p className="mt-3 text-sm text-[#222222]">No activities yet.</p>
                            ) : (
                                <div className="mt-4 divide-y divide-[rgb(128_128_128_/_23%)]">
                                    {activities.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-start justify-between gap-3 py-3 text-sm"
                                        >
                                            <div>
                                                <span className="mr-2 rounded-[3px] border border-[rgb(128_128_128_/_23%)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#0ea5e9]">
                                                    {item.type}
                                                </span>
                                                <span className="font-semibold text-[#222222]">
                                                    {item.actor}
                                                </span>{' '}
                                                <span className="text-[#222222]">
                                                    — {item.description}
                                                </span>
                                            </div>
                                            <span className="shrink-0 text-xs text-gray-400">
                                                {item.time_ago}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* All Registered Users */}
                        <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                            <h3 className="font-heading text-base font-bold uppercase text-[#0ea5e9]">
                                Registered Users
                            </h3>
                            <div className="mt-4 overflow-x-auto">
                                <table className="min-w-full divide-y divide-[rgb(128_128_128_/_23%)] text-sm">
                                    <thead>
                                        <tr className="text-left text-xs uppercase text-gray-500">
                                            <th className="py-2 pr-3">Name</th>
                                            <th className="py-2 pr-3">Contact</th>
                                            <th className="py-2 pr-3">Role</th>
                                            <th className="py-2">Posts</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[rgb(128_128_128_/_23%)]">
                                        {users.map((u) => (
                                            <tr key={u.id}>
                                                <td className="py-2.5 pr-3 font-semibold text-[#222222]">
                                                    {u.name}
                                                </td>
                                                <td className="py-2.5 pr-3 text-xs text-[#222222]">
                                                    <div>{u.email}</div>
                                                    {u.phone && (
                                                        <div className="text-gray-500">{u.phone}</div>
                                                    )}
                                                </td>
                                                <td className="py-2.5 pr-3">
                                                    <span className="rounded-[3px] border border-[rgb(128_128_128_/_23%)] px-2 py-0.5 text-[10px] font-bold uppercase text-[#0ea5e9]">
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td className="py-2.5 text-[#222222]">
                                                    {u.posts_count}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* All Posts Moderation Table */}
                    <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                        <h3 className="font-heading text-base font-bold uppercase text-[#0ea5e9]">
                            All Posts Moderation
                        </h3>
                        <div className="mt-4 overflow-x-auto">
                            <table className="min-w-full divide-y divide-[rgb(128_128_128_/_23%)] text-sm">
                                <thead>
                                    <tr className="text-left text-xs uppercase text-gray-500">
                                        <th className="py-2 pr-4">Author</th>
                                        <th className="py-2 pr-4">Caption</th>
                                        <th className="py-2 pr-4">Likes</th>
                                        <th className="py-2 pr-4">Comments</th>
                                        <th className="py-2 pr-4">Posted</th>
                                        <th className="py-2">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[rgb(128_128_128_/_23%)]">
                                    {posts.map((p) => (
                                        <tr key={p.id}>
                                            <td className="py-2.5 pr-4 font-semibold text-[#222222]">
                                                {p.author}
                                            </td>
                                            <td className="max-w-md truncate py-2.5 pr-4 text-[#222222]">
                                                {p.caption || '(Photo post)'}
                                            </td>
                                            <td className="py-2.5 pr-4 text-[#222222]">
                                                {p.likes_count}
                                            </td>
                                            <td className="py-2.5 pr-4 text-[#222222]">
                                                {p.comments_count}
                                            </td>
                                            <td className="py-2.5 pr-4 text-xs text-gray-500">
                                                {p.created_at}
                                            </td>
                                            <td className="py-2.5">
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTargetId(p.id)}
                                                    className="text-xs font-semibold text-red-600 hover:underline"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            <ConfirmModal
                open={Boolean(deleteTargetId)}
                title="Delete Post"
                message="Are you sure you want to delete this post as Admin?"
                confirmText="Delete"
                danger
                onConfirm={confirmDeletePost}
                onCancel={() => setDeleteTargetId(null)}
            />
        </AuthenticatedLayout>
    );
}
