import ConfirmModal from '@/Components/ConfirmModal';
import PasswordInput from '@/Components/PasswordInput';
import Toaster from '@/Components/Toaster';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

function ExpandableAdminCaption({ html, text }) {
    const contentRef = useRef(null);
    const [expanded, setExpanded] = useState(false);
    const [isOverflowing, setIsOverflowing] = useState(false);

    useEffect(() => {
        const el = contentRef.current;
        if (!el) return;
        setExpanded(false);
        setIsOverflowing(el.scrollHeight > el.clientHeight + 2);
    }, [html, text]);

    if (!html && !text) return null;

    return (
        <div className="mt-1.5">
            {html ? (
                <div
                    ref={contentRef}
                    className={`text-sm leading-relaxed text-[#111827] [&_ul]:list-disc [&_ul]:pl-5 ${
                        expanded ? '' : 'line-clamp-[10]'
                    }`}
                    dangerouslySetInnerHTML={{ __html: html }}
                />
            ) : (
                <p
                    ref={contentRef}
                    className={`text-sm leading-relaxed text-[#111827] ${
                        expanded ? '' : 'line-clamp-[10]'
                    }`}
                >
                    {text}
                </p>
            )}
            {(isOverflowing || expanded) && (
                <button
                    type="button"
                    onClick={() => setExpanded((prev) => !prev)}
                    className="mt-1 text-xs font-semibold text-[#6366F1] underline hover:text-[#4F46E5]"
                >
                    {expanded ? 'Show less' : 'Read more'}
                </button>
            )}
        </div>
    );
}

const PAGE_LIMIT = 18;

function PaginationBar({ totalItems, currentPage, onPageChange }) {
    const totalPages = Math.ceil(totalItems / PAGE_LIMIT);
    if (totalItems <= PAGE_LIMIT) return null;

    const start = (currentPage - 1) * PAGE_LIMIT + 1;
    const end = Math.min(currentPage * PAGE_LIMIT, totalItems);

    return (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[rgb(128_128_128_/_23%)] pt-4 text-xs text-gray-500">
            <span>
                Showing <strong className="text-[#111827]">{start}–{end}</strong> of{' '}
                <strong className="text-[#111827]">{totalItems}</strong>
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
                <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => onPageChange(currentPage - 1)}
                    className="rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-white px-2.5 py-1 font-semibold text-[#111827] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Prev
                </button>
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                    <button
                        key={page}
                        type="button"
                        onClick={() => onPageChange(page)}
                        className={`rounded-[3px] px-2.5 py-1 font-semibold transition ${
                            currentPage === page
                                ? 'bg-[#6366F1] text-[#fff]'
                                : 'border border-[rgb(128_128_128_/_23%)] bg-white text-[#111827] hover:bg-gray-50'
                        }`}
                    >
                        {page}
                    </button>
                ))}
                <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                    className="rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-white px-2.5 py-1 font-semibold text-[#111827] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Next
                </button>
            </div>
        </div>
    );
}

