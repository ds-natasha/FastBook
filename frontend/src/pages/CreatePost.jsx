import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function CreatePost() {
    const [content, setContent] = useState('');
    const [image, setImage] = useState(null);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        if (content.trim().length < 1 && !image) {
            setError('Post content cannot be empty.');
            setIsSubmitting(false);
            return;
        }

        const token = localStorage.getItem('accessToken');
        if (!token) {
            setError('Authentication token not found. Please log in.');
            setIsSubmitting(false);
            return;
        }

        try {
            const formData = new FormData();
            formData.append('content', content);
            if (image) {
                formData.append('image', image);
            }

            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/posts`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                },
            });
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to create post. Please try again.');
            console.error('Create post error:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-4 md:p-6">
            <h1 className="text-3xl font-bold mb-6 dark:text-white">Create a New Post</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="content" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Your Post</label>
                    <textarea id="content" rows="5" value={content} onChange={(e) => setContent(e.target.value)} className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-violet-600 focus:border-violet-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white" placeholder="What's on your mind?" maxLength="5000"></textarea>
                </div>
                <div>
                    <label htmlFor="image" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Upload Image (Optional)</label>
                    <input type="file" id="image" accept="image/png, image/jpeg, image/gif" onChange={(e) => setImage(e.target.files[0])} className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-gray-400 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400" />
                    {image && <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Selected: {image.name}</p>}
                </div>
                {error && <p className="text-sm text-red-500 dark:text-red-400">{error}</p>}
                <button type="submit" disabled={isSubmitting} className="w-full text-white bg-violet-600 hover:bg-violet-700 focus:ring-4 focus:outline-none focus:ring-violet-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center disabled:bg-violet-400 dark:bg-violet-600 dark:hover:bg-violet-700 dark:focus:ring-violet-800">
                    {isSubmitting ? 'Posting...' : 'Post'}
                </button>
            </form>
        </div>
    );
}
