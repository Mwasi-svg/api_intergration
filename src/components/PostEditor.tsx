import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { postService } from "../services/postService";
import Modal from "./Modal";
import Snackbar, { SnackbarType } from "./Snackbar";
import Pagination from "./Pagination";
import PostForm from "./PostForm";

type Post = {
    id: number;
    title: string;
    body: string;
    userId: number;
};

type User = {
    id: number;
    name: string;
};

const PostEditor: React.FC = () => {
    const navigate = useNavigate();
    const [posts, setPosts] = useState<Post[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(8);

    // Snackbar state
    const [snackbar, setSnackbar] = useState<{ message: string; type: SnackbarType } | null>(null);

    // Deletion state
    const [postToDelete, setPostToDelete] = useState<number | null>(null);
    const [isCreating, setIsCreating] = useState(false);

    // Layout state
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

    const showMessage = (message: string, type: SnackbarType = 'success') => {
        setSnackbar({ message, type });
    };

    const loadData = useCallback(async () => {
        try {
            setLoading(true);
            const [postsData, usersData] = await Promise.all([
                postService.getPosts<Post[]>(page, limit),
                users.length === 0 ? postService.getUsers<User[]>() : Promise.resolve(users)
            ]);

            if (postsData) setPosts(postsData);
            if (usersData && users.length === 0) setUsers(usersData);
        } catch (err: any) {
            showMessage(err.message || "Failed to load data", 'error');
        } finally {
            setLoading(false);
        }
    }, [page, limit, users]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleDelete = async (id: number) => {
        try {
            setLoading(true);
            await postService.deletePost(id);
            setPosts(prev => prev.filter(post => post.id !== id));
            showMessage("Post deleted successfully", 'success');
            setPostToDelete(null);
        } catch (err: any) {
            showMessage(err.message || "Failed to delete post", 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-transition" style={{ maxWidth: 1000, margin: "0 auto", padding: '0 20px' }}>
            {snackbar && <Snackbar message={snackbar.message} type={snackbar.type} onClose={() => setSnackbar(null)} />}

            <div className="flex-between" style={{ marginBottom: 40 }}>
                <h2 style={{ fontSize: '2.2rem', letterSpacing: '-0.02em' }}>Community Explorer</h2>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                        onClick={() => setViewMode(prev => prev === 'list' ? 'grid' : 'list')}
                        className="btn-secondary"
                        style={{ padding: '10px 16px' }}
                        title={`Switch to ${viewMode === 'list' ? 'Grid' : 'List'} View`}
                    >
                        {viewMode === 'list' ? '▦ Grid View' : '☰ List View'}
                    </button>
                    <button onClick={() => setIsCreating(true)} className="btn-primary">
                        <span>+</span> Create New Post
                    </button>
                </div>
            </div>

            <Modal
                isOpen={isCreating}
                onClose={() => setIsCreating(false)}
                title="Create New Post"
            >
                <PostForm
                    isModal={true}
                    onSuccess={() => {
                        setIsCreating(false);
                        loadData();
                    }}
                />
            </Modal>

            <Modal
                isOpen={!!postToDelete}
                onClose={() => setPostToDelete(null)}
                title="Confirm Deletion"
            >
                <div style={{ textAlign: 'center', padding: '10px 0 20px 0' }}>
                    <p style={{ marginBottom: '24px', fontSize: '1.1rem', color: 'var(--text-main)' }}>
                        Are you sure you want to delete this post? This action cannot be undone.
                    </p>
                    <div className="right-align">
                        <button onClick={() => setPostToDelete(null)} className="btn-secondary">Cancel</button>
                        <button
                            onClick={() => postToDelete && handleDelete(postToDelete)}
                            className="btn-primary"
                            style={{ backgroundColor: 'var(--error-color)' }}
                        >
                            Delete Forever
                        </button>
                    </div>
                </div>
            </Modal>

            {loading && posts.length === 0 ? (
                <div style={{ textAlign: "center", padding: 100, color: 'var(--text-muted)' }}>Loading posts...</div>
            ) : (
                <div className={viewMode === 'grid' ? "posts-grid" : "posts-list"}>
                    {posts.map(post => (
                        <div key={post.id} className="card">
                            <div className="flex-between" style={{ marginBottom: 16 }}>
                                <Link to={`/posts/${post.id}`} style={{ textDecoration: 'none', flex: 1 }}>
                                    <h3 style={{ fontSize: "1.4rem", lineHeight: 1.3, fontWeight: 700 }}>{post.title}</h3>
                                </Link>
                            </div>
                            <p style={{
                                color: "var(--text-muted)",
                                marginBottom: 28,
                                fontSize: '1rem',
                                lineHeight: 1.7,
                                display: '-webkit-box',
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                            }}>
                                {post.body}
                            </p>
                            <div className="right-align" style={{ paddingTop: 10 }}>
                                <button onClick={() => navigate(`/posts/${post.id}/edit`)} className="btn-secondary" style={{ padding: '8px 18px', fontSize: '0.9rem' }}>Edit Post</button>
                                <button onClick={() => setPostToDelete(post.id)} className="btn-secondary" style={{ backgroundColor: '#FFF5F5', color: 'var(--error-color)', borderColor: '#FFE3E3', padding: '8px 18px', fontSize: '0.9rem' }}>Delete</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Pagination
                currentPage={page}
                onPageChange={setPage}
                limit={limit}
                onLimitChange={(l) => { setLimit(l); setPage(1); }}
            />
        </div >
    );
};

export default PostEditor;