export default function Activities({
    initialTab = 'dashboard',
    stats,
    activities = [],
    users = [],
    posts = [],
}) {
    const { auth, flash } = usePage().props;
    const adminUser = auth?.user;

    const [activeTab, setActiveTab] = useState(initialTab);
    const [searchQuery, setSearchQuery] = useState('');
    const [toasts, setToasts] = useState([]);
    const [deleteTargetId, setDeleteTargetId] = useState(null);
    const [banTargetUser, setBanTargetUser] = useState(null);
    const [logoutModalOpen, setLogoutModalOpen] = useState(false);
    const [viewingUserContent, setViewingUserContent] = useState(null);
    const [userContentFilter, setUserContentFilter] = useState('all');
    const [viewingPostItem, setViewingPostItem] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        setActiveTab(initialTab);
        setCurrentPage(1);
    }, [initialTab]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, activeTab]);

    const showToast = useCallback((message, type = 'success') => {
        if (!message) return;
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        setToasts((prev) => [...prev, { id, message, type }]);
    }, []);

    const dismissToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    useEffect(() => {
        if (flash?.success) showToast(flash.success, 'success');
        if (flash?.error) showToast(flash.error, 'error');
    }, [flash, showToast]);

    const tabRouteMap = {
        dashboard: 'admin.panel',
        users: 'admin.users',
        posts: 'admin.posts',
        stories: 'admin.stories',
        settings: 'admin.settings',
    };

    const navigateTab = (tab) => {
        const routeName = tabRouteMap[tab] || 'admin.panel';
        router.visit(route(routeName), { preserveScroll: true });
    };

    const confirmDeletePost = () => {
        if (!deleteTargetId) return;
        router.delete(route('posts.destroy', deleteTargetId), {
            preserveScroll: true,
            onFinish: () => setDeleteTargetId(null),
        });
    };

    const confirmToggleBan = () => {
        if (!banTargetUser) return;
        router.post(
            route('admin.users.toggleBan', banTargetUser.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setBanTargetUser(null),
            }
        );
    };

    const confirmLogout = () => {
        router.post(route('logout'), {}, { onFinish: () => setLogoutModalOpen(false) });
    };

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitPasswordUpdate = (e) => {
        e.preventDefault();
        passwordForm.put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => {
                passwordForm.reset();
                showToast('Password updated successfully!');
            },
        });
    };

    const query = searchQuery.trim().toLowerCase();

    const filteredUsers = query
        ? users.filter(
              (u) =>
                  u.name.toLowerCase().includes(query) ||
                  u.email.toLowerCase().includes(query) ||
                  (u.phone && u.phone.toLowerCase().includes(query))
          )
        : users;

    const regularPosts = posts.filter((p) => p.post_type !== 'story');
    const storyItems = posts.filter((p) => p.post_type === 'story');

    const filteredPosts = query
        ? regularPosts.filter(
              (p) =>
                  p.author.toLowerCase().includes(query) ||
                  (p.heading && p.heading.toLowerCase().includes(query)) ||
                  (p.caption && p.caption.toLowerCase().includes(query))
          )
        : regularPosts;

    const filteredStories = query
        ? storyItems.filter(
              (s) =>
                  s.author.toLowerCase().includes(query) ||
                  (s.heading && s.heading.toLowerCase().includes(query)) ||
                  (s.caption && s.caption.toLowerCase().includes(query))
          )
        : storyItems;

    const filteredActivities = query
        ? activities.filter(
              (a) =>
                  a.actor.toLowerCase().includes(query) ||
                  a.description.toLowerCase().includes(query) ||
                  a.type.toLowerCase().includes(query)
          )
        : activities;

    const paginate = (items) => {
        const start = (currentPage - 1) * PAGE_LIMIT;
        return items.slice(start, start + PAGE_LIMIT);
    };

    const pagedActivities = paginate(filteredActivities);
    const pagedUsers = paginate(filteredUsers);
    const pagedPosts = paginate(filteredPosts);
    const pagedStories = paginate(filteredStories);

    return (
        <div className="flex min-h-screen flex-col justify-between bg-white pb-16 text-[#111827] lg:h-screen lg:overflow-hidden lg:pb-0">
            <Head title="Admin Panel" />

            {/* Top Header with Search Bar */}
            <header className="sticky top-0 z-30 shrink-0 border-b border-[rgb(128_128_128_/_23%)] bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3 px-[18px] py-3">
                    <Link
                        href={route('admin.panel')}
                        className="flex shrink-0 items-center gap-2.5 lg:w-[220px]"
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#6366F1] p-[2px] text-[#fff]">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4.5 w-4.5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                                />
                            </svg>
                        </span>
                        <span className="font-heading text-xl font-extrabold tracking-tight text-[#6366F1]">
                            Friend Zone
                        </span>
                    </Link>

                    {/* Desktop Search Bar */}
                    <div className="hidden flex-1 px-4 md:block">
                        <div className="relative">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
                                />
                            </svg>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search users, posts, stories, or activities..."
                                className="w-full rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-gray-50/70 py-0 pl-9 pr-9 text-sm leading-[2.25rem] text-[#111827] placeholder-gray-400 focus:border-[rgb(128_128_128_/_23%)] focus:bg-white focus:outline-none focus:ring-0"
                            />
                            {searchQuery.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    aria-label="Clear search"
                                    className="absolute right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-sm font-bold text-gray-500 transition hover:bg-gray-200 hover:text-[#111827]"
                                >
                                    ×
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            title="Refresh site"
                            aria-label="Refresh site"
                            className="group flex h-8 w-8 items-center justify-center rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white text-[#6366F1] transition hover:bg-[#6366F1]/10"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4.5 w-4.5 transition-transform duration-300 group-hover:rotate-90 group-active:rotate-180"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                />
                            </svg>
                        </button>
                        <a
                            href="/"
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111827] transition hover:bg-gray-50"
                        >
                            View Feed
                        </a>
                        <div className="hidden items-center gap-2 rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-[#6366F1]/10 px-3 py-1.5 text-xs font-bold text-[#6366F1] sm:flex">
                            <span>ADMIN</span>
                            {adminUser?.name && (
                                <span className="text-[#111827]">• {adminUser.name}</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Mobile Search Bar */}
                <div className="border-t border-[rgb(128_128_128_/_23%)] bg-white px-[18px] py-2 md:hidden">
                    <div className="relative">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
                            />
                        </svg>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search users, posts, stories..."
                            className="w-full rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-gray-50/70 py-0 pl-9 pr-9 text-sm leading-[2.25rem] text-[#111827] placeholder-gray-400 focus:border-[rgb(128_128_128_/_23%)] focus:bg-white focus:outline-none focus:ring-0"
                        />
                        {searchQuery.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                aria-label="Clear search"
                                className="absolute right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-sm font-bold text-gray-500 transition hover:bg-gray-200 hover:text-[#111827]"
                            >
                                ×
                            </button>
                        )}
                    </div>
                </div>
            </header>

            {/* Main 2-Column Admin Layout */}
            <div className="mx-auto flex w-full max-w-[1500px] flex-1 px-[18px] lg:min-h-0 lg:overflow-hidden">
                {/* Left Sidebar */}
                <aside className="hidden w-[220px] shrink-0 flex-col justify-between border-r border-[rgb(128_128_128_/_23%)] py-6 pr-5 lg:flex lg:overflow-y-auto">
                    <nav className="space-y-1.5">
                        <button
                            type="button"
                            onClick={() => navigateTab('dashboard')}
                            className={`flex w-full items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-left text-sm transition ${
                                activeTab === 'dashboard'
                                    ? 'bg-[#6366F1]/20 font-bold text-[#111827]'
                                    : 'font-medium text-[#111827] hover:bg-gray-100'
                            }`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                            </svg>
                            <span>Dashboard</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => navigateTab('users')}
                            className={`flex w-full items-center justify-between rounded-[4px] px-3 py-2.5 text-left text-sm transition ${
                                activeTab === 'users'
                                    ? 'bg-[#6366F1]/20 font-bold text-[#111827]'
                                    : 'font-medium text-[#111827] hover:bg-gray-100'
                            }`}
                        >
                            <span className="flex items-center gap-3.5">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                                </svg>
                                <span>All Users</span>
                            </span>
                            <span className="rounded-full bg-[#6366F1]/20 px-2 py-0.5 text-[11px] font-bold text-[#111827]">
                                {stats.users}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => navigateTab('posts')}
                            className={`flex w-full items-center justify-between rounded-[4px] px-3 py-2.5 text-left text-sm transition ${
                                activeTab === 'posts'
                                    ? 'bg-[#6366F1]/20 font-bold text-[#111827]'
                                    : 'font-medium text-[#111827] hover:bg-gray-100'
                            }`}
                        >
                            <span className="flex items-center gap-3.5">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                                </svg>
                                <span>All Posts</span>
                            </span>
                            <span className="rounded-full bg-[#6366F1]/20 px-2 py-0.5 text-[11px] font-bold text-[#111827]">
                                {stats.posts}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => navigateTab('stories')}
                            className={`flex w-full items-center justify-between rounded-[4px] px-3 py-2.5 text-left text-sm transition ${
                                activeTab === 'stories'
                                    ? 'bg-[#6366F1]/20 font-bold text-[#111827]'
                                    : 'font-medium text-[#111827] hover:bg-gray-100'
                            }`}
                        >
                            <span className="flex items-center gap-3.5">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
                                </svg>
                                <span>All Stories</span>
                            </span>
                            <span className="rounded-full bg-[#6366F1]/20 px-2 py-0.5 text-[11px] font-bold text-[#111827]">
                                {stats.stories ?? 0}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => navigateTab('settings')}
                            className={`flex w-full items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-left text-sm transition ${
                                activeTab === 'settings'
                                    ? 'bg-[#6366F1]/20 font-bold text-[#111827]'
                                    : 'font-medium text-[#111827] hover:bg-gray-100'
                            }`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span>Settings</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setLogoutModalOpen(true)}
                            className="flex w-full items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                            </svg>
                            <span>Log out</span>
                        </button>
                    </nav>
                </aside>

                {/* Scrollable Main Content */}
                <main className="min-w-0 flex-1 py-6 lg:h-full lg:overflow-y-auto lg:pl-6">
                    <div className="space-y-6">
                        {/* TAB: DASHBOARD */}
                        {activeTab === 'dashboard' && (
                            <>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h1 className="font-heading text-xl font-bold uppercase text-[#6366F1]">
                                            Admin Dashboard
                                        </h1>
                                        <p className="text-xs text-gray-500">
                                            Overview of all users, posts, stories, likes, shares, and dislikes.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {[
                                        { label: 'All Users', value: stats.users, tab: 'users' },
                                        { label: 'All Posts', value: stats.posts, tab: 'posts' },
                                        { label: 'All Stories', value: stats.stories ?? 0, tab: 'stories' },
                                        { label: 'All Likes', value: stats.likes },
                                        { label: 'All Shares', value: stats.shares ?? 0 },
                                        { label: 'All Dislikes', value: stats.dislikes ?? 0 },
                                    ].map((card) => (
                                        <div
                                            key={card.label}
                                            onClick={() => card.tab && navigateTab(card.tab)}
                                            className={`rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-5 ${
                                                card.tab ? 'cursor-pointer transition hover:bg-gray-50' : ''
                                            }`}
                                        >
                                            <div className="text-xs font-semibold uppercase text-gray-500">
                                                {card.label}
                                            </div>
                                            <div className="mt-1 font-heading text-3xl font-bold text-[#6366F1]">
                                                {card.value}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className="font-heading text-base font-bold uppercase text-[#6366F1]">
                                            Recent Activities ({filteredActivities.length})
                                        </h3>
                                        <span className="rounded-[3px] bg-[#6366F1]/10 px-2.5 py-1 text-[11px] font-semibold text-[#6366F1]">
                                            1-month history retention (auto-cleaned)
                                        </span>
                                    </div>
                                    {filteredActivities.length === 0 ? (
                                        <p className="mt-3 text-sm text-[#111827]">No matching activities.</p>
                                    ) : (
                                        <div className="mt-5 divide-y divide-[rgb(128_128_128_/_23%)]">
                                            {pagedActivities.map((item) => {
                                                const badgeStyle =
                                                    item.type === 'like'
                                                        ? 'bg-red-50 text-red-600'
                                                        : item.type === 'story'
                                                          ? 'bg-pink-50 text-pink-600'
                                                          : item.type === 'comment'
                                                            ? 'bg-amber-50 text-amber-700'
                                                            : item.type === 'friend'
                                                              ? 'bg-emerald-50 text-emerald-700'
                                                              : item.type === 'banned'
                                                                ? 'bg-red-100 text-red-700'
                                                                : 'bg-[#6366F1]/15 text-[#6366F1]';

                                                return (
                                                    <div
                                                        key={item.id}
                                                        className="flex flex-wrap items-start justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                                                    >
                                                        <div className="flex items-start gap-3">
                                                            <span
                                                                className={`mt-0.5 shrink-0 rounded-[3px] px-2 py-0.5 text-[10px] font-bold uppercase ${badgeStyle}`}
                                                            >
                                                                {item.type}
                                                            </span>
                                                            <div>
                                                                <div className="text-sm text-[#111827]">
                                                                    <span className="font-bold text-[#6366F1]">
                                                                        {item.actor}
                                                                    </span>{' '}
                                                                    <span>{item.description}</span>
                                                                </div>
                                                                {item.exact_time && (
                                                                    <div className="mt-0.5 text-[11px] text-gray-400">
                                                                        {item.exact_time}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <span className="shrink-0 text-xs font-medium text-gray-400">
                                                            {item.time_ago}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                    <PaginationBar
                                        totalItems={filteredActivities.length}
                                        currentPage={currentPage}
                                        onPageChange={setCurrentPage}
                                    />
                                </div>
                            </>
                        )}

                        {/* TAB: ALL USERS */}
                        {activeTab === 'users' && (
                            <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                                <h2 className="font-heading text-lg font-bold uppercase text-[#6366F1]">
                                    All Users ({filteredUsers.length})
                                </h2>
                                <div className="mt-4 overflow-x-auto">
                                    <table className="min-w-full divide-y divide-[rgb(128_128_128_/_23%)] text-sm">
                                        <thead>
                                            <tr className="text-left text-xs uppercase text-gray-500">
                                                <th className="py-2 pr-3">Name</th>
                                                <th className="py-2 pr-3">Contact</th>
                                                <th className="py-2 pr-3">Role</th>
                                                <th className="py-2 pr-3">Posts</th>
                                                <th className="py-2 pr-3">Stories</th>
                                                <th className="py-2 pr-3">Status</th>
                                                <th className="py-2 pr-3">Joined</th>
                                                <th className="py-2">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[rgb(128_128_128_/_23%)]">
                                            {pagedUsers.map((u) => (
                                                <tr key={u.id}>
                                                    <td className="py-2.5 pr-3 font-semibold text-[#111827]">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setUserContentFilter('all');
                                                                setViewingUserContent(u);
                                                            }}
                                                            className="text-left font-bold text-[#6366F1] hover:underline"
                                                        >
                                                            {u.name}
                                                        </button>
                                                    </td>
                                                    <td className="py-2.5 pr-3 text-xs text-[#111827]">
                                                        <div>{u.email}</div>
                                                        {u.phone && (
                                                            <div className="text-gray-500">{u.phone}</div>
                                                        )}
                                                    </td>
                                                    <td className="py-2.5 pr-3">
                                                        <span className="rounded-[3px] border border-[rgb(128_128_128_/_23%)] px-2 py-0.5 text-[10px] font-bold uppercase text-[#111827]">
                                                            {u.role}
                                                        </span>
                                                    </td>
                                                    <td className="py-2.5 pr-3 text-[#111827]">
                                                        {u.posts_count}
                                                    </td>
                                                    <td className="py-2.5 pr-3 text-[#111827]">
                                                        {u.stories_count ?? 0}
                                                    </td>
                                                    <td className="py-2.5 pr-3">
                                                        {u.is_banned ? (
                                                            <span className="rounded-[3px] bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase text-red-700">
                                                                Banned
                                                            </span>
                                                        ) : (
                                                            <span className="rounded-[3px] bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                                                                Active
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-2.5 pr-3 text-xs text-gray-500">
                                                        {u.joined_at}
                                                    </td>
                                                    <td className="py-2.5">
                                                        <div className="relative inline-block">
                                                            <select
                                                                aria-label={`Account status for ${u.name}`}
                                                                value={u.is_banned ? 'banned' : 'active'}
                                                                onChange={(e) => {
                                                                    const wantBanned = e.target.value === 'banned';
                                                                    if (wantBanned !== Boolean(u.is_banned)) {
                                                                        setBanTargetUser(u);
                                                                    }
                                                                }}
                                                                className={`appearance-none rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white bg-none py-1.5 pl-3 pr-8 text-xs font-semibold focus:border-[rgb(128_128_128_/_23%)] focus:outline-none focus:ring-0 ${
                                                                    u.is_banned
                                                                        ? 'text-red-600'
                                                                        : 'text-emerald-700'
                                                                }`}
                                                            >
                                                                <option value="active">Active</option>
                                                                <option value="banned">Banned</option>
                                                            </select>
                                                            <svg
                                                                xmlns="http://www.w3.org/2000/svg"
                                                                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500"
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                stroke="currentColor"
                                                                strokeWidth={2}
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                                                                />
                                                            </svg>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <PaginationBar
                                    totalItems={filteredUsers.length}
                                    currentPage={currentPage}
                                    onPageChange={setCurrentPage}
                                />
                            </div>
                        )}

                        {/* TAB: ALL POSTS */}
                        {activeTab === 'posts' && (
                            <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                                <h2 className="font-heading text-lg font-bold uppercase text-[#6366F1]">
                                    All Posts ({filteredPosts.length})
                                </h2>
                                {filteredPosts.length === 0 ? (
                                    <p className="mt-4 text-sm text-gray-500">No posts found.</p>
                                ) : (
                                    <div className="mt-4 overflow-x-auto">
                                        <table className="min-w-full divide-y divide-[rgb(128_128_128_/_23%)] text-sm">
                                            <thead>
                                                <tr className="text-left text-xs uppercase text-gray-500">
                                                    <th className="py-2 pr-4">Author</th>
                                                    <th className="py-2 pr-4">Heading / Caption</th>
                                                    <th className="py-2 pr-4">Likes</th>
                                                    <th className="py-2 pr-4">Dislikes</th>
                                                    <th className="py-2 pr-4">Shares</th>
                                                    <th className="py-2 pr-4">Comments</th>
                                                    <th className="py-2 pr-4">Posted</th>
                                                    <th className="py-2">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[rgb(128_128_128_/_23%)]">
                                                {pagedPosts.map((p) => (
                                                    <tr key={p.id}>
                                                        <td className="py-2.5 pr-4 font-semibold text-[#111827]">
                                                            {p.author}
                                                        </td>
                                                        <td className="max-w-md truncate py-2.5 pr-4 text-[#111827]">
                                                            {p.heading || p.caption || '(Media post)'}
                                                        </td>
                                                        <td className="py-2.5 pr-4 text-[#111827]">
                                                            {p.likes_count}
                                                        </td>
                                                        <td className="py-2.5 pr-4 text-[#111827]">
                                                            {p.dislikes_count ?? 0}
                                                        </td>
                                                        <td className="py-2.5 pr-4 text-[#111827]">
                                                            {p.shares_count ?? 0}
                                                        </td>
                                                        <td className="py-2.5 pr-4 text-[#111827]">
                                                            {p.comments_count}
                                                        </td>
                                                        <td className="py-2.5 pr-4 text-xs text-gray-500">
                                                            {p.created_at}
                                                        </td>
                                                        <td className="py-2.5">
                                                            <div className="flex items-center gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setViewingPostItem(p)}
                                                                    title="View post"
                                                                    aria-label="View post"
                                                                    className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-[#6366F1] text-[#fff] transition hover:bg-[#4F46E5]"
                                                                >
                                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                    </svg>
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setDeleteTargetId(p.id)}
                                                                    title="Delete post"
                                                                    aria-label="Delete post"
                                                                    className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-red-600 text-white transition hover:bg-red-700"
                                                                >
                                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                                <PaginationBar
                                    totalItems={filteredPosts.length}
                                    currentPage={currentPage}
                                    onPageChange={setCurrentPage}
                                />
                            </div>
                        )}

                        {/* TAB: ALL STORIES */}
                        {activeTab === 'stories' && (
                            <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                                <h2 className="font-heading text-lg font-bold uppercase text-[#6366F1]">
                                    All Stories ({filteredStories.length})
                                </h2>
                                {filteredStories.length === 0 ? (
                                    <p className="mt-4 text-sm text-gray-500">No stories found.</p>
                                ) : (
                                    <div className="mt-4 overflow-x-auto">
                                        <table className="min-w-full divide-y divide-[rgb(128_128_128_/_23%)] text-sm">
                                            <thead>
                                                <tr className="text-left text-xs uppercase text-gray-500">
                                                    <th className="py-2 pr-4">Author</th>
                                                    <th className="py-2 pr-4">Title / Description</th>
                                                    <th className="py-2 pr-4">Video</th>
                                                    <th className="py-2 pr-4">Likes</th>
                                                    <th className="py-2 pr-4">Dislikes</th>
                                                    <th className="py-2 pr-4">Shares</th>
                                                    <th className="py-2 pr-4">Posted</th>
                                                    <th className="py-2">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[rgb(128_128_128_/_23%)]">
                                                {pagedStories.map((s) => (
                                                    <tr key={s.id}>
                                                        <td className="py-2.5 pr-4 font-semibold text-[#111827]">
                                                            {s.author}
                                                        </td>
                                                        <td className="max-w-xs truncate py-2.5 pr-4 text-[#111827]">
                                                            {s.heading || s.caption || '(Video story)'}
                                                        </td>
                                                        <td className="py-2.5 pr-4">
                                                            {s.media_url ? (
                                                                <a
                                                                    href={s.media_url}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="text-xs font-semibold text-[#6366F1] underline"
                                                                >
                                                                    Watch Video
                                                                </a>
                                                            ) : (
                                                                <span className="text-xs text-gray-400">—</span>
                                                            )}
                                                        </td>
                                                        <td className="py-2.5 pr-4 text-[#111827]">
                                                            {s.likes_count}
                                                        </td>
                                                        <td className="py-2.5 pr-4 text-[#111827]">
                                                            {s.dislikes_count ?? 0}
                                                        </td>
                                                        <td className="py-2.5 pr-4 text-[#111827]">
                                                            {s.shares_count ?? 0}
                                                        </td>
                                                        <td className="py-2.5 pr-4 text-xs text-gray-500">
                                                            {s.created_at}
                                                        </td>
                                                        <td className="py-2.5">
                                                            <div className="flex items-center gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setViewingPostItem(s)}
                                                                    title="View story"
                                                                    aria-label="View story"
                                                                    className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-[#6366F1] text-[#fff] transition hover:bg-[#4F46E5]"
                                                                >
                                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                    </svg>
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setDeleteTargetId(s.id)}
                                                                    title="Delete story"
                                                                    aria-label="Delete story"
                                                                    className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-red-600 text-white transition hover:bg-red-700"
                                                                >
                                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                                <PaginationBar
                                    totalItems={filteredStories.length}
                                    currentPage={currentPage}
                                    onPageChange={setCurrentPage}
                                />
                            </div>
                        )}

                        {/* TAB: SETTINGS */}
                        {activeTab === 'settings' && (
                            <div className="space-y-5">
                                <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                                    <h2 className="font-heading text-lg font-bold uppercase text-[#6366F1]">
                                        Admin Account Settings
                                    </h2>
                                    <div className="mt-4 space-y-1 text-sm text-[#111827]">
                                        <div>
                                            <span className="font-semibold">Name:</span>{' '}
                                            {adminUser?.name}
                                        </div>
                                        <div>
                                            <span className="font-semibold">Email:</span>{' '}
                                            {adminUser?.email}
                                        </div>
                                    </div>
                                </div>

                                <form
                                    onSubmit={submitPasswordUpdate}
                                    className="space-y-4 rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6"
                                >
                                    <h3 className="font-heading text-base font-bold uppercase text-[#6366F1]">
                                        Update Admin Password
                                    </h3>

                                    <div>
                                        <label className="block font-medium text-[#111827]">
                                            Current Password
                                        </label>
                                        <PasswordInput
                                            id="admin_current_password"
                                            value={passwordForm.data.current_password}
                                            onChange={(e) =>
                                                passwordForm.setData('current_password', e.target.value)
                                            }
                                            className="mt-1"
                                            required
                                        />
                                        {passwordForm.errors.current_password && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {passwordForm.errors.current_password}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block font-medium text-[#111827]">
                                            New Password
                                        </label>
                                        <PasswordInput
                                            id="admin_new_password"
                                            value={passwordForm.data.password}
                                            onChange={(e) =>
                                                passwordForm.setData('password', e.target.value)
                                            }
                                            className="mt-1"
                                            required
                                        />
                                        {passwordForm.errors.password && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {passwordForm.errors.password}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block font-medium text-[#111827]">
                                            Confirm New Password
                                        </label>
                                        <PasswordInput
                                            id="admin_confirm_password"
                                            value={passwordForm.data.password_confirmation}
                                            onChange={(e) =>
                                                passwordForm.setData(
                                                    'password_confirmation',
                                                    e.target.value
                                                )
                                            }
                                            className="mt-1"
                                            required
                                        />
                                    </div>

                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={passwordForm.processing}
                                            className="rounded-[4px] bg-[#6366F1] px-5 py-2 text-sm font-semibold text-[#fff] hover:bg-[#4F46E5] disabled:opacity-50"
                                        >
                                            {passwordForm.processing ? 'Saving...' : 'Update Password'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            <footer className="shrink-0 border-t border-[rgb(128_128_128_/_23%)] bg-white">
                <div className="mx-auto flex max-w-[1500px] items-center justify-center px-[18px] py-4 text-xs text-gray-500">
                    <p className="text-xs text-gray-500">
                        © 2026 <span className="font-semibold text-[#111827]">Friend Zone</span>. All rights reserved.
                    </p>
                </div>
            </footer>

            {/* Mobile Bottom Nav */}
            <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[rgb(128_128_128_/_23%)] bg-white/95 py-2 backdrop-blur lg:hidden">
                {[
                    { key: 'dashboard', label: 'Dashboard' },
                    { key: 'users', label: 'Users' },
                    { key: 'posts', label: 'Posts' },
                    { key: 'stories', label: 'Stories' },
                    { key: 'settings', label: 'Settings' },
                ].map((item) => (
                    <button
                        key={item.key}
                        type="button"
                        onClick={() => navigateTab(item.key)}
                        className={`px-2 py-1 text-[11px] font-semibold ${
                            activeTab === item.key ? 'text-[#6366F1]' : 'text-[#111827]'
                        }`}
                    >
                        {item.label}
                    </button>
                ))}
                <button
                    type="button"
                    onClick={() => setLogoutModalOpen(true)}
                    className="px-2 py-1 text-[11px] font-semibold text-red-600"
                >
                    Logout
                </button>
            </nav>

            <Toaster toasts={toasts} onDismiss={dismissToast} />

            <ConfirmModal
                open={Boolean(deleteTargetId)}
                title="Delete Item"
                message="Are you sure you want to delete this item as Admin?"
                confirmText="Delete"
                danger
                onConfirm={confirmDeletePost}
                onCancel={() => setDeleteTargetId(null)}
            />

            <ConfirmModal
                open={Boolean(banTargetUser)}
                title={banTargetUser?.is_banned ? 'Unban Account' : 'Ban Account'}
                message={
                    banTargetUser?.is_banned
                        ? `Restore access for ${banTargetUser?.name}?`
                        : `Are you sure you want to ban ${banTargetUser?.name}? They will be logged out and unable to sign in.`
                }
                confirmText={banTargetUser?.is_banned ? 'Unban' : 'Ban Account'}
                danger={!banTargetUser?.is_banned}
                onConfirm={confirmToggleBan}
                onCancel={() => setBanTargetUser(null)}
            />

            <ConfirmModal
                open={logoutModalOpen}
                title="Log out"
                message="Are you sure you want to log out of Admin Panel?"
                confirmText="Log out"
                danger
                onConfirm={confirmLogout}
                onCancel={() => setLogoutModalOpen(false)}
            />

            {/* View Specific User's All Posts & Stories Modal */}
            {viewingUserContent && (() => {
                const userItems = posts.filter((p) => {
                    if (p.user_id !== viewingUserContent.id) return false;
                    if (userContentFilter === 'story') return p.post_type === 'story';
                    if (userContentFilter === 'post') return p.post_type !== 'story';
                    return true;
                });

                return (
                    <div
                        onClick={() => setViewingUserContent(null)}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-[6px] border border-[rgb(128_128_128_/_23%)] bg-white shadow-xl"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgb(128_128_128_/_23%)] px-5 py-3.5">
                                <div>
                                    <h3 className="font-heading text-base font-bold uppercase text-[#6366F1]">
                                        {viewingUserContent.name}&apos;s Posts &amp; Stories ({userItems.length})
                                    </h3>
                                    <p className="text-xs text-gray-500">
                                        {viewingUserContent.email}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {[
                                        { key: 'all', label: 'All' },
                                        { key: 'post', label: 'Posts' },
                                        { key: 'story', label: 'Stories' },
                                    ].map((t) => (
                                        <button
                                            key={t.key}
                                            type="button"
                                            onClick={() => setUserContentFilter(t.key)}
                                            className={`rounded-[3px] px-2.5 py-1 text-xs font-semibold ${
                                                userContentFilter === t.key
                                                    ? 'bg-[#6366F1] text-[#fff]'
                                                    : 'border border-[rgb(128_128_128_/_23%)] bg-white text-[#111827]'
                                            }`}
                                        >
                                            {t.label}
                                        </button>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => setViewingUserContent(null)}
                                        aria-label="Close"
                                        className="ml-1 flex h-7 w-7 items-center justify-center rounded-full border border-[rgb(128_128_128_/_23%)] text-sm font-bold text-[#111827] hover:bg-gray-100"
                                    >
                                        ×
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 space-y-4 overflow-y-auto p-5">
                                {userItems.length === 0 ? (
                                    <p className="py-8 text-center text-sm text-gray-500">
                                        No {userContentFilter === 'all' ? 'posts or stories' : userContentFilter === 'story' ? 'stories' : 'posts'} found for {viewingUserContent.name}.
                                    </p>
                                ) : (
                                    userItems.map((item) => (
                                        <div
                                            key={item.id}
                                            className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-4"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="rounded-[3px] bg-[#6366F1]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#6366F1]">
                                                        {item.post_type === 'story' ? 'Story' : 'Post'}
                                                    </span>
                                                    <span className="text-xs text-gray-400">
                                                        {item.created_at}
                                                    </span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTargetId(item.id)}
                                                    title="Delete item"
                                                    aria-label="Delete item"
                                                    className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-red-600 text-white transition hover:bg-red-700"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>

                                            {item.heading && (
                                                <h4 className="mt-2 font-heading text-base font-bold text-[#6366F1]">
                                                    {item.heading}
                                                </h4>
                                            )}

                                            <ExpandableAdminCaption
                                                html={item.caption_html}
                                                text={item.caption}
                                            />

                                            {item.media_url && (
                                                <div className="mt-3 overflow-hidden rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-black/5">
                                                    {item.media_type === 'video' ? (
                                                        <video
                                                            src={item.media_url}
                                                            controls
                                                            className="h-64 w-full bg-black object-contain"
                                                        />
                                                    ) : (
                                                        <img
                                                            src={item.media_url}
                                                            alt={item.heading || 'Media'}
                                                            className="h-64 w-full object-contain"
                                                        />
                                                    )}
                                                </div>
                                            )}

                                            <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold text-gray-500">
                                                <span>Likes: {item.likes_count}</span>
                                                <span>Dislikes: {item.dislikes_count ?? 0}</span>
                                                <span>Shares: {item.shares_count ?? 0}</span>
                                                <span>Comments: {item.comments_count}</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* View Single Post / Story Details Modal */}
            {viewingPostItem && (
                <div
                    onClick={() => setViewingPostItem(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-[6px] border border-[rgb(128_128_128_/_23%)] bg-white shadow-xl"
                    >
                        <div className="flex items-center justify-between border-b border-[rgb(128_128_128_/_23%)] px-5 py-3.5">
                            <div className="flex items-center gap-2">
                                <span className="rounded-[3px] bg-[#6366F1]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#6366F1]">
                                    {viewingPostItem.post_type === 'story' ? 'Story' : 'Post'}
                                </span>
                                <span className="text-sm font-bold text-[#111827]">
                                    {viewingPostItem.author}
                                </span>
                                <span className="text-xs text-gray-400">
                                    • {viewingPostItem.created_at}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setViewingPostItem(null)}
                                aria-label="Close"
                                className="flex h-7 w-7 items-center justify-center rounded-full border border-[rgb(128_128_128_/_23%)] text-sm font-bold text-[#111827] hover:bg-gray-100"
                            >
                                ×
                            </button>
                        </div>

                        <div className="flex-1 space-y-3 overflow-y-auto p-5">
                            {viewingPostItem.heading && (
                                <h3 className="font-heading text-lg font-bold text-[#6366F1]">
                                    {viewingPostItem.heading}
                                </h3>
                            )}

                            {viewingPostItem.caption_html || viewingPostItem.caption ? (
                                <ExpandableAdminCaption
                                    html={viewingPostItem.caption_html}
                                    text={viewingPostItem.caption}
                                />
                            ) : (
                                <p className="text-xs italic text-gray-400">No text caption.</p>
                            )}

                            {viewingPostItem.media_url && (
                                <div className="overflow-hidden rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-black/5">
                                    {viewingPostItem.media_type === 'video' ? (
                                        <video
                                            src={viewingPostItem.media_url}
                                            controls
                                            className="h-72 w-full bg-black object-contain"
                                        />
                                    ) : (
                                        <img
                                            src={viewingPostItem.media_url}
                                            alt={viewingPostItem.heading || 'Media'}
                                            className="h-72 w-full object-contain"
                                        />
                                    )}
                                </div>
                            )}

                            <div className="flex flex-wrap gap-4 border-t border-[rgb(128_128_128_/_23%)] pt-3 text-xs font-semibold text-gray-500">
                                <span>Likes: {viewingPostItem.likes_count}</span>
                                <span>Dislikes: {viewingPostItem.dislikes_count ?? 0}</span>
                                <span>Shares: {viewingPostItem.shares_count ?? 0}</span>
                                <span>Comments: {viewingPostItem.comments_count}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
