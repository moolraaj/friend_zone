import ConfirmModal from '@/Components/ConfirmModal';
import MediaUploadBox from '@/Components/MediaUploadBox';
import RichTextEditor from '@/Components/RichTextEditor';
import Toaster from '@/Components/Toaster';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

function ExpandableCaption({ html, centered = false }) {
    const contentRef = useRef(null);
    const [expanded, setExpanded] = useState(false);
    const [isOverflowing, setIsOverflowing] = useState(false);

    useEffect(() => {
        const el = contentRef.current;
        if (!el) return;
        setIsOverflowing(el.scrollHeight > el.clientHeight + 2);
    }, [html]);

    return (
        <div className={centered ? 'text-center' : ''}>
            <div
                ref={contentRef}
                className={`text-base leading-snug text-[#111827] [&_ul]:list-disc [&_ul]:pl-5 ${expanded ? '' : 'line-clamp-5'
                    }`}
                dangerouslySetInnerHTML={{ __html: html }}
            />
            {(isOverflowing || expanded) && (
                <button
                    type="button"
                    onClick={() => setExpanded((prev) => !prev)}
                    className="mt-1 text-sm font-semibold text-[#111827] underline hover:text-[#6366F1]"
                >
                    {expanded ? 'Read less' : 'Read more'}
                </button>
            )}
        </div>
    );
}

