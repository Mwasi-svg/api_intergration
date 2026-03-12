import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { postService } from '../services/postService';

import CommentSection from './CommentSection';

type Post = {
    id: number;
    title: string;
    body: string;
    userId: number;
};

const PostDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPost = async () => {
            if (!id) return;
            try {
                const data = await postService.getPost<Post>(id);
                if (data) setPost(data);
            } catch (err) {
                console.error("Failed to fetch post", err);
            } finally {
                setLoading(false);
            }
        };
        fetchPost();
    }, [id]);

    if (loading) return <div style={{ textAlign: 'center', padding: '100px' }}>Loading post details...</div>;
    if (!post) return <div style={{ textAlign: 'center', padding: '100px' }}>Post not found</div>;

    return (
        <div className="page-transition" style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px' }}>
            <button
                onClick={() => navigate('/')}
                className="btn-secondary"
                style={{ marginBottom: '20px' }}
            >
                ← Back to Feed
            </button>

            <article className="card">
                <header style={{ marginBottom: '32px', borderBottom: '1px solid #F1F3F5', paddingBottom: '24px' }}>
                    <h1 style={{ fontSize: '2.8rem', marginBottom: '16px', lineHeight: 1.1, letterSpacing: '-0.03em' }}>{post.title}</h1>
                    <div className="flex-between">
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: 500 }}>
                            Post Atmosphere: Focused Reading
                        </span>
                    </div>
                </header>

                <section style={{ fontSize: '1.2rem', color: '#334155', lineHeight: 1.8 }}>
                    {post.body}
                </section>

                <CommentSection postId={post.id} />
            </article>
        </div>
    );
};

export default PostDetail;
