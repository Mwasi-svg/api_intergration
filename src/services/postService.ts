import { apiClient } from "./api";

const BASE_URL = "/posts";

export const postService = {
    getPosts: <T>(page: number, limit: number) =>
        apiClient.get<T>(`${BASE_URL}?_page=${page}&_limit=${limit}`),
    getPost: <T>(id: number | string) => apiClient.get<T>(`${BASE_URL}/${id}`),
    createPost: <T>(data: unknown) => apiClient.post<T>(`${BASE_URL}`, data),
    replacePost: <T>(id: number, data: unknown) => apiClient.put<T>(`${BASE_URL}/${id}`, data),
    updatePost: <T>(id: number, data: unknown) => apiClient.patch<T>(`${BASE_URL}/${id}`, data),
    deletePost: <T>(id: number) => apiClient.delete<T>(`${BASE_URL}/${id}`),
    getUsers: <T>() => apiClient.get<T>(`/users`),
    getComments: <T>(postId: number | string) => apiClient.get<T>(`${BASE_URL}/${postId}/comments`),
    createComment: <T>(data: unknown) => apiClient.post<T>(`/comments`, data),
    deleteComment: <T>(id: number | string) => apiClient.delete<T>(`/comments/${id}`),
}

