import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import PostEditor from "./components/PostEditor";
import PostDetail from "./components/PostDetail";
import PostForm from "./components/PostForm";

function App() {
    return (
        <BrowserRouter>
            <div style={{ backgroundColor: "var(--bg-color)", minHeight: "100vh", padding: "40px 0" }} >
                <header style={{ textAlign: "center", marginBottom: 60 }}>
                    <h1 style={{ fontSize: '3.5rem', color: 'var(--primary-color)', letterSpacing: '-0.06em', fontWeight: 800 }}>
                        Post<span style={{ color: '#64748B', fontWeight: 400 }}>Manager</span>
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '8px', letterSpacing: '0.01em' }}>Content Management</p>
                </header>

                <main>
                    <Routes>
                        <Route path="/" element={<PostEditor />} />
                        <Route path="/posts/new" element={<PostForm />} />
                        <Route path="/posts/:id" element={<PostDetail />} />
                        <Route path="/posts/:id/edit" element={<PostForm />} />
                    </Routes>
                </main>
            </div>
        </BrowserRouter>
    );
}

export default App;
