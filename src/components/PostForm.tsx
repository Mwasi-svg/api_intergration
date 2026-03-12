import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { postService } from "../services/postService";
import Snackbar, { SnackbarType } from "./Snackbar";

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

interface PostFormProps {
    isModal?: boolean;
    onSuccess?: () => void;
}

const PostForm: React.FC<PostFormProps> = ({ isModal = false, onSuccess }) => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const isEditMode = !!id && !isModal;

    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(isEditMode);
    const [snackbar, setSnackbar] = useState<{ message: string; type: SnackbarType } | null>(null);

    const [formTitle, setFormTitle] = useState("");
    const [formBody, setFormBody] = useState("");
    const [formUserId, setFormUserId] = useState<number>(1);
    const [modifiedFields, setModifiedFields] = useState<Set<string>>(new Set());

    const showMessage = (message: string, type: SnackbarType = 'success') => {
        setSnackbar({ message, type });
    };

    const loadInitialData = useCallback(async () => {
        try {
            const usersData = await postService.getUsers<User[]>();
            if (usersData) setUsers(usersData);

            if (isEditMode) {
                const postData = await postService.getPost<Post>(id);
                if (postData) {
                    setFormTitle(postData.title);
                    setFormBody(postData.body);
                    setFormUserId(postData.userId);
                }
            }
        } catch (err: any) {
            showMessage(err.message || "Failed to load data", 'error');
        } finally {
            setInitialLoading(false);
        }
    }, [id, isEditMode]);

    useEffect(() => {
        loadInitialData();
    }, [loadInitialData]);

    const validateForm = () => {
        if (!formTitle.trim()) {
            showMessage("Title is required", 'warning');
            return false;
        }
        if (!formBody.trim()) {
            showMessage("Body is required", 'warning');
            return false;
        }
        return true;
    };

    const handleSubmit = async (method: "PUT" | "PATCH" | "POST" = "POST") => {
        if (!validateForm()) return;
        try {
            setLoading(true);
            if (isEditMode) {
                const payload: any = {};
                if (method === "PATCH") {
                    if (modifiedFields.has("title")) payload.title = formTitle;
                    if (modifiedFields.has("body")) payload.body = formBody;
                    if (modifiedFields.has("userId")) payload.userId = formUserId;

                    if (Object.keys(payload).length === 0) {
                        showMessage("No changes detected", 'warning');
                        setLoading(false);
                        return;
                    }
                    await postService.updatePost(Number(id), payload);
                } else {
                    // PUT (Replace)
                    await postService.replacePost(Number(id), {
                        id: Number(id),
                        title: formTitle,
                        body: formBody,
                        userId: formUserId
                    });
                }
                showMessage(`Post ${method === "PUT" ? "replaced" : "updated"} successfully!`);
            } else {
                const newPost = {
                    title: formTitle,
                    body: formBody,
                    userId: formUserId,
                };
                await postService.createPost(newPost);
                showMessage("Post created successfully!");
            }

            if (onSuccess) {
                setTimeout(onSuccess, 1000);
            } else {
                setTimeout(() => navigate('/'), 1500);
            }
        } catch (err: any) {
            showMessage(err.message || "Operation failed", 'error');
        } finally {
            setLoading(false);
        }
    };

    if (initialLoading) {
        return <div style={{ textAlign: "center", padding: 100 }}>Loading...</div>;
    }

    const containerStyle = isModal
        ? { padding: '10px 0' }
        : { maxWidth: 800, margin: "0 auto", padding: '0 20px' };

    return (
        <div className={isModal ? "" : "page-transition"} style={containerStyle}>
            {snackbar && <Snackbar message={snackbar.message} type={snackbar.type} onClose={() => setSnackbar(null)} />}

            {!isModal && (
                <div style={{ marginBottom: 32 }}>
                    <button
                        onClick={() => navigate('/')}
                        className="btn-secondary"
                        style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                    >
                        ← Back to Posts
                    </button>
                </div>
            )}

            <div className={isModal ? "" : "card"} style={isModal ? { boxShadow: 'none', border: 'none', padding: 0 } : {}}>
                {!isModal && (
                    <h2 style={{ fontSize: '2rem', marginBottom: 32, letterSpacing: '-0.02em' }}>
                        {isEditMode ? 'Edit Post' : 'Create New Post'}
                    </h2>
                )}
                <p style={{ color: 'var(--text-muted)' }}>
                    {isEditMode ? 'Refine your thoughts and update your content.' : 'Share your ideas with the community.'}
                </p>
            </div>

            <div className="card" style={{ padding: 40 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div>
                        <label style={{ display: "block", marginBottom: 8, fontWeight: 600, fontSize: '0.9rem' }}>Author</label>
                        <select
                            className="input-field"
                            value={formUserId}
                            onChange={(e) => { setFormUserId(Number(e.target.value)); setModifiedFields(prev => new Set(prev).add("userId")); }}
                        >
                            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: "block", marginBottom: 8, fontWeight: 600, fontSize: '0.9rem' }}>Title</label>
                        <input
                            className="input-field"
                            value={formTitle}
                            onChange={(e) => { setFormTitle(e.target.value); setModifiedFields(prev => new Set(prev).add("title")); }}
                            placeholder="Enter a compelling title"
                            style={{ fontSize: '1.1rem', fontWeight: 500 }}
                        />
                    </div>
                    <div>
                        <label style={{ display: "block", marginBottom: 8, fontWeight: 600, fontSize: '0.9rem' }}>Content</label>
                        <textarea
                            className="input-field"
                            value={formBody}
                            onChange={(e) => { setFormBody(e.target.value); setModifiedFields(prev => new Set(prev).add("body")); }}
                            style={{ minHeight: 200, resize: 'vertical', lineHeight: 1.6 }}
                            placeholder="Write your story here..."
                        />
                    </div>
                    <div className="right-align" style={{ marginTop: 12 }}>
                        {isEditMode ? (
                            <>
                                <button
                                    onClick={() => handleSubmit("PATCH")}
                                    className="btn-secondary"
                                    disabled={loading}
                                    style={{ minWidth: 140 }}
                                >
                                    Update (PATCH)
                                </button>
                                <button
                                    onClick={() => handleSubmit("PUT")}
                                    className="btn-primary"
                                    disabled={loading}
                                    style={{ minWidth: 140 }}
                                >
                                    Replace (PUT)
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={() => handleSubmit("POST")}
                                className="btn-primary"
                                disabled={loading}
                                style={{ minWidth: 160 }}
                            >
                                {loading ? 'Publishing...' : 'Publish Post'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PostForm;
