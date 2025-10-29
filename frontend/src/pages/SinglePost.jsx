import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import apiClient from '../api/axios';
import PostCard from '../components/PostCard';

export default function SinglePost() {
    const { postId } = useParams();
    const [post, setPost] = useState(null);
    const [error, setError] = useState('');
    const [key, setKey] = useState(0); // Used to force re-render
    const navigate = useNavigate();

    const refreshData = () => setKey(prevKey => prevKey + 1);

    useEffect(() => {
        const controller = new AbortController();

        const fetchPost = async () => {
            setError('');

            try {
                const response = await apiClient.get(`/api/posts/${postId}`, {
                    signal: controller.signal,
                });
                setPost(response.data);
            } catch (err) { // apiClient handles axios.isCancel
                if (err.name === 'CanceledError') {
                    console.log('Request canceled', err.message);
                    return;
                } else if (err.response && err.response.status === 404) {
                    setError('Post not found.');
                } else {
                    setError('Failed to fetch post data.');
                }
                console.error('Single post fetch error:', err);
            }
        };

        fetchPost();

        return () => controller.abort();
    }, [postId, key]);

    if (error) {
        return (
            <div className="text-center mt-8">
                <p className="text-red-500 dark:text-red-400">{error}</p>
                <button onClick={() => navigate(-1)} className="mt-4 px-4 py-2 text-sm font-semibold rounded-md bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600">
                    &larr; Go Back
                </button>
            </div>
        );
    }

    if (!post) {
        return <div className="text-center text-gray-500 mt-8">Loading post...</div>;
    }

    return (
        <div className="max-w-2xl mx-auto p-4 md:p-6">
             <button onClick={() => navigate(-1)} className="mb-4 px-3 py-1 text-sm font-semibold rounded-md bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600">
                &larr; Back
            </button>
            <PostCard post={post} onCommentAdded={refreshData} />
        </div>
    );
}
