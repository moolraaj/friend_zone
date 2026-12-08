import ConfirmModal from '@/Components/ConfirmModal';
import RichTextEditor from '@/Components/RichTextEditor';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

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
                className={`text-base leading-snug text-[#222222] [&_ul]:list-disc [&_ul]:pl-5 ${
                    expanded ? '' : 'line-clamp-5'
                }`}
                dangerouslySetInnerHTML={{ __html: html }}
            />
            {(isOverflowing || expanded) && (
                <button
                    type="button"
                    onClick={() => setExpanded((prev) => !prev)}
                    className="mt-1 text-sm font-semibold text-[#0ea5e9] underline hover:text-sky-600"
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
            className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full border border-[rgb(128_128_128_/_23%)] bg-sky-50 font-bold text-[#0ea5e9]`}
        >
            {name.charAt(0).toUpperCase()}
        </div>
    );
}

function PostCard({ post, isAuthenticated, onEdit, onDelete, onViewProfile }) {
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
        router.post(route('posts.like', post.id), {}, { preserveScroll: true });
    };

    const handleDislike = () => {
        if (!isAuthenticated) {
            router.visit(route('login'));
            return;
        }
        router.post(route('posts.dislike', post.id), {}, { preserveScroll: true });
    };

    const handleShare = () => {
        if (!isAuthenticated) {
            router.visit(route('login'));
            return;
        }
        const shareUrl = `${window.location.origin}/?post=${post.id}`;
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(shareUrl).catch(() => {});
        }
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2000);
        router.post(route('posts.share', post.id), {}, { preserveScroll: true });
    };

    const handleSave = () => {
        if (!isAuthenticated) {
            router.visit(route('login'));
            return;
        }
        router.post(route('posts.save', post.id), {}, { preserveScroll: true });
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
                onSuccess: () => setCommentText(''),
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
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-sky-500 p-[2px]">
                        <UserAvatar
                            name={post.user.name}
                            avatar={post.user.avatar}
                            sizeClass="h-full w-full text-xs"
                        />
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-[#222222] hover:text-[#0ea5e9]">
                            {post.user.name}
                        </span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">{post.created_at}</span>
                    </div>
                </button>

                <div className="flex items-center gap-3">
                    {post.is_owner && (
                        <>
                            <button
                                type="button"
                                onClick={() => onEdit(post)}
                                className="text-xs font-semibold text-[#0ea5e9] hover:underline"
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
                <div className="flex min-h-[180px] flex-col items-center justify-center border-y border-[rgb(128_128_128_/_23%)] bg-gradient-to-br from-sky-50 via-white to-slate-50 p-8 text-center">
                    {post.heading && (
                        <h3 className="mb-2 font-heading text-xl font-bold text-[#0ea5e9]">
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
                                className={`h-6 w-6 ${
                                    post.liked_by_me
                                        ? 'fill-red-500 text-red-500'
                                        : 'fill-none text-[#222222]'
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
                            <span className="text-xs font-semibold text-[#222222]">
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
                                className={`h-6 w-6 ${
                                    post.disliked_by_me
                                        ? 'fill-[#0ea5e9] text-[#0ea5e9]'
                                        : 'fill-none text-[#222222]'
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
                            <span className="text-xs font-semibold text-[#222222]">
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
                                className="h-6 w-6 text-[#222222]"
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
                            <span className="text-xs font-semibold text-[#222222]">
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
                                className="h-6 w-6 text-[#222222]"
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
                            <span className="text-xs font-semibold text-[#222222]">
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
                            className={`h-6 w-6 ${
                                post.saved_by_me
                                    ? 'fill-[#0ea5e9] text-[#0ea5e9]'
                                    : 'fill-none text-[#222222]'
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
                <div className="mt-2 text-sm font-bold text-[#222222]">
                    {post.likes_count} {post.likes_count === 1 ? 'like' : 'likes'}
                </div>

                {/* Heading & Caption (for media posts) */}
                {post.media_url && (post.heading || post.caption) && (
                    <div className="mt-2 space-y-1">
                        {post.heading && (
                            <h3 className="font-heading text-base font-bold text-[#0ea5e9]">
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
                                    className="text-sm font-semibold text-[#0ea5e9] underline hover:text-sky-600"
                                >
                                    View all comments ({post.comments.length})
                                </button>
                            </div>
                        ) : (
                            <div className="mt-2 rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-gray-50/40">
                                {/* Comments Header with Top / Down Arrows & Close */}
                                <div className="flex items-center justify-between border-b border-[rgb(128_128_128_/_23%)] bg-white px-3 py-1.5">
                                    <span className="text-xs font-bold text-[#0ea5e9]">
                                        All Comments ({post.comments.length})
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={scrollCommentsToTop}
                                            title="Go to top"
                                            aria-label="Scroll comments to top"
                                            className="flex h-6 w-6 items-center justify-center rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-white text-xs text-[#222222] hover:bg-gray-100"
                                        >
                                            ↑
                                        </button>
                                        <button
                                            type="button"
                                            onClick={scrollCommentsToBottom}
                                            title="Go to bottom"
                                            aria-label="Scroll comments to bottom"
                                            className="flex h-6 w-6 items-center justify-center rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-white text-xs text-[#222222] hover:bg-gray-100"
                                        >
                                            ↓
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowAllComments(false)}
                                            className="ml-1 text-xs font-semibold text-gray-500 underline hover:text-[#222222]"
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
                                                className="border-b border-[rgb(128_128_128_/_23%)] pb-1.5 text-xs text-[#222222] last:border-b-0 last:pb-0"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-bold">
                                                        {comment.user.name}
                                                    </span>
                                                    <span className="text-[10px] text-gray-400">
                                                        {comment.created_at}
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 text-xs text-[#222222]">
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
                            className="flex-1 border-none bg-transparent p-0 text-xs text-[#222222] placeholder-gray-400 focus:outline-none focus:ring-0"
                        />
                        <button
                            type="submit"
                            disabled={submittingComment || !commentText.trim()}
                            className="text-xs font-bold text-[#0ea5e9] hover:text-sky-700 disabled:opacity-40"
                        >
                            Post
                        </button>
                    </form>
                ) : (
                    <p className="text-xs text-gray-500">
                        <Link
                            href={route('login')}
                            className="font-semibold text-[#0ea5e9] hover:underline"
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
    posts = [],
    stories = [],
    members = [],
    friends = [],
    pendingRequests = [],
    sentRequests = [],
}) {
    const user = auth?.user;
    const roles = auth?.roles ?? [];
    const isAdmin = roles.includes('admin');
    const isAuthenticated = Boolean(user);
    const [activeSection, setActiveSection] = useState('home');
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
        friends.filter((f) => f.is_online).map((f) => f.id)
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
                window.axios.get(route('chats.messages', activeChatFriend.id)).catch(() => {});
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

    // Fallback polling for unread badge, online status & active thread
    useEffect(() => {
        if (!isAuthenticated) return;

        const timer = setInterval(async () => {
            try {
                if (activeSection === 'chats' && activeChatFriend) {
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
                    setLastMessageByFriend((prev) => ({
                        ...prev,
                        ...unreadRes.data.last_messages_by_friend,
                    }));
                }
            } catch {
                // ignore
            }
        }, 4000);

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
        router.post(
            route('profile.update'),
            {
                _method: 'patch',
                name: profileForm.data.name,
                email: profileForm.data.email,
                phone: profileForm.data.phone,
                avatar: profileForm.data.avatar,
                stay_home: 1,
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setProfileSaved(true);
                    profileForm.setData('avatar', null);
                    setActiveSection('home');
                },
                onError: (errs) => {
                    setProfileErrors(errs || {});
                },
            }
        );
    };

    const openUserProfile = (targetUser) => {
        if (!targetUser) return;
        if (user && targetUser.id === user.id) {
            setActiveSection('profile');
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

    const savedPosts = posts.filter((p) => p.saved_by_me);

    const filteredPosts = searchQuery.trim()
        ? posts.filter(
              (p) =>
                  p.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  (p.heading && p.heading.toLowerCase().includes(searchQuery.toLowerCase())) ||
                  (p.caption && p.caption.toLowerCase().includes(searchQuery.toLowerCase()))
          )
        : posts;

    const { data, setData, post, processing, errors, reset } = useForm({
        heading: '',
        caption: '',
        media: null,
        remove_media: false,
    });

    const startCreatePost = () => {
        setEditingPost(null);
        setData({
            heading: '',
            caption: '',
            media: null,
            remove_media: false,
        });
        setMediaPreview(null);
        setMediaPreviewType(null);
        setActiveSection('create');
    };

    const startEditPost = (postToEdit) => {
        setEditingPost(postToEdit);
        setData({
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
                        setActiveSection('home');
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
                setActiveSection('home');
            },
        });
    };

    return (
        <div className="flex min-h-screen flex-col justify-between bg-white text-[#222222]">
            <Head title="Friend Zone" />

            {/* Modern Sticky Top Header (Desktop & Mobile) */}
            <header className="sticky top-0 z-30 border-b border-[rgb(128_128_128_/_23%)] bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-[1500px] items-center justify-between px-[18px] py-3">
                    {/* Brand (aligned with left sidebar width on desktop) */}
                    <Link
                        href="/"
                        className="flex shrink-0 items-center gap-2.5 lg:w-[220px]"
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-gradient-to-tr from-[#0ea5e9] to-indigo-500 text-white">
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
                        <span className="font-heading text-xl font-extrabold tracking-tight text-[#0ea5e9]">
                            Friend Zone
                        </span>
                    </Link>

                    {/* Center Search Bar */}
                    <div className="hidden flex-1 md:block">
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
                                className="w-full rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-gray-50/70 py-0 pl-9 pr-3 text-sm leading-[2.25rem] text-[#222222] placeholder-gray-400 focus:border-[rgb(128_128_128_/_23%)] focus:bg-white focus:outline-none focus:ring-0"
                            />
                        </div>
                    </div>

                    {/* Right Navigation Actions (aligned with right sidebar width on xl) */}
                    <nav className="flex shrink-0 items-center justify-end gap-2.5 text-xs font-semibold sm:text-sm xl:w-[290px]">
                        {isAuthenticated ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setActiveSection(
                                            activeSection === 'requests' ? 'home' : 'requests'
                                        )
                                    }
                                    title="Friend Requests"
                                    aria-label="Friend Requests"
                                    className={`relative flex h-9 w-9 items-center justify-center rounded-[4px] border border-[rgb(128_128_128_/_23%)] transition ${
                                        activeSection === 'requests'
                                            ? 'bg-sky-50 text-[#0ea5e9]'
                                            : 'bg-white text-[#222222] hover:bg-gray-50'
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
                                        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#0ea5e9] px-1 text-[10px] font-bold text-white">
                                            {pendingRequests.length}
                                        </span>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setActiveSection('chats')}
                                    title="Chats"
                                    aria-label="Chats"
                                    className={`relative flex h-9 w-9 items-center justify-center rounded-[4px] border border-[rgb(128_128_128_/_23%)] transition ${
                                        activeSection === 'chats'
                                            ? 'bg-sky-50 text-[#0ea5e9]'
                                            : 'bg-white text-[#222222] hover:bg-gray-50'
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

                                <button
                                    type="button"
                                    onClick={() =>
                                        activeSection === 'create'
                                            ? setActiveSection('home')
                                            : startCreatePost()
                                    }
                                    title="Create Post"
                                    aria-label="Create Post"
                                    className={`flex h-9 w-9 items-center justify-center rounded-[4px] border border-[rgb(128_128_128_/_23%)] transition ${
                                        activeSection === 'create'
                                            ? 'bg-[#0ea5e9] text-white'
                                            : 'bg-white text-[#0ea5e9] hover:bg-sky-50'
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
                                {isAdmin && (
                                    <Link
                                        href={route('admin.activities')}
                                        className="hidden rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white px-3.5 py-2 text-[#0ea5e9] transition hover:bg-sky-50 sm:inline-block"
                                    >
                                        Activities
                                    </Link>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setActiveSection('profile')}
                                    className="flex h-9 items-center gap-2 rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white px-3 text-[#222222] transition hover:bg-gray-50"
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
                                    className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white px-4 py-2 text-[#222222] transition hover:bg-gray-50"
                                >
                                    Sign in
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="rounded-[4px] bg-[#0ea5e9] px-4 py-2 text-white transition hover:bg-sky-600"
                                >
                                    Create Account
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            {/* Main 3-Column Layout */}
            <div className="mx-auto flex w-full max-w-[1500px] flex-1 px-[18px]">
                {/* Left Sidebar (Desktop Nav) */}
                <aside className="sticky top-[61px] hidden h-[calc(100vh-61px)] w-[220px] shrink-0 flex-col justify-between border-r border-[rgb(128_128_128_/_23%)] py-6 pr-5 lg:flex">
                    <div>
                        <nav className="space-y-1.5">
                            <button
                                type="button"
                                onClick={() => setActiveSection('home')}
                                className={`flex w-full items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-left text-sm transition ${
                                    activeSection === 'home'
                                        ? 'bg-sky-50/70 font-bold text-[#0ea5e9]'
                                        : 'font-medium text-[#222222] hover:bg-gray-100'
                                }`}
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6 text-[#0ea5e9]"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                >
                                    <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z" />
                                    <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.43z" />
                                </svg>
                                <span>Home</span>
                            </button>

                            {isAuthenticated && (
                                <button
                                    type="button"
                                    onClick={startCreatePost}
                                    className={`flex w-full items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-left text-sm transition ${
                                        activeSection === 'create'
                                            ? 'bg-sky-50/70 font-bold text-[#0ea5e9]'
                                            : 'font-medium text-[#222222] hover:bg-gray-100'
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
                                        onClick={() => setActiveSection('profile')}
                                        className={`flex w-full items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-left text-sm transition ${
                                            activeSection === 'profile'
                                                ? 'bg-sky-50/70 font-bold text-[#0ea5e9]'
                                                : 'font-medium text-[#222222] hover:bg-gray-100'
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
                                        onClick={() => setActiveSection('requests')}
                                        className={`flex w-full items-center justify-between rounded-[4px] px-3 py-2.5 text-left text-sm transition ${
                                            activeSection === 'requests'
                                                ? 'bg-sky-50/70 font-bold text-[#0ea5e9]'
                                                : 'font-medium text-[#222222] hover:bg-gray-100'
                                        }`}
                                    >
                                        <span className="flex items-center gap-3.5">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-6 w-6 text-[#0ea5e9]"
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
                                            <span className="rounded-full bg-[#0ea5e9] px-2 py-0.5 text-[11px] font-bold text-white">
                                                {pendingRequests.length}
                                            </span>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setActiveSection('friends')}
                                        className={`flex w-full items-center justify-between rounded-[4px] px-3 py-2.5 text-left text-sm transition ${
                                            activeSection === 'friends'
                                                ? 'bg-sky-50/70 font-bold text-[#0ea5e9]'
                                                : 'font-medium text-[#222222] hover:bg-gray-100'
                                        }`}
                                    >
                                        <span className="flex items-center gap-3.5">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-6 w-6 text-[#0ea5e9]"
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
                                            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-[#0ea5e9]">
                                                {friends.length}
                                            </span>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setActiveSection('saved')}
                                        className={`flex w-full items-center justify-between rounded-[4px] px-3 py-2.5 text-left text-sm transition ${
                                            activeSection === 'saved'
                                                ? 'bg-sky-50/70 font-bold text-[#0ea5e9]'
                                                : 'font-medium text-[#222222] hover:bg-gray-100'
                                        }`}
                                    >
                                        <span className="flex items-center gap-3.5">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-6 w-6 text-[#0ea5e9]"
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
                                            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-[#0ea5e9]">
                                                {savedPosts.length}
                                            </span>
                                        )}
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
                                    className="flex items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-sm font-semibold text-[#0ea5e9] transition hover:bg-sky-50"
                                >
                                    <span>Admin Activities</span>
                                </Link>
                            )}

                            {!isAuthenticated && (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="flex items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-sm font-medium text-[#222222] transition hover:bg-gray-100"
                                    >
                                        <span>Sign in</span>
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="flex items-center gap-3.5 rounded-[4px] px-3 py-2.5 text-sm font-semibold text-[#0ea5e9] transition hover:bg-sky-50"
                                    >
                                        <span>Create Account</span>
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </aside>

                {/* Center Feed Column */}
                <main className="min-w-0 flex-1 py-6 lg:px-6">
                    <div className="w-full space-y-5">
                        {/* SECTION: CREATE / EDIT POST */}
                        {isAuthenticated && activeSection === 'create' && (
                            <form
                                onSubmit={submitPost}
                                className="space-y-4 rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6"
                            >
                                <h2 className="font-heading text-lg font-bold uppercase text-[#0ea5e9]">
                                    {editingPost ? 'Edit Post' : 'Create New Post'}
                                </h2>

                                <div>
                                    <label
                                        htmlFor="post_heading"
                                        className="block font-medium text-[#222222]"
                                    >
                                        Heading
                                    </label>
                                    <input
                                        id="post_heading"
                                        type="text"
                                        value={data.heading}
                                        onChange={(e) => setData('heading', e.target.value)}
                                        placeholder="Enter post heading..."
                                        className="mt-1 block w-full rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-white px-[18px] py-2 text-[#222222] focus:border-[rgb(128_128_128_/_23%)] focus:outline-none focus:ring-0"
                                    />
                                    {errors.heading && (
                                        <p className="mt-1 text-xs text-red-600">{errors.heading}</p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="post_media"
                                        className="block font-medium text-[#222222]"
                                    >
                                        Upload Image or Video
                                    </label>
                                    <input
                                        id="post_media"
                                        type="file"
                                        accept="image/*,video/*"
                                        onChange={handleMediaChange}
                                        className="mt-1 block w-full rounded-[3px] border border-[rgb(128_128_128_/_23%)] px-[18px] py-2 text-[#222222]"
                                    />
                                    {errors.media && (
                                        <p className="mt-1 text-xs text-red-600">{errors.media}</p>
                                    )}

                                    {mediaPreview && (
                                        <div className="mt-3 space-y-2">
                                            {mediaPreviewType === 'video' ? (
                                                <video
                                                    src={mediaPreview}
                                                    controls
                                                    className="max-h-[300px] w-full rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-black"
                                                />
                                            ) : (
                                                <img
                                                    src={mediaPreview}
                                                    alt="Preview"
                                                    className="max-h-[300px] w-full rounded-[4px] border border-[rgb(128_128_128_/_23%)] object-cover"
                                                />
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setData((prev) => ({
                                                        ...prev,
                                                        media: null,
                                                        remove_media: true,
                                                    }));
                                                    setMediaPreview(null);
                                                    setMediaPreviewType(null);
                                                }}
                                                className="text-xs font-semibold text-red-600 hover:underline"
                                            >
                                                Remove media
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="block font-medium text-[#222222]">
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
                                            setActiveSection('home');
                                        }}
                                        className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] px-5 py-2 font-semibold text-[#222222]"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-[4px] bg-[#0ea5e9] px-6 py-2 font-semibold text-white hover:bg-sky-600 disabled:opacity-50"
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

                        {/* SECTION: PROFILE */}
                        {isAuthenticated && activeSection === 'profile' && (
                            <div className="space-y-5">
                                <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                                    <h2 className="font-heading text-lg font-bold uppercase text-[#0ea5e9]">
                                        My Profile
                                    </h2>

                                    <div className="mt-4 flex items-center gap-4">
                                        <UserAvatar
                                            name={user.name}
                                            avatar={avatarPreview || user.avatar}
                                            sizeClass="h-16 w-16 text-2xl"
                                        />
                                        <div>
                                            <div className="text-lg font-bold text-[#222222]">
                                                {user.name}
                                            </div>
                                            <div className="text-sm text-gray-500">{user.email}</div>
                                            {user.phone && (
                                                <div className="text-sm text-gray-500">{user.phone}</div>
                                            )}
                                        </div>
                                    </div>

                                    <form onSubmit={submitProfile} className="mt-6 space-y-3.5">
                                        <div>
                                            <label className="block font-medium text-[#222222]">
                                                Profile Photo
                                            </label>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => {
                                                    const file = e.target.files[0];
                                                    if (file) {
                                                        profileForm.setData('avatar', file);
                                                        setAvatarPreview(URL.createObjectURL(file));
                                                    }
                                                }}
                                                className="mt-1 block w-full rounded-[3px] border border-[rgb(128_128_128_/_23%)] px-[18px] py-2 text-[#222222]"
                                            />
                                            {profileErrors.avatar && (
                                                <p className="mt-1 text-xs text-red-600">
                                                    {profileErrors.avatar}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block font-medium text-[#222222]">
                                                Your name
                                            </label>
                                            <input
                                                type="text"
                                                value={profileForm.data.name}
                                                onChange={(e) =>
                                                    profileForm.setData('name', e.target.value)
                                                }
                                                className="mt-1 block w-full rounded-[3px] border border-[rgb(128_128_128_/_23%)] px-[18px] py-2 text-[#222222]"
                                                required
                                            />
                                            {profileErrors.name && (
                                                <p className="mt-1 text-xs text-red-600">
                                                    {profileErrors.name}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block font-medium text-[#222222]">
                                                Your email
                                            </label>
                                            <input
                                                type="email"
                                                value={profileForm.data.email}
                                                onChange={(e) =>
                                                    profileForm.setData('email', e.target.value)
                                                }
                                                className="mt-1 block w-full rounded-[3px] border border-[rgb(128_128_128_/_23%)] px-[18px] py-2 text-[#222222]"
                                                required
                                            />
                                            {profileErrors.email && (
                                                <p className="mt-1 text-xs text-red-600">
                                                    {profileErrors.email}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block font-medium text-[#222222]">
                                                Your Phone number
                                            </label>
                                            <input
                                                type="tel"
                                                value={profileForm.data.phone}
                                                onChange={(e) =>
                                                    profileForm.setData('phone', e.target.value)
                                                }
                                                className="mt-1 block w-full rounded-[3px] border border-[rgb(128_128_128_/_23%)] px-[18px] py-2 text-[#222222]"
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
                                                className="ml-auto rounded-[4px] bg-[#0ea5e9] px-6 py-2 font-semibold text-white hover:bg-sky-600"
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
                                <h2 className="font-heading text-lg font-bold uppercase text-[#0ea5e9]">
                                    All Friends ({friends.length})
                                </h2>

                                <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                                    {friends.length === 0 ? (
                                        <p className="text-[#222222]">
                                            No friends yet. Connect with members to see them here!
                                        </p>
                                    ) : (
                                        <div className="divide-y divide-[rgb(128_128_128_/_23%)]">
                                            {friends.map((friend) => (
                                                <div
                                                    key={friend.id}
                                                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => openUserProfile(friend)}
                                                        className="flex items-center gap-4 text-left hover:opacity-85"
                                                    >
                                                        <UserAvatar
                                                            name={friend.name}
                                                            avatar={friend.avatar}
                                                            sizeClass="h-16 w-16 text-xl"
                                                        />
                                                        <div>
                                                            <div className="text-base font-bold text-[#222222] hover:text-[#0ea5e9]">
                                                                {friend.name}
                                                            </div>
                                                            <div className="text-xs text-gray-400">
                                                                Connected {friend.connected_at}
                                                            </div>
                                                        </div>
                                                    </button>

                                                    <span className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                                        Friend
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* SECTION: FRIEND REQUESTS (Incoming Only) */}
                        {isAuthenticated && activeSection === 'requests' && (
                            <div className="space-y-3">
                                <h2 className="font-heading text-lg font-bold uppercase text-[#0ea5e9]">
                                    Incoming Requests ({pendingRequests.length})
                                </h2>

                                <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                                    {pendingRequests.length === 0 ? (
                                        <p className="text-[#222222]">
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
                                                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(128_128_128_/_23%)] bg-sky-50 font-bold text-[#0ea5e9]">
                                                            {req.sender.name.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-[#222222]">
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
                                                            className="rounded-[4px] bg-[#0ea5e9] px-4 py-1.5 text-white hover:bg-sky-600"
                                                        >
                                                            Accept
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeclineRequest(req.id)}
                                                            className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] px-4 py-1.5 text-[#222222] hover:bg-gray-50"
                                                        >
                                                            Ignore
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
                                <h2 className="font-heading text-lg font-bold uppercase text-[#0ea5e9]">
                                    Saved Posts ({savedPosts.length})
                                </h2>

                                {savedPosts.length === 0 ? (
                                    <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-8 text-center">
                                        <p className="text-[#222222]">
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
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* SECTION: REAL-TIME CHATS (FRIENDS ONLY) */}
                        {isAuthenticated && activeSection === 'chats' && (
                            <div className="space-y-3">
                                <h2 className="font-heading text-lg font-bold uppercase text-[#0ea5e9]">
                                    Friend Chats
                                </h2>

                                {friends.length === 0 ? (
                                    <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-8 text-center">
                                        <p className="text-[#222222]">
                                            You can only chat with accepted friends. Connect with members first!
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid overflow-hidden rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white md:grid-cols-3">
                                        {/* Friends List */}
                                        <div className="border-b border-[rgb(128_128_128_/_23%)] md:border-b-0 md:border-r">
                                            <div className="border-b border-[rgb(128_128_128_/_23%)] px-4 py-3 text-xs font-bold uppercase text-gray-500">
                                                Friends ({friends.length})
                                            </div>
                                            <div className="max-h-[calc(100vh-241px)] min-h-[495px] divide-y divide-[rgb(128_128_128_/_23%)] overflow-y-auto">
                                                {friends.map((friend) => {
                                                    const unread = unreadByFriend[friend.id] || 0;
                                                    const lastMsg = lastMessageByFriend[friend.id] || '';
                                                    const isSelected = activeChatFriend?.id === friend.id;
                                                    const isOnline = onlineUserIds.includes(friend.id);

                                                    return (
                                                        <button
                                                            key={friend.id}
                                                            type="button"
                                                            onClick={() => openChatWithFriend(friend)}
                                                            className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition ${
                                                                isSelected
                                                                    ? 'bg-sky-50/80'
                                                                    : 'hover:bg-gray-50'
                                                            }`}
                                                        >
                                                            <div className="flex min-w-0 items-center gap-3">
                                                                <div className="relative shrink-0">
                                                                    <UserAvatar
                                                                        name={friend.name}
                                                                        avatar={friend.avatar}
                                                                        sizeClass="h-10 w-10 text-xs"
                                                                    />
                                                                    <span
                                                                        className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${
                                                                            isOnline
                                                                                ? 'bg-emerald-500'
                                                                                : 'bg-gray-300'
                                                                        }`}
                                                                    />
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <div className="truncate text-sm font-bold text-[#222222]">
                                                                        {friend.name}
                                                                    </div>
                                                                    <div
                                                                        className={`text-[11px] font-medium ${
                                                                            isOnline
                                                                                ? 'text-emerald-600'
                                                                                : 'text-gray-400'
                                                                        }`}
                                                                    >
                                                                        {isOnline ? 'Online' : 'Offline'}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="flex max-w-[115px] shrink-0 items-center gap-1.5">
                                                                {lastMsg && (
                                                                    <span
                                                                        className={`truncate text-xs ${
                                                                            unread > 0
                                                                                ? 'font-semibold text-[#222222]'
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
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Active Chat Thread */}
                                        <div className="flex h-[calc(100vh-196px)] min-h-[540px] flex-col md:col-span-2">
                                            {!activeChatFriend ? (
                                                <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                                                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[rgb(128_128_128_/_23%)] bg-sky-50 text-[#0ea5e9]">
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
                                                    <p className="mt-3 text-sm font-medium text-[#222222]">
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
                                                                    className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${
                                                                        onlineUserIds.includes(
                                                                            activeChatFriend.id
                                                                        )
                                                                            ? 'bg-emerald-500'
                                                                            : 'bg-gray-300'
                                                                    }`}
                                                                />
                                                            </div>
                                                            <div>
                                                                <div className="text-sm font-bold text-[#222222]">
                                                                    {activeChatFriend.name}
                                                                </div>
                                                            </div>
                                                        </div>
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
                                                                        className={`flex ${
                                                                            isMine
                                                                                ? 'justify-end'
                                                                                : 'justify-start'
                                                                        }`}
                                                                    >
                                                                        <div
                                                                            className={`max-w-[75%] rounded-[14px] px-4 py-2.5 shadow-sm ${
                                                                                isMine
                                                                                    ? 'rounded-br-[3px] bg-[#0ea5e9] text-white'
                                                                                    : 'rounded-bl-[3px] border border-[rgb(128_128_128_/_23%)] bg-white text-[#222222]'
                                                                            }`}
                                                                        >
                                                                            <div className="text-sm leading-relaxed">
                                                                                {msg.body}
                                                                            </div>
                                                                            <div
                                                                                className={`mt-1 text-right text-[10px] ${
                                                                                    isMine
                                                                                        ? 'text-sky-100'
                                                                                        : 'text-gray-400'
                                                                                }`}
                                                                            >
                                                                                {msg.created_at}
                                                                            </div>
                                                                        </div>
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
                                                            className="flex-1 rounded-full border border-[rgb(128_128_128_/_23%)] bg-gray-50/70 px-[18px] py-2 text-[#222222] focus:border-[rgb(128_128_128_/_23%)] focus:bg-white focus:outline-none focus:ring-0"
                                                        />
                                                        <button
                                                            type="submit"
                                                            disabled={sendingChat || !chatInput.trim()}
                                                            className="rounded-full bg-[#0ea5e9] px-5 py-2 font-semibold text-white transition hover:bg-sky-600 disabled:opacity-50"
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

                            return (
                                <div className="space-y-5">
                                    <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-6">
                                        <div className="flex flex-wrap items-center justify-between gap-4">
                                            <div className="flex items-center gap-4">
                                                <UserAvatar
                                                    name={profileData.name}
                                                    avatar={profileData.avatar}
                                                    sizeClass="h-20 w-20 text-2xl"
                                                />
                                                <div className="space-y-1">
                                                    <h2 className="font-heading text-xl font-bold text-[#0ea5e9]">
                                                        {profileData.name}
                                                    </h2>
                                                    {profileData.email && (
                                                        <p className="text-sm text-[#222222]">
                                                            <span className="font-semibold">Email:</span>{' '}
                                                            {profileData.email}
                                                        </p>
                                                    )}
                                                    {profileData.phone && (
                                                        <p className="text-sm text-[#222222]">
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
                                                        className="rounded-[4px] bg-[#0ea5e9] px-4 py-2 text-xs font-semibold text-white hover:bg-sky-600"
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

                                    <h3 className="font-heading text-base font-bold uppercase text-[#0ea5e9]">
                                        Posts ({profilePosts.length})
                                    </h3>

                                    {profilePosts.length === 0 ? (
                                        <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-8 text-center">
                                            <p className="text-[#222222]">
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
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })()}

                        {/* SECTION: HOME FEED */}
                        {activeSection === 'home' && (
                            <>
                                {/* Stories Row (Friends Only) */}
                                {friends.length > 0 && (
                                    <div className="flex gap-5 overflow-x-auto border-b border-[rgb(128_128_128_/_23%)] pb-4">
                                        {friends.map((friend) => (
                                            <button
                                                type="button"
                                                key={friend.id}
                                                onClick={() => openUserProfile(friend)}
                                                className="flex shrink-0 flex-col items-center gap-1 hover:opacity-85"
                                            >
                                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-sky-500 p-[2.5px]">
                                                    <UserAvatar
                                                        name={friend.name}
                                                        avatar={friend.avatar}
                                                        sizeClass="h-full w-full text-base border-2 border-white"
                                                    />
                                                </div>
                                                <span className="max-w-[64px] truncate text-[11px] text-[#222222]">
                                                    {friend.name.split(' ')[0]}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Posts Feed */}
                                {filteredPosts.length === 0 ? (
                                    <div className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-10 text-center">
                                        <h2 className="font-heading text-lg font-bold text-[#0ea5e9]">
                                            {searchQuery ? 'No matching posts found' : 'No posts yet'}
                                        </h2>
                                        <p className="mt-1.5 text-sm text-[#222222]">
                                            {searchQuery
                                                ? 'Try searching with a different keyword.'
                                                : isAuthenticated
                                                  ? 'Click "+ New Post" in the header to share your first post!'
                                                  : 'Sign in or create an account to share your first post.'}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-5">
                                        {filteredPosts.map((post) => (
                                            <PostCard
                                                key={post.id}
                                                post={post}
                                                isAuthenticated={isAuthenticated}
                                                onEdit={startEditPost}
                                                onDelete={requestDeletePost}
                                                onViewProfile={openUserProfile}
                                            />
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </main>

                {/* Right Sidebar (Unknown Members Only) */}
                <aside className="hidden w-[290px] shrink-0 border-l border-[rgb(128_128_128_/_23%)] py-6 pl-5 xl:block">
                    <div className="sticky top-[85px] space-y-5">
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
                                                <UserAvatar
                                                    name={member.name}
                                                    avatar={member.avatar}
                                                    sizeClass="h-8 w-8 text-xs"
                                                />
                                                <div className="truncate">
                                                    <div className="truncate text-xs font-bold text-[#222222] hover:text-[#0ea5e9]">
                                                        {member.name}
                                                    </div>
                                                    <div className="text-[11px] text-gray-400">
                                                        Friend Zone member
                                                    </div>
                                                </div>
                                            </button>

                                            {member.connection_status === 'none' && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleConnect(member.id)}
                                                    className="shrink-0 rounded-[3px] bg-[#0ea5e9] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-sky-600"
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

            <footer className="border-t border-[rgb(128_128_128_/_23%)] bg-white">
                <div className="mx-auto flex max-w-[1500px] items-center justify-center px-[18px] py-4 text-xs text-gray-500">
                    <p className="text-xs text-gray-500">
                        © 2026 <span className="font-semibold text-[#0ea5e9]">Friend Zone</span>. All rights reserved.
                    </p>
                </div>
            </footer>

            <ConfirmModal
                open={confirmState.open}
                title={confirmState.title}
                message={confirmState.message}
                confirmText={confirmState.confirmText}
                danger={confirmState.danger}
                onConfirm={() => confirmState.onConfirm?.()}
                onCancel={closeConfirm}
            />
        </div>
    );
}