function UserAvatar({ name = '', avatar = null, sizeClass = 'h-8 w-8 text-xs' }) {
    if (avatar) {
        return (
            <img
                src={avatar}
                alt={name}
                className={`${sizeClass} shrink-0 rounded-full border border-[rgb(128_128_128_/_23%)] object-cover`}
            />
        );
    }

    return (
        <div
            className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full border border-[rgb(128_128_128_/_23%)] bg-[#6366F1]/25 font-bold text-[#111827]`}
        >
            {name.charAt(0).toUpperCase()}
        </div>
    );
}

function PostCard({ post, isAuthenticated, onEdit, onDelete, onViewProfile, onToast, onlineUserIds = [] }) {
    const [commentText, setCommentText] = useState('');
    const [submittingComment, setSubmittingComment] = useState(false);
    const [copiedShare, setCopiedShare] = useState(false);
    const [showAllComments, setShowAllComments] = useState(false);
    const [visibleCommentsCount, setVisibleCommentsCount] = useState(8);
    const commentsBoxRef = useRef(null);

    const handleCommentsScroll = () => {
        const el = commentsBoxRef.current;
        if (!el) return;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) {
            setVisibleCommentsCount((prev) =>
                Math.min(prev + 8, post.comments.length)
            );
        }
    };

    const scrollCommentsToTop = () => {
        commentsBoxRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const scrollCommentsToBottom = () => {
        const el = commentsBoxRef.current;
        if (el) {
            setVisibleCommentsCount(post.comments.length);
            setTimeout(() => {
                el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
            }, 30);
        }
    };

    const handleLike = () => {
        if (!isAuthenticated) {
            router.visit(route('login'));
            return;
        }
        router.post(
            route('posts.like', post.id),
            {},
            {
                preserveScroll: true,
                onSuccess: () =>
                    onToast?.(post.liked_by_me ? 'Removed like.' : 'Post liked!'),
            }
        );
    };

    const handleDislike = () => {
        if (!isAuthenticated) {
            router.visit(route('login'));
            return;
        }
        router.post(
            route('posts.dislike', post.id),
            {},
            {
                preserveScroll: true,
                onSuccess: () =>
                    onToast?.(post.disliked_by_me ? 'Removed dislike.' : 'Post disliked.'),
            }
        );
    };

    const handleShare = () => {
        if (!isAuthenticated) {
            router.visit(route('login'));
            return;
        }
        const shareUrl = `${window.location.origin}/?post=${post.id}`;
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(shareUrl).catch(() => { });
        }
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2000);
        router.post(
            route('posts.share', post.id),
            {},
            {
                preserveScroll: true,
                onSuccess: () => onToast?.('Post link copied & shared!'),
            }
        );
    };

    const handleSave = () => {
        if (!isAuthenticated) {
            router.visit(route('login'));
            return;
        }
        router.post(
            route('posts.save', post.id),
            {},
            {
                preserveScroll: true,
                onSuccess: () =>
                    onToast?.(post.saved_by_me ? 'Removed from Saved Posts.' : 'Post saved!'),
            }
        );
    };

    const handleComment = (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;

        setSubmittingComment(true);
        router.post(
            route('posts.comments.store', post.id),
            { body: commentText },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setCommentText('');
                    onToast?.('Comment added!');
                },
                onFinish: () => setSubmittingComment(false),
            }
        );
    };

    const handleDelete = () => {
        onDelete?.(post);
    };

    return (
        <article className="overflow-hidden rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white">
            {/* Post Header */}
            <div className="flex items-center justify-between px-3.5 py-2.5">
                <button
                    type="button"
                    onClick={() => onViewProfile?.(post.user)}
                    className="flex items-center gap-2.5 text-left hover:opacity-80"
                >
                    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-sky-500 p-[2px]">
                        <UserAvatar
                            name={post.user.name}
                            avatar={post.user.avatar}
                            sizeClass="h-full w-full text-xs"
                        />
                        <span
                            className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${post.is_owner || onlineUserIds.includes(post.user.id)
                                ? 'bg-emerald-500'
                                : 'bg-gray-300'
                                }`}
                        />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-bold text-[#6366F1] hover:opacity-80">
                            {post.user.name}
                        </span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">{post.created_at}</span>
                        <span className="ml-1 rounded-[3px] bg-[#6366F1]/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#6366F1]">
                            {post.post_type === 'story' ? 'Story' : 'Post'}
                        </span>
                    </div>
                </button>

                <div className="flex items-center gap-3">
                    {post.is_owner && (
                        <>
                            <button
                                type="button"
                                onClick={() => onEdit(post)}
                                className="text-xs font-semibold text-[#111827] hover:underline"
                            >
                                Edit
                            </button>
                            <button
                                type="button"
                                onClick={handleDelete}
                                className="text-xs font-semibold text-red-600 hover:underline"
                            >
                                Delete
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Post Media (Image or Video) */}
            {post.media_url ? (
                <div className="border-y border-[rgb(128_128_128_/_23%)] bg-black/5">
                    {post.media_type === 'video' ? (
                        <video
                            src={post.media_url}
                            controls
                            className="h-[350px] w-full bg-black object-contain"
                        />
                    ) : (
                        <img
                            src={post.media_url}
                            alt={post.heading || 'Post image'}
                            className="h-[350px] w-full object-contain"
                        />
                    )}
                </div>
            ) : (
                <div className="flex min-h-[180px] flex-col items-center justify-center border-y border-[rgb(128_128_128_/_23%)] bg-gradient-to-br from-[#fff] via-white to-slate-50 p-8 text-center">
                    {post.heading && (
                        <h3 className="mb-2 font-heading text-xl font-bold text-[#6366F1]">
                            {post.heading}
                        </h3>
                    )}
                    {post.caption && (
                        <ExpandableCaption html={post.caption} centered />
                    )}
                </div>
            )}

            {/* Action Icons */}
            <div className="px-3.5 pt-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        {/* Heart Like */}
                        <button
                            type="button"
                            onClick={handleLike}
                            aria-label="Like post"
                            className="flex items-center gap-1 transition hover:opacity-70"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className={`h-6 w-6 ${post.liked_by_me
                                    ? 'fill-red-500 text-red-500'
                                    : 'fill-none text-[#A5B4FC]'
                                    }`}
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.8}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                                />
                            </svg>
                            <span className="text-xs font-semibold text-[#111827]">
                                {post.likes_count}
                            </span>
                        </button>

                        {/* Dislike */}
                        <button
                            type="button"
                            onClick={handleDislike}
                            aria-label="Dislike post"
                            className="flex items-center gap-1 transition hover:opacity-70"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className={`h-6 w-6 ${post.disliked_by_me
                                    ? 'fill-[#6366F1] text-[#6366F1]'
                                    : 'fill-none text-[#A5B4FC]'
                                    }`}
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.8}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M7.5 15h2.25m8.486-9.75H6.375a2.25 2.25 0 00-2.165 1.632l-1.5 5.25A2.25 2.25 0 004.875 15H9v4.125c0 1.036.84 1.875 1.875 1.875h.375c.621 0 1.125-.504 1.125-1.125v-2.25c0-1.08.45-2.11 1.242-2.842l2.158-1.995A2.25 2.25 0 0016.5 11.15V6.75a1.5 1.5 0 00-1.5-1.5h2.25A2.25 2.25 0 0119.5 7.5v4.5a2.25 2.25 0 01-1.264 2.022"
                                />
                            </svg>
                            <span className="text-xs font-semibold text-[#111827]">
                                {post.dislikes_count || 0}
                            </span>
                        </button>

                        {/* Comment Icon */}
                        <button
                            type="button"
                            onClick={() => setShowAllComments((prev) => !prev)}
                            aria-label="Toggle comments"
                            className="flex items-center gap-1 transition hover:opacity-70"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6 text-[#A5B4FC]"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.8}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z"
                                />
                            </svg>
                            <span className="text-xs font-semibold text-[#111827]">
                                {post.comments.length}
                            </span>
                        </button>

                        {/* Share */}
                        <button
                            type="button"
                            onClick={handleShare}
                            aria-label="Share post"
                            className="flex items-center gap-1 transition hover:opacity-70"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6 text-[#A5B4FC]"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.8}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
                                />
                            </svg>
                            <span className="text-xs font-semibold text-[#111827]">
                                {copiedShare ? 'Copied!' : post.shares_count || 0}
                            </span>
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={handleSave}
                        aria-label={post.saved_by_me ? 'Unsave post' : 'Save post'}
                        title={post.saved_by_me ? 'Saved' : 'Save post'}
                        className="transition hover:opacity-70"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className={`h-6 w-6 ${post.saved_by_me
                                ? 'fill-[#6366F1] text-[#6366F1]'
                                : 'fill-none text-[#A5B4FC]'
                                }`}
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.8}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"
                            />
                        </svg>
                    </button>
                </div>

                {/* Likes Count */}
                <div className="mt-2 text-sm font-bold text-[#111827]">
                    {post.likes_count} {post.likes_count === 1 ? 'like' : 'likes'}
                </div>

                {/* Heading & Caption (for media posts) */}
                {post.media_url && (post.heading || post.caption) && (
                    <div className="mt-2 space-y-1">
                        {post.heading && (
                            <h3 className="font-heading text-base font-bold text-[#6366F1]">
                                {post.heading}
                            </h3>
                        )}
                        {post.caption && (
                            <ExpandableCaption html={post.caption} />
                        )}
                    </div>
                )}

                {/* Comments Section */}
                {post.comments.length > 0 && (
                    <div className="mt-2.5">
                        {!showAllComments ? (
                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setVisibleCommentsCount(8);
                                        setShowAllComments(true);
                                    }}
                                    className="text-sm font-semibold text-[#111827] underline hover:text-[#6366F1]"
                                >
                                    View all comments ({post.comments.length})
                                </button>
                            </div>
                        ) : (
                            <div className="mt-2 rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-gray-50/40">
                                {/* Comments Header with Top / Down Arrows & Close */}
                                <div className="flex items-center justify-between border-b border-[rgb(128_128_128_/_23%)] bg-white px-3 py-1.5">
                                    <span className="text-xs font-bold text-[#111827]">
                                        All Comments ({post.comments.length})
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={scrollCommentsToTop}
                                            title="Go to top"
                                            aria-label="Scroll comments to top"
                                            className="flex h-6 w-6 items-center justify-center rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-white text-xs text-[#111827] hover:bg-gray-100"
                                        >
                                            ↑
                                        </button>
                                        <button
                                            type="button"
                                            onClick={scrollCommentsToBottom}
                                            title="Go to bottom"
                                            aria-label="Scroll comments to bottom"
                                            className="flex h-6 w-6 items-center justify-center rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-white text-xs text-[#111827] hover:bg-gray-100"
                                        >
                                            ↓
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowAllComments(false)}
                                            className="ml-1 text-xs font-semibold text-gray-500 underline hover:text-[#111827]"
                                        >
                                            Hide
                                        </button>
                                    </div>
                                </div>

                                {/* Infinite Scroll Comments List */}
                                <div
                                    ref={commentsBoxRef}
                                    onScroll={handleCommentsScroll}
                                    className="max-h-[240px] space-y-2 overflow-y-auto px-3 py-2.5"
                                >
                                    {post.comments
                                        .slice(0, visibleCommentsCount)
                                        .map((comment) => (
                                            <div
                                                key={comment.id}
                                                className="border-b border-[rgb(128_128_128_/_23%)] pb-1.5 text-xs text-[#111827] last:border-b-0 last:pb-0"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-bold text-[rgb(99_102_241)]">
                                                        {comment.user.name}
                                                    </span>
                                                    <span className="text-[10px] text-gray-400">
                                                        {comment.created_at}
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 text-xs text-[#111827]">
                                                    {comment.body}
                                                </p>
                                            </div>
                                        ))}

                                    {visibleCommentsCount < post.comments.length && (
                                        <div className="py-1 text-center text-[11px] text-gray-400">
                                            Scroll down to load more comments...
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Add Comment Bar */}
            <div className="mt-3 border-t border-[rgb(128_128_128_/_23%)] px-3.5 py-2.5">
                {isAuthenticated ? (
                    <form onSubmit={handleComment} className="flex items-center gap-2">
                        <input
                            type="text"
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder="Add a comment..."
                            className="flex-1 border-none bg-transparent p-0 text-xs text-[#111827] placeholder-gray-400 focus:outline-none focus:ring-0"
                        />
                        <button
                            type="submit"
                            disabled={submittingComment || !commentText.trim()}
                            className="text-xs font-bold text-[#111827] hover:text-sky-700 disabled:opacity-40"
                        >
                            Post
                        </button>
                    </form>
                ) : (
                    <p className="text-xs text-gray-500">
                        <Link
                            href={route('login')}
                            className="font-semibold text-[#111827] hover:underline"
                        >
                            Sign in
                        </Link>{' '}
                        to like or comment.
                    </p>
                )}
            </div>
        </article>
    );
}

export default function Welcome({
    auth,
    initialSection = 'home',
    posts = [],
    stories = [],
    members = [],
    friends = [],
    pendingRequests = [],
    sentRequests = [],
    myActivities = [],
    onlineUserIds: initialOnlineUserIds = [],
}) {
    const { flash } = usePage().props;
    const [toasts, setToasts] = useState([]);

    const showToast = useCallback((message, type = 'success') => {
        if (!message) return;
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        setToasts((prev) => [...prev, { id, message, type }]);
    }, []);

    const dismissToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    useEffect(() => {
        if (flash?.success) {
            showToast(flash.success, 'success');
        }
        if (flash?.error) {
            showToast(flash.error, 'error');
        }
    }, [flash, showToast]);

    const user = auth?.user;
    const roles = auth?.roles ?? [];
    const isAdmin = roles.includes('admin');
    const isAuthenticated = Boolean(user);
    const [activeSection, setActiveSection] = useState(initialSection);

    useEffect(() => {
        setActiveSection(initialSection);
    }, [initialSection]);

    useEffect(() => {
        if (initialSection !== 'chats' || !friends.length) return;
        const params = new URLSearchParams(window.location.search);
        const friendId = Number(params.get('friend'));
        if (!friendId) return;
        const matched = friends.find((f) => f.id === friendId);
        if (matched) {
            setActiveChatFriend(matched);
            window.axios
                .get(route('chats.messages', matched.id))
                .then((res) => setChatMessages(res.data.messages || []))
                .catch(() => { });
        }
    }, [initialSection, friends]);

    const sectionRouteMap = {
        home: 'home',
        create: 'page.create',
        profile: 'page.profile',
        requests: 'page.requests',
        friends: 'page.friends',
        saved: 'page.saved',
        chats: 'page.chats',
        settings: 'page.settings',
    };

    const navigateSection = (section, params = {}) => {
        const routeName = sectionRouteMap[section] || 'home';
        router.visit(route(routeName, params), { preserveScroll: true });
    };
    const [viewingUser, setViewingUser] = useState(null);
    const [editingPost, setEditingPost] = useState(null);
    const [mediaPreview, setMediaPreview] = useState(null);
    const [mediaPreviewType, setMediaPreviewType] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(user?.avatar ?? null);
    const [profileSaved, setProfileSaved] = useState(false);
    const [profileErrors, setProfileErrors] = useState({});
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        setAvatarPreview(user?.avatar ?? null);
    }, [user?.avatar]);
    const [confirmState, setConfirmState] = useState({
        open: false,
        title: '',
        message: '',
        confirmText: 'Confirm',
        danger: true,
        onConfirm: null,
    });

    const openConfirm = ({ title, message, confirmText = 'Confirm', danger = true, onConfirm }) => {
        setConfirmState({
            open: true,
            title,
            message,
            confirmText,
            danger,
            onConfirm,
        });
    };

    const closeConfirm = () => {
        setConfirmState((prev) => ({ ...prev, open: false, onConfirm: null }));
    };

    const requestDeletePost = (targetPost) => {
        openConfirm({
            title: 'Delete Post',
            message: 'Are you sure you want to delete this post? This action cannot be undone.',
            confirmText: 'Delete',
            danger: true,
            onConfirm: () => {
                router.delete(route('posts.destroy', targetPost.id), {
                    preserveScroll: true,
                    onFinish: closeConfirm,
                });
            },
        });
    };

    const requestLogout = () => {
        openConfirm({
            title: 'Log Out',
            message: 'Are you sure you want to log out of Friend Zone?',
            confirmText: 'Log Out',
            danger: true,
            onConfirm: () => {
                router.post(route('logout'), {}, { onFinish: closeConfirm });
            },
        });
    };

    // Real-time Chat State (Friends Only)
    const [activeChatFriend, setActiveChatFriend] = useState(null);
    const [chatMessages, setChatMessages] = useState([]);
    const [chatInput, setChatInput] = useState('');
    const [sendingChat, setSendingChat] = useState(false);
    const [selectedChatFriendIds, setSelectedChatFriendIds] = useState([]);
    const [chatSelectionMode, setChatSelectionMode] = useState(false);
    const [unreadByFriend, setUnreadByFriend] = useState(() => {
        const map = {};
        friends.forEach((f) => {
            if (f.unread_count > 0) {
                map[f.id] = f.unread_count;
            }
        });
        return map;
    });
    const [onlineUserIds, setOnlineUserIds] = useState(() =>
        Array.from(
            new Set([
                ...initialOnlineUserIds,
                ...friends.filter((f) => f.is_online).map((f) => f.id),
            ])
        )
    );
    const [lastMessageByFriend, setLastMessageByFriend] = useState(() => {
        const map = {};
        friends.forEach((f) => {
            if (f.last_message) {
                map[f.id] = f.last_message;
            }
        });
        return map;
    });
    const chatScrollRef = useRef(null);

    const totalUnreadMessages = Object.values(unreadByFriend).reduce(
        (sum, count) => sum + Number(count || 0),
        0
    );

    const openChatWithFriend = async (friend) => {
        if (activeSection !== 'chats') {
            navigateSection('chats', { friend: friend.id });
            return;
        }
        setActiveChatFriend(friend);
        setActiveSection('chats');
        setUnreadByFriend((prev) => {
            const next = { ...prev };
            delete next[friend.id];
            return next;
        });

        try {
            const res = await window.axios.get(route('chats.messages', friend.id));
            setChatMessages(res.data.messages || []);
            setTimeout(() => {
                chatScrollRef.current?.scrollTo({
                    top: chatScrollRef.current.scrollHeight,
                    behavior: 'smooth',
                });
            }, 40);
        } catch {
            // ignore
        }
    };

    const sendChatMessage = async (e) => {
        e.preventDefault();
        if (!activeChatFriend || !chatInput.trim() || sendingChat) return;

        setSendingChat(true);
        const text = chatInput;
        setChatInput('');

        try {
            const res = await window.axios.post(route('chats.send', activeChatFriend.id), {
                body: text,
            });
            setChatMessages((prev) => [...prev, res.data.message]);
            setLastMessageByFriend((prev) => ({
                ...prev,
                [activeChatFriend.id]: res.data.message.body,
            }));
            setTimeout(() => {
                chatScrollRef.current?.scrollTo({
                    top: chatScrollRef.current.scrollHeight,
                    behavior: 'smooth',
                });
            }, 30);
        } finally {
            setSendingChat(false);
        }
    };

    const deleteChatMessage = (msg) => {
        if (!msg?.id) return;
        openConfirm({
            title: 'Delete Message',
            message: 'Are you sure you want to delete this message?',
            confirmText: 'Delete',
            danger: true,
            onConfirm: async () => {
                closeConfirm();
                try {
                    await window.axios.delete(route('chats.messages.destroy', msg.id));
                    setChatMessages((prev) => {
                        const updated = prev.filter((m) => m.id !== msg.id);
                        if (activeChatFriend) {
                            const lastMsg = updated[updated.length - 1];
                            setLastMessageByFriend((prevMap) => {
                                const next = { ...prevMap };
                                if (lastMsg) {
                                    next[activeChatFriend.id] = lastMsg.body;
                                } else {
                                    delete next[activeChatFriend.id];
                                }
                                return next;
                            });
                        }
                        return updated;
                    });
                    showToast('Message deleted.');
                } catch {
                    showToast('Failed to delete message.', 'error');
                }
            },
        });
    };

    const deleteSingleChat = (friend) => {
        if (!friend?.id) return;
        openConfirm({
            title: 'Delete Chat',
            message: `Delete all messages with ${friend.name}?`,
            confirmText: 'Delete Chat',
            danger: true,
            onConfirm: async () => {
                closeConfirm();
                try {
                    await window.axios.delete(route('chats.destroy', friend.id));
                    if (activeChatFriend?.id === friend.id) {
                        setChatMessages([]);
                    }
                    setLastMessageByFriend((prev) => {
                        const next = { ...prev };
                        delete next[friend.id];
                        return next;
                    });
                    setUnreadByFriend((prev) => {
                        const next = { ...prev };
                        delete next[friend.id];
                        return next;
                    });
                    showToast(`Chat with ${friend.name} deleted.`);
                } catch {
                    showToast('Failed to delete chat.', 'error');
                }
            },
        });
    };

    const deleteAllChats = () => {
        openConfirm({
            title: 'Delete All Chats',
            message: 'Are you sure you want to delete all chats with all friends? This action cannot be undone.',
            confirmText: 'Delete All',
            danger: true,
            onConfirm: async () => {
                closeConfirm();
                try {
                    await window.axios.delete(route('chats.destroyAll'));
                    setChatMessages([]);
                    setLastMessageByFriend({});
                    setUnreadByFriend({});
                    setSelectedChatFriendIds([]);
                    setChatSelectionMode(false);
                    showToast('All chats deleted.');
                } catch {
                    showToast('Failed to delete all chats.', 'error');
                }
            },
        });
    };

    const toggleSelectChatFriend = (friendId) => {
        setSelectedChatFriendIds((prev) =>
            prev.includes(friendId)
                ? prev.filter((id) => id !== friendId)
                : [...prev, friendId]
        );
    };

    const toggleSelectAllChats = () => {
        if (chatSelectionMode) {
            setChatSelectionMode(false);
            setSelectedChatFriendIds([]);
        } else {
            setChatSelectionMode(true);
            setSelectedChatFriendIds(friends.map((f) => f.id));
        }
    };

    const deleteSelectedChats = () => {
        if (selectedChatFriendIds.length === 0) return;
        const count = selectedChatFriendIds.length;
        const idsToDelete = [...selectedChatFriendIds];
        openConfirm({
            title: 'Delete Selected Chats',
            message: `Delete chats for ${count} selected ${count === 1 ? 'friend' : 'friends'}?`,
            confirmText: 'Delete',
            danger: true,
            onConfirm: async () => {
                closeConfirm();
                try {
                    await window.axios.post(route('chats.destroySelected'), {
                        friend_ids: idsToDelete,
                    });
                    if (activeChatFriend && idsToDelete.includes(activeChatFriend.id)) {
                        setChatMessages([]);
                    }
                    setLastMessageByFriend((prev) => {
                        const next = { ...prev };
                        idsToDelete.forEach((id) => delete next[id]);
                        return next;
                    });
                    setUnreadByFriend((prev) => {
                        const next = { ...prev };
                        idsToDelete.forEach((id) => delete next[id]);
                        return next;
                    });
                    setSelectedChatFriendIds([]);
                    setChatSelectionMode(false);
                    showToast(`Deleted ${count} ${count === 1 ? 'chat' : 'chats'}.`);
                } catch {
                    showToast('Failed to delete selected chats.', 'error');
                }
            },
        });
    };

    // Listen for real-time incoming messages over WebSocket (Laravel Reverb + Echo)
    useEffect(() => {
        if (!isAuthenticated || !user?.id || !window.Echo) return;

        const channel = window.Echo.private(`chat.${user.id}`);
        channel.listen('.MessageSent', (event) => {
            setLastMessageByFriend((prev) => ({
                ...prev,
                [event.sender_id]: event.body,
            }));

            if (
                activeSection === 'chats' &&
                activeChatFriend &&
                event.sender_id === activeChatFriend.id
            ) {
                setChatMessages((prev) => {
                    if (prev.some((m) => m.id === event.id)) return prev;
                    return [...prev, event];
                });
                window.axios.get(route('chats.messages', activeChatFriend.id)).catch(() => { });
                setTimeout(() => {
                    chatScrollRef.current?.scrollTo({
                        top: chatScrollRef.current.scrollHeight,
                        behavior: 'smooth',
                    });
                }, 30);
            } else {
                setUnreadByFriend((prev) => ({
                    ...prev,
                    [event.sender_id]: (prev[event.sender_id] || 0) + 1,
                }));
            }
        });

        const presenceChannel = window.Echo.join('online')
            .here((users) => {
                setOnlineUserIds(users.map((u) => u.id));
            })
            .joining((joinedUser) => {
                setOnlineUserIds((prev) =>
                    prev.includes(joinedUser.id) ? prev : [...prev, joinedUser.id]
                );
            })
            .leaving((leftUser) => {
                setOnlineUserIds((prev) => prev.filter((id) => id !== leftUser.id));
            });

        return () => {
            window.Echo.leave(`chat.${user.id}`);
            window.Echo.leave('online');
            void presenceChannel;
        };
    }, [isAuthenticated, user?.id, activeSection, activeChatFriend?.id]);

    // Active-tab presence: online only while this tab is visible; offline when switched/minimized
    useEffect(() => {
        if (!isAuthenticated) return;

        const syncPresence = (isOnline) => {
            window.axios
                .post(route('presence.status'), { online: isOnline })
                .catch(() => { });
        };

        const handleVisibilityChange = () => {
            const visible = !document.hidden;
            syncPresence(visible);
            if (window.Echo) {
                if (visible) {
                    window.Echo.join('online');
                } else {
                    window.Echo.leave('online');
                }
            }
        };

        const handlePageHide = () => {
            syncPresence(false);
            if (window.Echo) {
                window.Echo.leave('online');
            }
        };

        syncPresence(!document.hidden);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('pagehide', handlePageHide);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('pagehide', handlePageHide);
        };
    }, [isAuthenticated]);

    // Smart fallback polling: skip when tab is hidden; only fast-poll if WebSocket is disconnected
    useEffect(() => {
        if (!isAuthenticated) return;

        let tickCount = 0;
        const timer = setInterval(async () => {
            if (document.hidden) return;
            tickCount += 1;

            const wsConnected =
                window.Echo?.connector?.pusher?.connection?.state === 'connected';

            // When WebSocket is connected, only send a light heartbeat every 30s (6 * 5s)
            if (wsConnected && tickCount % 6 !== 0) {
                return;
            }

            try {
                if (!wsConnected && activeSection === 'chats' && activeChatFriend) {
                    const res = await window.axios.get(
                        route('chats.messages', activeChatFriend.id)
                    );
                    setChatMessages(res.data.messages || []);
                }
                const unreadRes = await window.axios.get(route('chats.unread'));
                setUnreadByFriend(unreadRes.data.by_sender || {});
                if (Array.isArray(unreadRes.data.online_user_ids)) {
                    setOnlineUserIds(unreadRes.data.online_user_ids);
                }
                if (unreadRes.data.last_messages_by_friend) {
                    setLastMessageByFriend(unreadRes.data.last_messages_by_friend);
                }
            } catch {
                // ignore
            }
        }, 5000);

        return () => clearInterval(timer);
    }, [isAuthenticated, activeSection, activeChatFriend?.id]);

    const profileForm = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        phone: user?.phone ?? '',
        avatar: null,
    });

    const submitProfile = (e) => {
        e.preventDefault();
        setProfileSaved(false);
        setProfileErrors({});

        const payload = {
            _method: 'patch',
            name: profileForm.data.name,
            email: profileForm.data.email,
            phone: profileForm.data.phone,
            stay_home: 1,
        };

        if (profileForm.data.avatar instanceof File) {
            payload.avatar = profileForm.data.avatar;
        }

        router.post(route('profile.update'), payload, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setProfileSaved(true);
                profileForm.setData('avatar', null);
                navigateSection('home');
            },
            onError: (errs) => {
                setProfileErrors(errs || {});
            },
        });
    };

    const openUserProfile = (targetUser) => {
        if (!targetUser) return;
        if (user && targetUser.id === user.id) {
            navigateSection('profile');
            return;
        }
        setViewingUser(targetUser);
        setActiveSection('userProfile');
    };

    const handleConnect = (memberId) => {
        if (!isAuthenticated) {
            router.visit(route('login'));
            return;
        }
        router.post(route('friends.send', memberId), {}, { preserveScroll: true });
    };

    const handleAcceptRequest = (requestId) => {
        router.post(route('friends.accept', requestId), {}, { preserveScroll: true });
    };

    const handleDeclineRequest = (requestId) => {
        router.post(route('friends.decline', requestId), {}, { preserveScroll: true });
    };

    const [feedFilter, setFeedFilter] = useState('all');
    const [visibleFeedCount, setVisibleFeedCount] = useState(6);
    const feedSentinelRef = useRef(null);
    const [viewingStory, setViewingStory] = useState(null);
    const [viewingHistoryPost, setViewingHistoryPost] = useState(null);
    const [viewingProfilePhoto, setViewingProfilePhoto] = useState(null);

    const savedPosts = posts.filter((p) => p.saved_by_me);

    const searchFilteredPosts = searchQuery.trim()
        ? posts.filter(
            (p) =>
                p.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (p.heading && p.heading.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (p.caption && p.caption.toLowerCase().includes(searchQuery.toLowerCase()))
        )
        : posts;

    const filteredPosts = searchFilteredPosts.filter((p) => {
        if (feedFilter === 'all') return true;
        if (feedFilter === 'post') return (p.post_type || 'post') !== 'story';
        if (feedFilter === 'story') return p.post_type === 'story';
        return true;
    });

    useEffect(() => {
        setVisibleFeedCount(6);
    }, [searchQuery, feedFilter]);

    useEffect(() => {
        if (activeSection !== 'home') return;
        const sentinel = feedSentinelRef.current;
        if (!sentinel) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    setVisibleFeedCount((prev) =>
                        prev < filteredPosts.length ? Math.min(prev + 6, filteredPosts.length) : prev
                    );
                }
            },
            { threshold: 0.1 }
        );

        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [activeSection, filteredPosts.length]);

    const { data, setData, post, processing, errors, reset } = useForm({
        post_type: 'post',
        heading: '',
        caption: '',
        media: null,
        remove_media: false,
    });

    const startCreatePost = (initialType = 'post') => {
        setEditingPost(null);
        setData({
            post_type: typeof initialType === 'string' ? initialType : 'post',
            heading: '',
            caption: '',
            media: null,
            remove_media: false,
        });
        setMediaPreview(null);
        setMediaPreviewType(null);
        navigateSection('create');
    };

    const startEditPost = (postToEdit) => {
        setEditingPost(postToEdit);
        setData({
            post_type: postToEdit.post_type || 'post',
            heading: postToEdit.heading || '',
            caption: postToEdit.caption || '',
            media: null,
            remove_media: false,
        });
        setMediaPreview(postToEdit.media_url || null);
        setMediaPreviewType(postToEdit.media_type || null);
        setActiveSection('create');
    };

    const handleMediaChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setData((prev) => ({ ...prev, media: file, remove_media: false }));
        setMediaPreview(URL.createObjectURL(file));
        setMediaPreviewType(file.type.startsWith('video/') ? 'video' : 'image');
    };

    const submitPost = (e) => {
        e.preventDefault();

        if (editingPost) {
            router.post(
                route('posts.update', editingPost.id),
                {
                    _method: 'patch',
                    post_type: data.post_type || 'post',
                    heading: data.heading,
                    caption: data.caption,
                    media: data.media,
                    remove_media: data.remove_media ? 1 : 0,
                },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => {
                        setEditingPost(null);
                        reset();
                        setMediaPreview(null);
                        setMediaPreviewType(null);
                        navigateSection('home');
                    },
                }
            );
            return;
        }

        post(route('posts.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setMediaPreview(null);
                setMediaPreviewType(null);
                navigateSection('home');
            },
        });
    };

    return (
        <div className="flex min-h-screen flex-col justify-between bg-white pb-16 text-[#111827] lg:h-screen lg:overflow-hidden lg:pb-0">
            <Head title="Friend Zone" />

            {/* Modern Sticky Top Header (Desktop & Mobile) */}
            <header className="sticky top-0 z-30 shrink-0 border-b border-[rgb(128_128_128_/_23%)] bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-[1500px] items-center justify-between px-[18px] py-3">
                    {/* Brand (aligned with left sidebar width on desktop) */}
                    <Link
                        href="/"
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
                                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                                />
                            </svg>
                        </span>
                        <span className="font-heading text-xl font-extrabold tracking-tight text-[#6366F1]">
                            Friend Zone
                        </span>
                    </Link>

                    {/* Center Search Bar (Desktop) */}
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
                                placeholder="Search posts or people..."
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

                    {/* Right Navigation Actions (aligned with right sidebar width on xl) */}
                    <nav className="flex shrink-0 items-center justify-end gap-2.5 text-xs font-semibold sm:text-sm xl:w-[290px]">
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            title="Refresh site"
                            aria-label="Refresh site"
                            className="group flex h-9 w-9 items-center justify-center rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white text-[#6366F1] transition hover:bg-[#6366F1]/10"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5 transition-transform duration-300 group-hover:rotate-90 group-active:rotate-180"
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
                        {isAuthenticated ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() =>
                                        navigateSection(
                                            activeSection === 'requests' ? 'home' : 'requests'
                                        )
                                    }
                                    title="Friend Requests"
                                    aria-label="Friend Requests"
                                    className={`relative flex h-9 w-9 items-center justify-center rounded-[4px] border border-[rgb(128_128_128_/_23%)] transition ${activeSection === 'requests'
                                        ? 'bg-[#6366F1]/25 text-[#111827]'
                                        : 'bg-white text-[#111827] hover:bg-[#fff]'
                                        }`}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-5 w-5"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={1.9}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                                        />
                                    </svg>
                                    {pendingRequests.length > 0 && (
                                        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#6366F1] px-1 text-[10px] font-bold text-[#fff]">
                                            {pendingRequests.length}
                                        </span>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        navigateSection(
                                            activeSection === 'chats' ? 'home' : 'chats'
                                        )
                                    }
                                    title="Chats"
                                    aria-label="Chats"
                                    className={`relative flex h-9 w-9 items-center justify-center rounded-[4px] border border-[rgb(128_128_128_/_23%)] transition ${activeSection === 'chats'
                                        ? 'bg-[#6366F1]/25 text-[#111827]'
                                        : 'bg-white text-[#111827] hover:bg-[#fff]'
                                        }`}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-5 w-5"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={1.9}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
                                        />
                                    </svg>
                                    {totalUnreadMessages > 0 && (
                                        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                                            {totalUnreadMessages}
                                        </span>
                                    )}
                                </button>

                                {isAuthenticated && !isAdmin && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            navigateSection(
                                                activeSection === 'create' ? 'home' : 'create'
                                            )
                                        }
                                        title="Create Post"
                                        aria-label="Create Post"
                                        className={`flex h-9 w-9 items-center justify-center rounded-[4px] border border-[rgb(128_128_128_/_23%)] transition ${activeSection === 'create'
                                            ? 'bg-[#6366F1] text-[#fff]'
                                            : 'bg-white text-[#111827] hover:bg-[#6366F1]/5'
                                            }`}
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-5 w-5"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            strokeWidth={2.2}
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M12 4.5v15m7.5-7.5h-15"
                                            />
                                        </svg>
                                    </button>
                                )}
                                {isAdmin && (
                                    <Link
                                        href={route('admin.panel')}
                                        className="rounded-[4px] bg-[#6366F1] px-3.5 py-2 text-[#fff] transition hover:bg-[#4F46E5]"
                                    >
                                        Admin Panel
                                    </Link>
                                )}
                                <button
                                    type="button"
                                    onClick={() => navigateSection('profile')}
                                    className="hidden h-9 items-center gap-2 rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white px-3 text-[#111827] transition hover:bg-[#fff] lg:flex"
                                >
                                    {user.avatar && (
                                        <img
                                            src={user.avatar}
                                            alt={user.name}
                                            className="h-6 w-6 rounded-full object-cover"
                                        />
                                    )}
                                    <span>{user.name.split(' ')[0]}</span>
                                </button>
                            </>
                        ) : (
                            <>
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
                            </>
                        )}
                    </nav>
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
                            placeholder="Search posts or people..."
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

            {/* Main 3-Column Layout */}
            <div className="mx-auto flex w-full max-w-[1500px] flex-1 px-[18px] lg:min-h-0 lg:overflow-hidden">
                {/* Left Sidebar (Desktop Nav) */}
                <aside className="hidden w-[220px] shrink-0 flex-col justify-between border-r border-[rgb(128_128_128_/_23%)] py-6 pr-5 lg:flex lg:overflow-y-auto">
                    <div>
                        <nav className="space-y-1.5">
                            <button
                                type="button"
                                onClick={() => navigateSection('home')}
                                className={`flex w-full items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-left text-sm transition ${activeSection === 'home'
                                    ? 'bg-[#6366F1]/20 font-bold text-[#111827]'
                                    : 'font-medium text-[#111827] hover:bg-gray-100'
                                    }`}
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6 text-[#111827]"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                >
                                    <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z" />
                                    <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.43z" />
                                </svg>
                                <span>Home</span>
                            </button>

                            {isAuthenticated && !isAdmin && (
                                <button
                                    type="button"
                                    onClick={startCreatePost}
                                    className={`flex w-full items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-left text-sm transition ${activeSection === 'create'
                                        ? 'bg-[#6366F1]/20 font-bold text-[#111827]'
                                        : 'font-medium text-[#111827] hover:bg-gray-100'
                                        }`}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-6 w-6"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={1.8}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
                                        />
                                    </svg>
                                    <span>Create</span>
                                </button>
                            )}

                            {isAuthenticated && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => navigateSection('profile')}
                                        className={`flex w-full items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-left text-sm transition ${activeSection === 'profile'
                                            ? 'bg-[#6366F1]/20 font-bold text-[#111827]'
                                            : 'font-medium text-[#111827] hover:bg-gray-100'
                                            }`}
                                    >
                                        <UserAvatar
                                            name={user.name}
                                            avatar={user.avatar}
                                            sizeClass="h-6 w-6 text-xs"
                                        />
                                        <span>Profile</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => navigateSection('requests')}
                                        className={`flex w-full items-center justify-between rounded-[4px] px-3 py-2.5 text-left text-sm transition ${activeSection === 'requests'
                                            ? 'bg-[#6366F1]/20 font-bold text-[#111827]'
                                            : 'font-medium text-[#111827] hover:bg-gray-100'
                                            }`}
                                    >
                                        <span className="flex items-center gap-3.5">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-6 w-6 text-[#111827]"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                                strokeWidth={1.8}
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                                                />
                                            </svg>
                                            <span>Friend Requests</span>
                                        </span>
                                        {pendingRequests.length > 0 && (
                                            <span className="rounded-full bg-[#6366F1] px-2 py-0.5 text-[11px] font-bold text-[#fff]">
                                                {pendingRequests.length}
                                            </span>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => navigateSection('friends')}
                                        className={`flex w-full items-center justify-between rounded-[4px] px-3 py-2.5 text-left text-sm transition ${activeSection === 'friends'
                                            ? 'bg-[#6366F1]/20 font-bold text-[#111827]'
                                            : 'font-medium text-[#111827] hover:bg-gray-100'
                                            }`}
                                    >
                                        <span className="flex items-center gap-3.5">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-6 w-6 text-[#111827]"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                                strokeWidth={1.8}
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                                                />
                                            </svg>
                                            <span>Friends</span>
                                        </span>
                                        {friends.length > 0 && (
                                            <span className="rounded-full bg-[#6366F1]/25 px-2 py-0.5 text-[11px] font-bold text-[#111827]">
                                                {friends.length}
                                            </span>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => navigateSection('saved')}
                                        className={`flex w-full items-center justify-between rounded-[4px] px-3 py-2.5 text-left text-sm transition ${activeSection === 'saved'
                                            ? 'bg-[#6366F1]/20 font-bold text-[#111827]'
                                            : 'font-medium text-[#111827] hover:bg-gray-100'
                                            }`}
                                    >
                                        <span className="flex items-center gap-3.5">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-6 w-6 text-[#111827]"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                                strokeWidth={1.8}
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"
                                                />
                                            </svg>
                                            <span>Saved Posts</span>
                                        </span>
                                        {savedPosts.length > 0 && (
                                            <span className="rounded-full bg-[#6366F1]/25 px-2 py-0.5 text-[11px] font-bold text-[#111827]">
                                                {savedPosts.length}
                                            </span>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => navigateSection('settings')}
                                        className={`flex w-full items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-left text-sm transition ${activeSection === 'settings'
                                            ? 'bg-[#6366F1]/20 font-bold text-[#111827]'
                                            : 'font-medium text-[#111827] hover:bg-gray-100'
                                            }`}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#111827]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span>History</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={requestLogout}
                                        className="flex w-full items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-6 w-6"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            strokeWidth={1.8}
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                                            />
                                        </svg>
                                        <span>Log out</span>
                                    </button>
                                </>
                            )}

                            {isAdmin && (
                                <Link
                                    href={route('admin.activities')}
                                    className="flex items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-sm font-semibold text-[#111827] transition hover:bg-[#6366F1]/5"
                                >
                                    <span>Admin Activities</span>
                                </Link>
                            )}

                            {!isAuthenticated && (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="flex items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-sm font-medium text-[#111827] transition hover:bg-gray-100"
                                    >
                                        <span>Sign in</span>
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="flex items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-sm font-semibold text-[#111827] transition hover:bg-[#6366F1]/5"
                                    >
                                        <span>Create Account</span>
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </aside>

                {/* Center Feed Column */}
                <main className="min-w-0 flex-1 py-6 lg:h-full lg:overflow-y-auto lg:px-6">
                    <div className="w-full space-y-5">
                        {/* SECTION: CREATE / EDIT POST */}
                        {isAuthenticated && activeSection === 'create' && (
                            <form
                                onSubmit={submitPost}
                                className="space-y-4 rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <h2 className="font-heading text-lg font-bold uppercase text-[#6366F1]">
                                        {editingPost
                                            ? `Edit ${data.post_type === 'story' ? 'Story (Reel)' : 'Post'}`
                                            : `Create ${data.post_type === 'story' ? 'New Story (Reel)' : 'New Post'}`}
                                    </h2>

                                    <div className="flex flex-wrap gap-1.5">
                                        {[
                                            { key: 'post', label: 'Post' },
                                            { key: 'story', label: 'Story (Video)' },
                                        ].map((tab) => {
                                            const active = (data.post_type || 'post') === tab.key;
                                            return (
                                                <button
                                                    key={tab.key}
                                                    type="button"
                                                    onClick={() => {
                                                        setData('post_type', tab.key);
                                                        if (tab.key === 'story' && mediaPreviewType === 'image') {
                                                            setData('media', null);
                                                            setMediaPreview(null);
                                                            setMediaPreviewType(null);
                                                        }
                                                    }}
                                                    className={`rounded-[4px] px-3 py-1.5 text-xs font-semibold transition ${active
                                                        ? 'bg-[#6366F1] text-[#fff]'
                                                        : 'border border-[rgb(128_128_128_/_23%)] bg-white text-[#111827] hover:bg-gray-50'
                                                        }`}
                                                >
                                                    {tab.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="post_heading"
                                        className="block font-medium text-[#111827]"
                                    >
                                        Heading
                                    </label>
                                    <input
                                        id="post_heading"
                                        type="text"
                                        value={data.heading}
                                        onChange={(e) => setData('heading', e.target.value)}
                                        placeholder={
                                            data.post_type === 'story'
                                                ? 'Enter story heading...'
                                                : 'Enter post heading...'
                                        }
                                        className="mt-1 block w-full rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-white px-[18px] py-2 text-[#111827] focus:border-[rgb(128_128_128_/_23%)] focus:outline-none focus:ring-0"
                                    />
                                    {errors.heading && (
                                        <p className="mt-1 text-xs text-red-600">{errors.heading}</p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="post_media"
                                        className="block font-medium text-[#111827]"
                                    >
                                        {data.post_type === 'story'
                                            ? 'Upload Video'
                                            : 'Upload Image or Video'}
                                    </label>
                                    <MediaUploadBox
                                        id="post_media"
                                        accept={
                                            data.post_type === 'story'
                                                ? 'video/*'
                                                : 'image/*,video/*'
                                        }
                                        previewUrl={mediaPreview}
                                        previewType={mediaPreviewType || (data.post_type === 'story' ? 'video' : 'image')}
                                        label={
                                            data.post_type === 'story'
                                                ? 'Click or drag to upload story video'
                                                : 'Click or drag to upload image or video'
                                        }
                                        sublabel={
                                            data.post_type === 'story'
                                                ? 'MP4, WEBM, MOV'
                                                : 'PNG, JPG, JPEG, WEBP, MP4, WEBM'
                                        }
                                        onFileSelect={(file) => {
                                            setData((prev) => ({
                                                ...prev,
                                                media: file,
                                                remove_media: false,
                                            }));
                                            setMediaPreview(URL.createObjectURL(file));
                                            setMediaPreviewType(
                                                file.type.startsWith('video/') ? 'video' : 'image'
                                            );
                                        }}
                                        onClear={() => {
                                            setData((prev) => ({
                                                ...prev,
                                                media: null,
                                                remove_media: true,
                                            }));
                                            setMediaPreview(null);
                                            setMediaPreviewType(null);
                                        }}
                                    />
                                    {errors.media && (
                                        <p className="mt-1 text-xs text-red-600">{errors.media}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block font-medium text-[#111827]">
                                        Paragraph / Caption
                                    </label>
                                    <RichTextEditor
                                        value={data.caption}
                                        onChange={(html) => setData('caption', html)}
                                        placeholder="Write your paragraph or caption..."
                                    />
                                    {errors.caption && (
                                        <p className="mt-1 text-xs text-red-600">{errors.caption}</p>
                                    )}
                                </div>

                                <div className="flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingPost(null);
                                            navigateSection('home');
                                        }}
                                        className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] px-5 py-2 font-semibold text-[#111827]"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-[4px] bg-[#6366F1] px-6 py-2 font-semibold text-[#fff] hover:bg-[#4F46E5] disabled:opacity-50"
                                    >
                                        {processing
                                            ? editingPost
                                                ? 'Updating...'
                                                : 'Sharing...'
                                            : editingPost
                                                ? 'Update Post'
                                                : 'Share Post'}
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* SECTION: SETTINGS & ACTIVITY HISTORY */}
                        {isAuthenticated && activeSection === 'settings' && (
                            <div className="space-y-4">
                                <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h2 className="font-heading text-lg font-bold uppercase text-[#6366F1]">
                                            Activity History
                                        </h2>
                                        <span className="rounded-[3px] bg-[#6366F1]/10 px-2.5 py-1 text-xs font-semibold text-[#6366F1]">
                                            Keep history for 1 month
                                        </span>
                                    </div>

                                    <div className="mt-3 rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-[#6366F1]/5 px-4 py-2.5 text-xs font-medium text-[#111827]">
                                        Note: Your activity history is kept for <strong>1 month</strong>. Any activity older than 1 month is automatically removed.
                                    </div>

                                    {myActivities.length === 0 ? (
                                        <p className="mt-5 text-sm text-gray-500">
                                            No activity history in the last 1 month yet.
                                        </p>
                                    ) : (
                                        <div className="mt-5 divide-y divide-[rgb(128_128_128_/_23%)]">
                                            {myActivities.map((item) => {
                                                const badgeStyle =
                                                    item.type === 'like'
                                                        ? 'bg-red-50 text-red-600'
                                                        : item.type === 'story'
                                                            ? 'bg-pink-50 text-pink-600'
                                                            : item.type === 'comment'
                                                                ? 'bg-amber-50 text-amber-700'
                                                                : item.type === 'friend'
                                                                    ? 'bg-emerald-50 text-emerald-700'
                                                                    : 'bg-[#6366F1]/15 text-[#6366F1]';

                                                const matchedPost = item.post_id
                                                    ? posts.find((p) => p.id === item.post_id)
                                                    : null;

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
                                                                <div className="text-sm font-medium text-[#111827]">
                                                                    {item.description}
                                                                </div>
                                                                {item.exact_time && (
                                                                    <div className="mt-0.5 text-[11px] text-gray-400">
                                                                        {item.exact_time}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="flex shrink-0 items-center gap-2.5">
                                                            {matchedPost && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setViewingHistoryPost(matchedPost)}
                                                                    className="rounded-[3px] bg-[#6366F1] px-2.5 py-1 text-[11px] font-semibold text-[#fff] transition hover:bg-[#4F46E5]"
                                                                >
                                                                    View
                                                                </button>
                                                            )}
                                                            <span className="text-xs text-gray-400">
                                                                {item.time_ago}
                                                            </span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* SECTION: PROFILE */}
                        {isAuthenticated && activeSection === 'profile' && (
                            <div className="space-y-5">
                                <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                                    <h2 className="font-heading text-lg font-bold uppercase text-[#6366F1]">
                                        My Profile
                                    </h2>

                                    <div className="mt-4 flex items-center gap-4">
                                        {avatarPreview || user.avatar ? (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setViewingProfilePhoto(avatarPreview || user.avatar)
                                                }
                                                title="View profile photo"
                                                className="shrink-0 cursor-pointer rounded-full transition hover:opacity-90 focus:outline-none"
                                            >
                                                <UserAvatar
                                                    name={user.name}
                                                    avatar={avatarPreview || user.avatar}
                                                    sizeClass="h-16 w-16 text-2xl"
                                                />
                                            </button>
                                        ) : (
                                            <UserAvatar
                                                name={user.name}
                                                avatar={null}
                                                sizeClass="h-16 w-16 text-2xl"
                                            />
                                        )}
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg font-bold text-[#111827]">
                                                    {user.name}
                                                </span>
                                                <span className="rounded-[3px] bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                                                    Online
                                                </span>
                                            </div>
                                            <div className="text-sm text-gray-500">{user.email}</div>
                                            {user.phone && (
                                                <div className="text-sm text-gray-500">{user.phone}</div>
                                            )}
                                        </div>
                                    </div>

                                    <form onSubmit={submitProfile} className="mt-6 space-y-3.5">
                                        <div>
                                            <label
                                                htmlFor="profile_avatar"
                                                className="block font-medium text-[#111827]"
                                            >
                                                Profile Photo
                                            </label>
                                            <MediaUploadBox
                                                id="profile_avatar"
                                                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                                                previewUrl={avatarPreview}
                                                previewType="image"
                                                label="Click or drag to upload profile photo"
                                                sublabel="PNG, JPG, JPEG, WEBP"
                                                onFileSelect={(file) => {
                                                    profileForm.setData('avatar', file);
                                                    setAvatarPreview(URL.createObjectURL(file));
                                                }}
                                                onClear={() => {
                                                    profileForm.setData('avatar', null);
                                                    setAvatarPreview(null);
                                                }}
                                            />
                                            {profileErrors.avatar && (
                                                <p className="mt-1 text-xs text-red-600">
                                                    {profileErrors.avatar}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block font-medium text-[#111827]">
                                                Your name
                                            </label>
                                            <input
                                                type="text"
                                                value={profileForm.data.name}
                                                onChange={(e) =>
                                                    profileForm.setData('name', e.target.value)
                                                }
                                                className="mt-1 block w-full rounded-[3px] border border-[rgb(128_128_128_/_23%)] px-[18px] py-2 text-[#111827]"
                                                required
                                            />
                                            {profileErrors.name && (
                                                <p className="mt-1 text-xs text-red-600">
                                                    {profileErrors.name}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block font-medium text-[#111827]">
                                                Your email
                                            </label>
                                            <input
                                                type="email"
                                                value={profileForm.data.email}
                                                onChange={(e) =>
                                                    profileForm.setData('email', e.target.value)
                                                }
                                                className="mt-1 block w-full rounded-[3px] border border-[rgb(128_128_128_/_23%)] px-[18px] py-2 text-[#111827]"
                                                required
                                            />
                                            {profileErrors.email && (
                                                <p className="mt-1 text-xs text-red-600">
                                                    {profileErrors.email}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block font-medium text-[#111827]">
                                                Your Phone number
                                            </label>
                                            <input
                                                type="tel"
                                                inputMode="numeric"
                                                maxLength={10}
                                                pattern="\d{10}"
                                                value={profileForm.data.phone}
                                                onChange={(e) =>
                                                    profileForm.setData(
                                                        'phone',
                                                        e.target.value.replace(/\D/g, '').slice(0, 10)
                                                    )
                                                }
                                                className="mt-1 block w-full rounded-[3px] border border-[rgb(128_128_128_/_23%)] px-[18px] py-2 text-[#111827]"
                                            />
                                            {profileErrors.phone && (
                                                <p className="mt-1 text-xs text-red-600">
                                                    {profileErrors.phone}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between pt-1">
                                            {profileSaved && (
                                                <span className="text-sm font-medium text-emerald-600">
                                                    Profile updated!
                                                </span>
                                            )}
                                            <button
                                                type="submit"
                                                className="ml-auto rounded-[4px] bg-[#6366F1] px-6 py-2 font-semibold text-[#fff] hover:bg-[#4F46E5]"
                                            >
                                                Save Profile
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* SECTION: ALL FRIENDS (From Left Sidebar) */}
                        {isAuthenticated && activeSection === 'friends' && (
                            <div className="space-y-3">
                                <h2 className="font-heading text-lg font-bold uppercase text-[#6366F1]">
                                    All Friends ({friends.length})
                                </h2>

                                <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                                    {friends.length === 0 ? (
                                        <p className="text-[#111827]">
                                            No friends yet. Connect with members to see them here!
                                        </p>
                                    ) : (
                                        <div className="divide-y divide-[rgb(128_128_128_/_23%)]">
                                            {friends.map((friend) => {
                                                const isFriendActive = onlineUserIds.includes(friend.id);
                                                return (
                                                    <div
                                                        key={friend.id}
                                                        className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                                                    >
                                                        <button
                                                            type="button"
                                                            onClick={() => openUserProfile(friend)}
                                                            className="flex items-center gap-4 text-left hover:opacity-85"
                                                        >
                                                            <div className="relative shrink-0">
                                                                <UserAvatar
                                                                    name={friend.name}
                                                                    avatar={friend.avatar}
                                                                    sizeClass="h-16 w-16 text-xl"
                                                                />
                                                                <span
                                                                    className={`absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white ${isFriendActive
                                                                        ? 'bg-emerald-500'
                                                                        : 'bg-gray-300'
                                                                        }`}
                                                                />
                                                            </div>
                                                            <div>
                                                                <div className="text-base font-bold text-[#111827] hover:text-[#6366F1]">
                                                                    {friend.name}
                                                                </div>
                                                                <div className="text-xs text-gray-400">
                                                                    Connected {friend.connected_at}
                                                                </div>
                                                            </div>
                                                        </button>

                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => openChatWithFriend(friend)}
                                                                className="rounded-[4px] bg-[#6366F1] px-3.5 py-1.5 text-xs font-semibold text-[#fff] transition hover:bg-[#4F46E5]"
                                                            >
                                                                Start Chat
                                                            </button>
                                                            <span className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                                                Friend
                                                            </span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* SECTION: FRIEND REQUESTS (Incoming Only) */}
                        {isAuthenticated && activeSection === 'requests' && (
                            <div className="space-y-3">
                                <h2 className="font-heading text-lg font-bold uppercase text-[#6366F1]">
                                    Incoming Requests ({pendingRequests.length})
                                </h2>

                                <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                                    {pendingRequests.length === 0 ? (
                                        <p className="text-[#111827]">
                                            No pending friend requests right now.
                                        </p>
                                    ) : (
                                        <div className="divide-y divide-[rgb(128_128_128_/_23%)]">
                                            {pendingRequests.map((req) => (
                                                <div
                                                    key={req.id}
                                                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(128_128_128_/_23%)] bg-[#6366F1]/25 font-bold text-[#111827]">
                                                            {req.sender.name.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-[#111827]">
                                                                {req.sender.name}
                                                            </div>
                                                            <div className="text-xs text-gray-500">
                                                                {req.created_at}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleAcceptRequest(req.id)}
                                                            className="rounded-[4px] bg-emerald-600 px-4 py-1.5 font-semibold text-white transition hover:bg-emerald-700"
                                                        >
                                                            Accept
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeclineRequest(req.id)}
                                                            className="rounded-[4px] bg-red-600 px-4 py-1.5 font-semibold text-white transition hover:bg-red-700"
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* SECTION: SAVED POSTS */}
                        {isAuthenticated && activeSection === 'saved' && (
                            <div className="space-y-3">
                                <h2 className="font-heading text-lg font-bold uppercase text-[#6366F1]">
                                    Saved Posts ({savedPosts.length})
                                </h2>

                                {savedPosts.length === 0 ? (
                                    <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-8 text-center">
                                        <p className="text-[#111827]">
                                            No saved posts yet. Click the bookmark icon on any post to save it here!
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-5">
                                        {savedPosts.map((post) => (
                                            <PostCard
                                                key={post.id}
                                                post={post}
                                                isAuthenticated={isAuthenticated}
                                                onEdit={startEditPost}
                                                onDelete={requestDeletePost}
                                                onViewProfile={openUserProfile}
                                                onToast={showToast}
                                                onlineUserIds={onlineUserIds}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* SECTION: REAL-TIME CHATS (FRIENDS ONLY) */}
                        {isAuthenticated && activeSection === 'chats' && (
                            <div className="space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h2 className="font-heading text-lg font-bold uppercase text-[#6366F1]">
                                        Friend Chats
                                    </h2>
                                    {friends.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={
                                                selectedChatFriendIds.length > 0
                                                    ? deleteSelectedChats
                                                    : deleteAllChats
                                            }
                                            title={
                                                selectedChatFriendIds.length > 0
                                                    ? `Delete selected chats (${selectedChatFriendIds.length})`
                                                    : 'Delete all chats'
                                            }
                                            aria-label={
                                                selectedChatFriendIds.length > 0
                                                    ? 'Delete selected chats'
                                                    : 'Delete all chats'
                                            }
                                            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white text-red-600 transition hover:bg-red-50"
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-4 w-4"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                                strokeWidth={2}
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                />
                                            </svg>
                                        </button>
                                    )}
                                </div>

                                {friends.length === 0 ? (
                                    <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-8 text-center">
                                        <p className="text-[#111827]">
                                            You can only chat with accepted friends. Connect with members first!
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid overflow-hidden rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white md:grid-cols-3">
                                        {/* Friends List */}
                                        <div className="border-b border-[rgb(128_128_128_/_23%)] md:border-b-0 md:border-r">
                                            <div className="flex items-center justify-between border-b border-[rgb(128_128_128_/_23%)] px-4 py-3 text-xs font-bold uppercase text-gray-500">
                                                <span>Friends ({friends.length})</span>
                                                <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold normal-case text-[#111827]">
                                                    <input
                                                        type="checkbox"
                                                        checked={chatSelectionMode}
                                                        onChange={toggleSelectAllChats}
                                                        className="h-3.5 w-3.5 rounded-[2px] border-[rgb(128_128_128_/_23%)] text-[#6366F1] focus:ring-0"
                                                    />
                                                    <span>Select All</span>
                                                </label>
                                            </div>
                                            <div className="max-h-[240px] divide-y divide-[rgb(128_128_128_/_23%)] overflow-y-auto md:max-h-[calc(100vh-241px)] md:min-h-[495px]">
                                                {friends.map((friend) => {
                                                    const unread = unreadByFriend[friend.id] || 0;
                                                    const lastMsg = lastMessageByFriend[friend.id] || '';
                                                    const isSelected = activeChatFriend?.id === friend.id;
                                                    const isChecked = selectedChatFriendIds.includes(friend.id);
                                                    const isOnline = onlineUserIds.includes(friend.id);

                                                    return (
                                                        <div
                                                            key={friend.id}
                                                            className={`group flex w-full items-center justify-between gap-2 px-4 py-3 transition ${isSelected
                                                                ? 'bg-[#6366F1]/20'
                                                                : 'hover:bg-[#fff]'
                                                                }`}
                                                        >
                                                            {chatSelectionMode && (
                                                                <input
                                                                    type="checkbox"
                                                                    checked={isChecked}
                                                                    onChange={() => toggleSelectChatFriend(friend.id)}
                                                                    aria-label={`Select chat with ${friend.name}`}
                                                                    className="h-3.5 w-3.5 shrink-0 cursor-pointer rounded-[2px] border-[rgb(128_128_128_/_23%)] text-[#6366F1] focus:ring-0"
                                                                />
                                                            )}
                                                            <button
                                                                type="button"
                                                                onClick={() => openChatWithFriend(friend)}
                                                                className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                                                            >
                                                                <div className="flex min-w-0 items-center gap-3">
                                                                    <div className="relative shrink-0">
                                                                        <UserAvatar
                                                                            name={friend.name}
                                                                            avatar={friend.avatar}
                                                                            sizeClass="h-10 w-10 text-xs"
                                                                        />
                                                                        <span
                                                                            className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${isOnline
                                                                                ? 'bg-emerald-500'
                                                                                : 'bg-gray-300'
                                                                                }`}
                                                                        />
                                                                    </div>
                                                                    <div className="min-w-0">
                                                                        <div className="truncate text-sm font-bold text-[#111827]">
                                                                            {friend.name}
                                                                        </div>
                                                                        <div
                                                                            className={`text-[11px] font-medium ${isOnline
                                                                                ? 'text-emerald-600'
                                                                                : 'text-gray-400'
                                                                                }`}
                                                                        >
                                                                            {isOnline ? 'Online' : 'Offline'}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="flex max-w-[100px] shrink-0 items-center gap-1.5">
                                                                    {lastMsg && (
                                                                        <span
                                                                            className={`truncate text-xs ${unread > 0
                                                                                ? 'font-semibold text-[#111827]'
                                                                                : 'text-gray-400'
                                                                                }`}
                                                                        >
                                                                            {lastMsg}
                                                                        </span>
                                                                    )}
                                                                    {unread > 0 && (
                                                                        <span className="shrink-0 rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">
                                                                            {unread}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => deleteSingleChat(friend)}
                                                                title={`Delete chat with ${friend.name}`}
                                                                aria-label={`Delete chat with ${friend.name}`}
                                                                className="shrink-0 rounded-[3px] p-1 text-gray-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
                                                            >
                                                                <svg
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                    className="h-4 w-4"
                                                                    fill="none"
                                                                    viewBox="0 0 24 24"
                                                                    stroke="currentColor"
                                                                    strokeWidth={1.8}
                                                                >
                                                                    <path
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                                    />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Active Chat Thread */}
                                        <div className="flex h-[calc(100vh-196px)] min-h-[540px] flex-col md:col-span-2">
                                            {!activeChatFriend ? (
                                                <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                                                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[rgb(128_128_128_/_23%)] bg-[#6366F1]/25 text-[#111827]">
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            className="h-7 w-7"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                            strokeWidth={1.8}
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
                                                            />
                                                        </svg>
                                                    </div>
                                                    <p className="mt-3 text-sm font-medium text-[#111827]">
                                                        Select a friend on the left to start chatting
                                                    </p>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="flex items-center justify-between border-b border-[rgb(128_128_128_/_23%)] bg-white px-4 py-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="relative">
                                                                <UserAvatar
                                                                    name={activeChatFriend.name}
                                                                    avatar={activeChatFriend.avatar}
                                                                    sizeClass="h-10 w-10 text-xs"
                                                                />
                                                                <span
                                                                    className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${onlineUserIds.includes(
                                                                        activeChatFriend.id
                                                                    )
                                                                        ? 'bg-emerald-500'
                                                                        : 'bg-gray-300'
                                                                        }`}
                                                                />
                                                            </div>
                                                            <div>
                                                                <div className="text-sm font-bold text-[#111827]">
                                                                    {activeChatFriend.name}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => deleteSingleChat(activeChatFriend)}
                                                            title={`Delete chat with ${activeChatFriend.name}`}
                                                            aria-label={`Delete chat with ${activeChatFriend.name}`}
                                                            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white text-red-600 transition hover:bg-red-50"
                                                        >
                                                            <svg
                                                                xmlns="http://www.w3.org/2000/svg"
                                                                className="h-4 w-4"
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                stroke="currentColor"
                                                                strokeWidth={2}
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                                />
                                                            </svg>
                                                        </button>
                                                    </div>

                                                    <div
                                                        ref={chatScrollRef}
                                                        className="flex-1 space-y-3 overflow-y-auto bg-[#fafafa] p-4"
                                                    >
                                                        {chatMessages.length === 0 ? (
                                                            <p className="py-10 text-center text-sm text-gray-400">
                                                                No messages yet. Say hi to {activeChatFriend.name}!
                                                            </p>
                                                        ) : (
                                                            chatMessages.map((msg) => {
                                                                const isMine = msg.sender_id === user.id;
                                                                return (
                                                                    <div
                                                                        key={msg.id}
                                                                        className={`group flex items-end gap-1.5 ${isMine
                                                                            ? 'justify-end'
                                                                            : 'justify-start'
                                                                            }`}
                                                                    >
                                                                        {isMine && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => deleteChatMessage(msg)}
                                                                                title="Delete message"
                                                                                aria-label="Delete message"
                                                                                className="mb-1 rounded-[3px] p-1 text-gray-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
                                                                            >
                                                                                <svg
                                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                                    className="h-3.5 w-3.5"
                                                                                    fill="none"
                                                                                    viewBox="0 0 24 24"
                                                                                    stroke="currentColor"
                                                                                    strokeWidth={1.8}
                                                                                >
                                                                                    <path
                                                                                        strokeLinecap="round"
                                                                                        strokeLinejoin="round"
                                                                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                                                    />
                                                                                </svg>
                                                                            </button>
                                                                        )}
                                                                        <div
                                                                            className={`max-w-[75%] rounded-[14px] px-4 py-2.5 shadow-sm ${isMine
                                                                                ? 'rounded-br-[3px] bg-[#6366F1] text-[#fff]'
                                                                                : 'rounded-bl-[3px] border border-[rgb(128_128_128_/_23%)] bg-white text-[#111827]'
                                                                                }`}
                                                                        >
                                                                            <div className="text-sm leading-relaxed">
                                                                                {msg.body}
                                                                            </div>
                                                                            <div
                                                                                className={`mt-1 text-right text-[10px] ${isMine
                                                                                    ? 'text-sky-100'
                                                                                    : 'text-gray-400'
                                                                                    }`}
                                                                            >
                                                                                {msg.created_at}
                                                                            </div>
                                                                        </div>
                                                                        {!isMine && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => deleteChatMessage(msg)}
                                                                                title="Delete message"
                                                                                aria-label="Delete message"
                                                                                className="mb-1 rounded-[3px] p-1 text-gray-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
                                                                            >
                                                                                <svg
                                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                                    className="h-3.5 w-3.5"
                                                                                    fill="none"
                                                                                    viewBox="0 0 24 24"
                                                                                    stroke="currentColor"
                                                                                    strokeWidth={1.8}
                                                                                >
                                                                                    <path
                                                                                        strokeLinecap="round"
                                                                                        strokeLinejoin="round"
                                                                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                                                    />
                                                                                </svg>
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                );
                                                            })
                                                        )}
                                                    </div>

                                                    <form
                                                        onSubmit={sendChatMessage}
                                                        className="flex items-center gap-2 border-t border-[rgb(128_128_128_/_23%)] bg-white p-3"
                                                    >
                                                        <input
                                                            type="text"
                                                            value={chatInput}
                                                            onChange={(e) => setChatInput(e.target.value)}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                                    e.preventDefault();
                                                                    sendChatMessage(e);
                                                                }
                                                            }}
                                                            placeholder={`Message ${activeChatFriend.name}...`}
                                                            className="flex-1 rounded-full border border-[rgb(128_128_128_/_23%)] bg-gray-50/70 px-[18px] py-2 text-[#111827] focus:border-[rgb(128_128_128_/_23%)] focus:bg-white focus:outline-none focus:ring-0"
                                                        />
                                                        <button
                                                            type="submit"
                                                            disabled={sendingChat || !chatInput.trim()}
                                                            className="rounded-full bg-[#6366F1] px-5 py-2 font-semibold text-[#fff] transition hover:bg-[#4F46E5] disabled:opacity-50"
                                                        >
                                                            Send
                                                        </button>
                                                    </form>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* SECTION: VIEW MEMBER / FRIEND PROFILE */}
                        {isAuthenticated && activeSection === 'userProfile' && viewingUser && (() => {
                            const profilePosts = posts.filter((p) => p.user.id === viewingUser.id);
                            const matchedFriend = friends.find((f) => f.id === viewingUser.id);
                            const matchedMember = members.find((m) => m.id === viewingUser.id);
                            const profileData = matchedFriend || matchedMember || viewingUser;
                            const isProfileActive = onlineUserIds.includes(profileData.id);

                            return (
                                <div className="space-y-5">
                                    <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                                        <div className="flex flex-wrap items-center justify-between gap-4">
                                            <div className="flex items-center gap-4">
                                                <div className="relative shrink-0">
                                                    {profileData.avatar ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setViewingProfilePhoto(profileData.avatar)
                                                            }
                                                            title="View profile photo"
                                                            className="block cursor-pointer rounded-full transition hover:opacity-90 focus:outline-none"
                                                        >
                                                            <UserAvatar
                                                                name={profileData.name}
                                                                avatar={profileData.avatar}
                                                                sizeClass="h-20 w-20 text-2xl"
                                                            />
                                                        </button>
                                                    ) : (
                                                        <UserAvatar
                                                            name={profileData.name}
                                                            avatar={null}
                                                            sizeClass="h-20 w-20 text-2xl"
                                                        />
                                                    )}
                                                    <span
                                                        className={`absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white ${isProfileActive
                                                            ? 'bg-emerald-500'
                                                            : 'bg-gray-300'
                                                            }`}
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h2 className="font-heading text-xl font-bold text-[#6366F1]">
                                                            {profileData.name}
                                                        </h2>
                                                        <span
                                                            className={`rounded-[3px] px-2 py-0.5 text-[10px] font-bold uppercase ${isProfileActive
                                                                ? 'bg-emerald-100 text-emerald-700'
                                                                : 'bg-gray-100 text-gray-500'
                                                                }`}
                                                        >
                                                            {isProfileActive ? 'Online' : 'Offline'}
                                                        </span>
                                                    </div>
                                                    {profileData.email && (
                                                        <p className="text-sm text-[#111827]">
                                                            <span className="font-semibold">Email:</span>{' '}
                                                            {profileData.email}
                                                        </p>
                                                    )}
                                                    {profileData.phone && (
                                                        <p className="text-sm text-[#111827]">
                                                            <span className="font-semibold">Phone:</span>{' '}
                                                            {profileData.phone}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div>
                                                {matchedFriend ? (
                                                    <span className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700">
                                                        Friend
                                                    </span>
                                                ) : matchedMember?.connection_status === 'none' ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleConnect(matchedMember.id)}
                                                        className="rounded-[4px] bg-[#6366F1] px-4 py-2 text-xs font-semibold text-[#fff] hover:bg-[#4F46E5]"
                                                    >
                                                        Connect
                                                    </button>
                                                ) : matchedMember?.connection_status === 'pending_sent' ? (
                                                    <button
                                                        type="button"
                                                        disabled
                                                        className="cursor-not-allowed rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-gray-100 px-4 py-2 text-xs font-semibold text-gray-500"
                                                    >
                                                        Sent
                                                    </button>
                                                ) : matchedMember?.connection_status === 'pending_received' ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleAcceptRequest(matchedMember.request_id)
                                                        }
                                                        className="rounded-[4px] bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                                                    >
                                                        Accept
                                                    </button>
                                                ) : null}
                                            </div>
                                        </div>
                                    </div>

                                    <h3 className="font-heading text-base font-bold uppercase text-[#6366F1]">
                                        Posts ({profilePosts.length})
                                    </h3>

                                    {profilePosts.length === 0 ? (
                                        <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-8 text-center">
                                            <p className="text-[#111827]">
                                                {profileData.name} hasn&apos;t shared any posts yet.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-5">
                                            {profilePosts.map((post) => (
                                                <PostCard
                                                    key={post.id}
                                                    post={post}
                                                    isAuthenticated={isAuthenticated}
                                                    onEdit={startEditPost}
                                                    onViewProfile={openUserProfile}
                                                    onToast={showToast}
                                                    onlineUserIds={onlineUserIds}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })()}

                        {/* SECTION: HOME FEED */}
                        {activeSection === 'home' && (() => {
                            const storyUsersMap = new Map();
                            if (user) {
                                const myStories = posts.filter(
                                    (p) => p.post_type === 'story' && p.user.id === user.id
                                );
                                if (myStories.length > 0) {
                                    storyUsersMap.set(user.id, { user, items: myStories });
                                }
                            }
                            friends.forEach((friend) => {
                                const friendStories = posts.filter(
                                    (p) => p.post_type === 'story' && p.user.id === friend.id
                                );
                                storyUsersMap.set(friend.id, {
                                    user: friend,
                                    items: friendStories,
                                });
                            });
                            posts
                                .filter((p) => p.post_type === 'story')
                                .forEach((storyPost) => {
                                    if (!storyUsersMap.has(storyPost.user.id)) {
                                        storyUsersMap.set(storyPost.user.id, {
                                            user: storyPost.user,
                                            items: posts.filter(
                                                (p) =>
                                                    p.post_type === 'story' &&
                                                    p.user.id === storyPost.user.id
                                            ),
                                        });
                                    }
                                });
                            const storyEntries = Array.from(storyUsersMap.values());

                            return (
                                <>
                                    {/* Stories Row (Horizontally scrollable on desktop & phone) */}
                                    {storyEntries.length > 0 && (
                                        <div className="flex w-full max-w-full flex-nowrap gap-5 overflow-x-auto border-b border-[rgb(128_128_128_/_23%)] pb-4">
                                            {storyEntries.map(({ user: storyUser, items }) => (
                                                <button
                                                    type="button"
                                                    key={storyUser.id}
                                                    onClick={() => {
                                                        if (items.length > 0) {
                                                            setViewingStory({
                                                                user: storyUser,
                                                                items,
                                                                index: 0,
                                                            });
                                                        } else {
                                                            openUserProfile(storyUser);
                                                        }
                                                    }}
                                                    className="flex shrink-0 flex-col items-center gap-1 hover:opacity-85"
                                                >
                                                    <div
                                                        className={`relative flex h-16 w-16 items-center justify-center rounded-full p-[2.5px] ${items.length > 0
                                                            ? 'bg-gradient-to-tr from-[#6366F1] via-pink-500 to-amber-500'
                                                            : 'bg-gradient-to-tr from-amber-500 via-pink-500 to-sky-500'
                                                            }`}
                                                    >
                                                        <UserAvatar
                                                            name={storyUser.name}
                                                            avatar={storyUser.avatar}
                                                            sizeClass="h-full w-full text-base border-2 border-white"
                                                        />
                                                        <span
                                                            className={`absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white ${(user && storyUser.id === user.id) ||
                                                                onlineUserIds.includes(storyUser.id)
                                                                ? 'bg-emerald-500'
                                                                : 'bg-gray-300'
                                                                }`}
                                                        />
                                                    </div>
                                                    <span className="max-w-[64px] truncate text-[11px] text-[#111827]">
                                                        {storyUser.name.split(' ')[0]}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* Feed Filter Bar */}
                                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white px-4 py-3">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {[
                                                { key: 'all', label: 'All' },
                                                { key: 'post', label: 'Posts' },
                                                { key: 'story', label: 'Stories' },
                                            ].map((filterTab) => {
                                                const active = feedFilter === filterTab.key;
                                                return (
                                                    <button
                                                        key={filterTab.key}
                                                        type="button"
                                                        onClick={() => setFeedFilter(filterTab.key)}
                                                        className={`rounded-[4px] px-3.5 py-1.5 text-xs font-semibold transition ${active
                                                            ? 'bg-[#6366F1] text-[#fff]'
                                                            : 'border border-[rgb(128_128_128_/_23%)] bg-white text-[#111827] hover:bg-gray-50'
                                                            }`}
                                                    >
                                                        {filterTab.label}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Posts Feed */}
                                    {filteredPosts.length === 0 ? (
                                        <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-10 text-center">
                                            <h2 className="font-heading text-lg font-bold text-[#6366F1]">
                                                {searchQuery
                                                    ? 'No matching posts found'
                                                    : feedFilter !== 'all'
                                                        ? `No ${feedFilter} items yet`
                                                        : 'No posts yet'}
                                            </h2>
                                            <p className="mt-1.5 text-sm text-[#111827]">
                                                {searchQuery
                                                    ? 'Try searching with a different keyword.'
                                                    : isAuthenticated
                                                        ? 'Click Create to share a post, story, article, photo, or video!'
                                                        : 'Sign in or create an account to share your first post.'}
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-5">
                                            {filteredPosts.slice(0, visibleFeedCount).map((post) => (
                                                <PostCard
                                                    key={post.id}
                                                    post={post}
                                                    isAuthenticated={isAuthenticated}
                                                    onEdit={startEditPost}
                                                    onDelete={requestDeletePost}
                                                    onViewProfile={openUserProfile}
                                                    onToast={showToast}
                                                    onlineUserIds={onlineUserIds}
                                                />
                                            ))}
                                            {visibleFeedCount < filteredPosts.length && (
                                                <div
                                                    ref={feedSentinelRef}
                                                    className="py-4 text-center text-xs font-medium text-gray-400"
                                                >
                                                    Loading more posts...
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </>
                            );
                        })()}
                    </div>
                </main>

                {/* Right Sidebar (Incoming Friend Requests on Top + Unknown Members) */}
                <aside className="hidden w-[290px] shrink-0 border-l border-[rgb(128_128_128_/_23%)] py-6 pl-5 xl:block xl:overflow-y-auto">
                    <div className="space-y-5">
                        {/* Incoming Friend Requests Panel (On Top) */}
                        {isAuthenticated && pendingRequests.length > 0 && (
                            <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-3.5">
                                <div className="mb-3 flex items-center justify-between">
                                    <span className="text-xs font-bold uppercase text-[#6366F1]">
                                        Friend Requests ({pendingRequests.length})
                                    </span>
                                </div>
                                <div className="max-h-[240px] space-y-3 overflow-y-auto pr-1">
                                    {pendingRequests.map((req) => (
                                        <div
                                            key={req.id}
                                            className="space-y-2 border-b border-[rgb(128_128_128_/_23%)] pb-2.5 last:border-b-0 last:pb-0"
                                        >
                                            <button
                                                type="button"
                                                onClick={() => openUserProfile(req.sender)}
                                                className="flex min-w-0 items-center gap-2.5 text-left hover:opacity-80"
                                            >
                                                <UserAvatar
                                                    name={req.sender.name}
                                                    avatar={req.sender.avatar}
                                                    sizeClass="h-8 w-8 text-xs"
                                                />
                                                <div className="min-w-0">
                                                    <div className="truncate text-xs font-bold text-[#111827] hover:text-[#6366F1]">
                                                        {req.sender.name}
                                                    </div>
                                                    <div className="text-[11px] text-gray-400">
                                                        {req.created_at}
                                                    </div>
                                                </div>
                                            </button>
                                            <div className="flex gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => handleAcceptRequest(req.id)}
                                                    className="flex-1 rounded-[3px] bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
                                                >
                                                    Accept
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeclineRequest(req.id)}
                                                    className="flex-1 rounded-[3px] bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-red-700"
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Unknown Members Only */}
                        <div>
                            <div className="mb-3 flex items-center justify-between">
                                <span className="text-xs font-bold uppercase text-gray-500">
                                    Members ({members.length})
                                </span>
                            </div>

                            {members.length === 0 ? (
                                <p className="text-xs text-gray-400">
                                    No unknown members left to connect with.
                                </p>
                            ) : (
                                <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
                                    {members.map((member) => (
                                        <div
                                            key={member.id}
                                            className="flex items-center justify-between gap-2"
                                        >
                                            <button
                                                type="button"
                                                onClick={() => openUserProfile(member)}
                                                className="flex min-w-0 items-center gap-2.5 text-left hover:opacity-80"
                                            >
                                                <div className="relative shrink-0">
                                                    <UserAvatar
                                                        name={member.name}
                                                        avatar={member.avatar}
                                                        sizeClass="h-8 w-8 text-xs"
                                                    />
                                                    <span
                                                        className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${onlineUserIds.includes(member.id)
                                                            ? 'bg-emerald-500'
                                                            : 'bg-gray-300'
                                                            }`}
                                                    />
                                                </div>
                                                <div className="truncate">
                                                    <div className="truncate text-xs font-bold text-[#111827] hover:text-[#6366F1]">
                                                        {member.name}
                                                    </div>
                                                    <div
                                                        className={`text-[11px] font-medium ${onlineUserIds.includes(member.id)
                                                            ? 'text-emerald-600'
                                                            : 'text-gray-400'
                                                            }`}
                                                    >
                                                        {onlineUserIds.includes(member.id)
                                                            ? 'Online'
                                                            : 'Offline'}
                                                    </div>
                                                </div>
                                            </button>

                                            {member.connection_status === 'none' && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleConnect(member.id)}
                                                    className="shrink-0 rounded-[3px] bg-[#6366F1] px-2.5 py-1 text-[11px] font-semibold text-[#fff] transition hover:bg-[#4F46E5]"
                                                >
                                                    Connect
                                                </button>
                                            )}

                                            {member.connection_status === 'pending_sent' && (
                                                <button
                                                    type="button"
                                                    disabled
                                                    className="shrink-0 cursor-not-allowed rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-500"
                                                >
                                                    Sent
                                                </button>
                                            )}

                                            {member.connection_status === 'pending_received' && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleAcceptRequest(member.request_id)
                                                    }
                                                    className="shrink-0 rounded-[3px] bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                                                >
                                                    Accept
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </aside>
            </div>

            <footer className="shrink-0 border-t border-[rgb(128_128_128_/_23%)] bg-white">
                <div className="mx-auto flex max-w-[1500px] items-center justify-center px-[18px] py-4 text-xs text-gray-500">
                    <p className="text-xs text-gray-500">
                        © 2026 <span className="font-semibold text-[#111827]">Friend Zone</span>. All rights reserved.
                    </p>
                </div>
            </footer>

            {/* Mobile / Tablet Bottom Navigation Bar */}
            {isAuthenticated && (
                <nav className="fixed inset-x-0 bottom-0 z-30 flex flex-nowrap items-center justify-start gap-3 overflow-x-auto border-t border-[rgb(128_128_128_/_23%)] bg-white/95 px-3 py-2 backdrop-blur sm:justify-around lg:hidden">
                    <button
                        type="button"
                        onClick={() => navigateSection('home')}
                        className={`flex shrink-0 flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] font-semibold ${activeSection === 'home' ? 'text-[#6366F1]' : 'text-[#111827]'
                            }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z" />
                            <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.43z" />
                        </svg>
                        <span>Home</span>
                    </button>

                    <button
                        type="button"
                        onClick={startCreatePost}
                        className={`flex shrink-0 flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] font-semibold ${activeSection === 'create' ? 'text-[#6366F1]' : 'text-[#111827]'
                            }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Create</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => navigateSection('friends')}
                        className={`flex shrink-0 flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] font-semibold ${activeSection === 'friends' ? 'text-[#6366F1]' : 'text-[#111827]'
                            }`}
                    >
                        <span className="relative inline-flex">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {friends.length > 0 && (
                                <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#6366F1] px-1 text-[9px] font-bold text-white shadow-sm">
                                    {friends.length}
                                </span>
                            )}
                        </span>
                        <span>Friends</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => navigateSection('saved')}
                        className={`flex shrink-0 flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] font-semibold ${activeSection === 'saved' ? 'text-[#6366F1]' : 'text-[#111827]'
                            }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
                        </svg>
                        <span>Saved</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => navigateSection('profile')}
                        className={`flex shrink-0 flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] font-semibold ${activeSection === 'profile' ? 'text-[#6366F1]' : 'text-[#111827]'
                            }`}
                    >
                        <UserAvatar
                            name={user.name}
                            avatar={user.avatar}
                            sizeClass="h-5 w-5 text-[10px]"
                        />
                        <span>Profile</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => navigateSection('settings')}
                        className={`flex shrink-0 flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] font-semibold ${activeSection === 'settings' ? 'text-[#6366F1]' : 'text-[#111827]'
                            }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>History</span>
                    </button>

                    <button
                        type="button"
                        onClick={requestLogout}
                        className="flex shrink-0 flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] font-semibold text-red-600"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                        </svg>
                        <span>Logout</span>
                    </button>
                </nav>
            )}

            <Toaster toasts={toasts} onDismiss={dismissToast} />

            <ConfirmModal
                open={confirmState.open}
                title={confirmState.title}
                message={confirmState.message}
                confirmText={confirmState.confirmText}
                danger={confirmState.danger}
                onConfirm={() => confirmState.onConfirm?.()}
                onCancel={closeConfirm}
            />

            {viewingProfilePhoto && (
                <div
                    onClick={() => setViewingProfilePhoto(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative flex items-center justify-center"
                    >
                        <button
                            type="button"
                            onClick={() => setViewingProfilePhoto(null)}
                            aria-label="Close profile photo"
                            className="absolute -right-3 -top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[rgb(128_128_128_/_23%)] bg-white text-base font-bold text-[#111827] shadow-md transition hover:bg-gray-100"
                        >
                            ×
                        </button>
                        <div className="flex h-72 w-72 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-white shadow-2xl sm:h-96 sm:w-96">
                            <img
                                src={viewingProfilePhoto}
                                alt="Profile photo"
                                className="h-full w-full object-contain"
                            />
                        </div>
                    </div>
                </div>
            )}

            {viewingHistoryPost && (
                <div
                    onClick={() => setViewingHistoryPost(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-[6px] border border-[rgb(128_128_128_/_23%)] bg-white shadow-xl"
                    >
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[rgb(128_128_128_/_23%)] bg-white px-4 py-3">
                            <span className="font-heading text-sm font-bold uppercase text-[#6366F1]">
                                {viewingHistoryPost.post_type === 'story' ? 'Story' : 'Post'} Preview
                            </span>
                            <button
                                type="button"
                                onClick={() => setViewingHistoryPost(null)}
                                aria-label="Close preview"
                                className="flex h-7 w-7 items-center justify-center rounded-full border border-[rgb(128_128_128_/_23%)] text-sm font-bold text-[#111827] hover:bg-gray-100"
                            >
                                ×
                            </button>
                        </div>
                        <div className="p-4">
                            <PostCard
                                post={viewingHistoryPost}
                                isAuthenticated={isAuthenticated}
                                onEdit={(p) => {
                                    setViewingHistoryPost(null);
                                    startEditPost(p);
                                }}
                                onDelete={(p) => {
                                    setViewingHistoryPost(null);
                                    requestDeletePost(p);
                                }}
                                onViewProfile={(u) => {
                                    setViewingHistoryPost(null);
                                    openUserProfile(u);
                                }}
                                onToast={showToast}
                                onlineUserIds={onlineUserIds}
                            />
                        </div>
                    </div>
                </div>
            )}

            {viewingStory && viewingStory.items[viewingStory.index] && (() => {
                const currentStory = viewingStory.items[viewingStory.index];
                return (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
                        <div className="relative w-full max-w-md overflow-hidden rounded-[6px] border border-[rgb(128_128_128_/_23%)] bg-white shadow-xl">
                            <div className="flex items-center justify-between border-b border-[rgb(128_128_128_/_23%)] px-4 py-3">
                                <div className="flex items-center gap-2.5">
                                    <UserAvatar
                                        name={viewingStory.user.name}
                                        avatar={viewingStory.user.avatar}
                                        sizeClass="h-8 w-8 text-xs"
                                    />
                                    <div>
                                        <div className="text-sm font-bold text-[#6366F1]">
                                            {viewingStory.user.name}
                                        </div>
                                        <div className="text-[11px] text-gray-400">
                                            {currentStory.created_at} • Story {viewingStory.index + 1}/
                                            {viewingStory.items.length}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setViewingStory(null)}
                                    aria-label="Close story"
                                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[rgb(128_128_128_/_23%)] text-sm font-bold text-[#111827] hover:bg-gray-100"
                                >
                                    ×
                                </button>
                            </div>

                            {currentStory.media_url && (
                                <div className="bg-black/5">
                                    {currentStory.media_type === 'video' ? (
                                        <video
                                            src={currentStory.media_url}
                                            controls
                                            autoPlay
                                            className="h-[350px] w-full bg-black object-contain"
                                        />
                                    ) : (
                                        <img
                                            src={currentStory.media_url}
                                            alt={currentStory.heading || 'Story'}
                                            className="h-[350px] w-full object-contain"
                                        />
                                    )}
                                </div>
                            )}

                            {(currentStory.heading || currentStory.caption) && (
                                <div className="space-y-1 p-4">
                                    {currentStory.heading && (
                                        <h3 className="font-heading text-base font-bold text-[#6366F1]">
                                            {currentStory.heading}
                                        </h3>
                                    )}
                                    {currentStory.caption && (
                                        <div
                                            className="text-sm text-[#111827]"
                                            dangerouslySetInnerHTML={{ __html: currentStory.caption }}
                                        />
                                    )}
                                </div>
                            )}

                            {viewingStory.items.length > 1 && (
                                <div className="flex items-center justify-between border-t border-[rgb(128_128_128_/_23%)] px-4 py-2.5">
                                    <button
                                        type="button"
                                        disabled={viewingStory.index === 0}
                                        onClick={() =>
                                            setViewingStory((prev) => ({
                                                ...prev,
                                                index: Math.max(0, prev.index - 1),
                                            }))
                                        }
                                        className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] px-3 py-1 text-xs font-semibold text-[#111827] disabled:opacity-40"
                                    >
                                        Previous
                                    </button>
                                    <button
                                        type="button"
                                        disabled={viewingStory.index >= viewingStory.items.length - 1}
                                        onClick={() =>
                                            setViewingStory((prev) => ({
                                                ...prev,
                                                index: Math.min(prev.items.length - 1, prev.index + 1),
                                            }))
                                        }
                                        className="rounded-[4px] bg-[#6366F1] px-3 py-1 text-xs font-semibold text-[#fff] disabled:opacity-40"
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}
