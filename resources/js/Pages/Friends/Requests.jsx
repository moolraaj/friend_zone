import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Requests({
    incomingRequests = [],
    sentRequests = [],
    friends = [],
}) {
    const handleAccept = (requestId) => {
        router.post(route('friends.accept', requestId), {}, { preserveScroll: true });
    };

    const handleDecline = (requestId) => {
        router.post(route('friends.decline', requestId), {}, { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="font-heading text-xl font-bold uppercase tracking-wide text-[#6366F1]">
                            Friend Requests
                        </h2>
                        <p className="text-xs text-[#111827]">
                            Manage incoming friend requests, sent requests, and your connections.
                        </p>
                    </div>
                    <Link
                        href={route('home')}
                        className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#fff]"
                    >
                        ← Back to Feed
                    </Link>
                </div>
            }
        >
            <Head title="Friend Requests" />

            <div className="py-8">
                <div className="mx-auto max-w-[1500px] space-y-6 px-[18px]">
                    {/* Incoming Pending Requests */}
                    <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                        <div className="flex items-center justify-between">
                            <h3 className="font-heading text-base font-bold uppercase text-[#6366F1]">
                                Incoming Requests ({incomingRequests.length})
                            </h3>
                        </div>

                        {incomingRequests.length === 0 ? (
                            <p className="mt-3 text-sm text-[#111827]">
                                No pending friend requests right now.
                            </p>
                        ) : (
                            <div className="mt-4 divide-y divide-[rgb(128_128_128_/_23%)]">
                                {incomingRequests.map((req) => (
                                    <div
                                        key={req.id}
                                        className="flex flex-wrap items-center justify-between gap-4 py-3.5"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgb(128_128_128_/_23%)] bg-[#6366F1]/25 text-base font-bold text-[#111827]">
                                                {req.sender.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-[#111827]">
                                                    {req.sender.name}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {req.sender.email} • {req.created_at}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => handleAccept(req.id)}
                                                className="rounded-[3px] bg-[#6366F1] px-4 py-1.5 text-xs font-semibold text-[#fff] hover:bg-[#4F46E5]"
                                            >
                                                Accept
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDecline(req.id)}
                                                className="rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-white px-4 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#fff]"
                                            >
                                                Decline
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                        {/* Sent Requests */}
                        <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                            <h3 className="font-heading text-base font-bold uppercase text-[#6366F1]">
                                Sent Requests ({sentRequests.length})
                            </h3>
                            {sentRequests.length === 0 ? (
                                <p className="mt-3 text-sm text-[#111827]">
                                    You haven&apos;t sent any pending requests.
                                </p>
                            ) : (
                                <div className="mt-4 divide-y divide-[rgb(128_128_128_/_23%)]">
                                    {sentRequests.map((req) => (
                                        <div
                                            key={req.id}
                                            className="flex items-center justify-between gap-3 py-3"
                                        >
                                            <div>
                                                <div className="text-sm font-bold text-[#111827]">
                                                    {req.receiver.name}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    Sent {req.created_at}
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                disabled
                                                className="cursor-not-allowed rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-500"
                                            >
                                                Sent
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Connected Friends */}
                        <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                            <h3 className="font-heading text-base font-bold uppercase text-[#6366F1]">
                                Connected Friends ({friends.length})
                            </h3>
                            {friends.length === 0 ? (
                                <p className="mt-3 text-sm text-[#111827]">
                                    No connections yet. Click Connect on members from the feed!
                                </p>
                            ) : (
                                <div className="mt-4 divide-y divide-[rgb(128_128_128_/_23%)]">
                                    {friends.map((friend) => (
                                        <div
                                            key={friend.id}
                                            className="flex items-center justify-between gap-3 py-3"
                                        >
                                            <div>
                                                <div className="text-sm font-bold text-[#111827]">
                                                    {friend.name}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {friend.email}
                                                    {friend.phone ? ` • ${friend.phone}` : ''}
                                                </div>
                                                <div className="text-[11px] text-gray-400">
                                                    Connected {friend.connected_at}
                                                </div>
                                            </div>
                                            <span className="text-xs font-semibold text-emerald-600">
                                                Friends
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
