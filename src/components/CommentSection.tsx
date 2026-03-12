import React, { useEffect, useState } from 'react';
import { postService } from '../services/postService';

type Comment = {
    id: number;
    postId: number;
    name: string;
    email: string;
    body: string;
};

type CommentSectionProps = {
    postId: number;
};

const CommentSection: React.FC<CommentSectionProps> = ({ postId }) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);
    const [newComment, setNewComment] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchComments = async () => {
            try {
                const data = await postService.getComments<Comment[]>(postId);
                if (data) setComments(data);
            } catch (err) {
                console.error("Failed to fetch comments", err);
            } finally {
                setLoading(false);
            }
        };
        fetchComments();
    }, [postId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setIsSubmitting(true);
        try {
            const commentData = {
                postId,
                body: newComment,
                name: "Current User", // Mock name
                email: "user@example.com" // Mock email
            };
            const response = await postService.createComment<Comment>(commentData);
            if (response) {
                // Since it's a mock API, we add it locally with a temporary ID if needed
                const addedComment = { ...response, id: response.id || Date.now() };
                setComments(prev => [addedComment, ...prev]);
                setNewComment("");
            }
        } catch (err) {
            console.error("Failed to add comment", err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await postService.deleteComment(id);
            setComments(prev => prev.filter(c => c.id !== id));
        } catch (err) {
            console.error("Failed to delete comment", err);
        }
    };

    if (loading) {
        return <div style={{ padding: '20px 0', color: 'var(--text-muted)' }}>Loading comments...</div>;
    }

    return (
        <section style={{ marginTop: '48px' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '24px', fontWeight: 700 }}>
                Comments <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '1rem', marginLeft: '8px' }}>({comments.length})</span>
            </h3>

            {/* New Comment Form */}
            <form onSubmit={handleSubmit} style={{ marginBottom: '40px' }}>
                <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    style={{
                        width: '100%',
                        minHeight: '100px',
                        padding: '16px',
                        borderRadius: 'var(--radius)',
                        border: '1px solid var(--secondary-border)',
                        fontFamily: 'inherit',
                        fontSize: '1rem',
                        marginBottom: '12px',
                        resize: 'vertical'
                    }}
                />
                <div className="right-align">
                    <button 
                        type="submit" 
                        className="btn-primary" 
                        disabled={isSubmitting || !newComment.trim()}
                        style={{ padding: '10px 24px' }}
                    >
                        {isSubmitting ? 'Posting...' : 'Post Comment'}
                    </button>
                </div>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {comments.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)' }}>No comments yet. Be the first to share your thoughts!</p>
                ) : (
                    comments.map(comment => (
                        <div key={comment.id} style={{ 
                            padding: '24px', 
                            backgroundColor: '#F8FAFC', 
                            borderRadius: 'var(--radius)',
                            border: '1px solid #F1F5F9'
                        }}>
                            <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ 
                                        width: '40px', 
                                        height: '40px', 
                                        borderRadius: '50%', 
                                        backgroundColor: '#E2E8F0',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '0.9rem',
                                        fontWeight: 700,
                                        color: '#64748B'
                                    }}>
                                        {comment.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-main)' }}>{comment.name}</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{comment.email}</div>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => handleDelete(comment.id)}
                                    className="trash-btn"
                                    title="Delete comment"
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="3 6 5 6 21 6"></polyline>
                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                        <line x1="10" y1="11" x2="10" y2="17"></line>
                                        <line x1="14" y1="11" x2="14" y2="17"></line>
                                    </svg>
                                </button>
                            </div>
                            <p style={{ fontSize: '1.05rem', lineHeight: 1.7, color: '#334155' }}>
                                {comment.body}
                            </p>
                        </div>
                    ))
                )}
            </div>
        </section>
    );
};

export default CommentSection;
