import { useState, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import apiClient from '../api/axios';
import { AuthContext } from '../App';

export default function PostCard({ post: initialPost, onCommentAdded }) {
    const location = useLocation();
    const currentUser = useContext(AuthContext);
    const [post, setPost] = useState(initialPost);
    const [commentContent, setCommentContent] = useState('');
    const isOwnPost = currentUser && post.author && currentUser.id === post.author.id;

    const handleLikeToggle = async () => {
        try {
            // Optimistic UI update
            const originallyLiked = post.is_liked_by_current_user;
            const originalLikeCount = post.like_count;

            setPost(prevPost => ({
                ...prevPost,
                is_liked_by_current_user: !originallyLiked,
                like_count: originallyLiked ? prevPost.like_count - 1 : prevPost.like_count + 1,
            }));

            await apiClient.post(`/api/posts/${post.id}/like`);
        } catch (error) {
            console.error('Failed to toggle like:', error);
            // Revert on error
            setPost(prevPost => ({
                ...prevPost,
                is_liked_by_current_user: !prevPost.is_liked_by_current_user,
                like_count: prevPost.is_liked_by_current_user ? prevPost.like_count - 1 : prevPost.like_count + 1,
            }));
        }
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!commentContent.trim()) return;

        const formData = new FormData();
        formData.append('content', commentContent);

        try {
            const response = await apiClient.post(`/api/posts/${post.id}/comments`, formData);
            const newComment = response.data;
            
            // Optimistically update the comments list
            setPost(prevPost => ({
                ...prevPost,
                comments: [...prevPost.comments, newComment]
            }));
            setCommentContent('');
        } catch (error) {
            console.error('Failed to add comment:', error);
            alert('Could not post comment. Please try again.');
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this post?')) {
            try {
                await apiClient.delete(`/api/posts/${post.id}`);
                onCommentAdded(); // Re-use the refresh mechanism
            } catch (error) {
                console.error('Failed to delete post:', error);
                alert('Could not delete post. Please try again.');
            }
        }
    };

    return (
        <div className="p-4 bg-white rounded-lg shadow-md dark:bg-gray-800">
            {post.author && (
                 <div className="flex justify-between items-center mb-2">
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        <Link to={`/profile/${post.author.username}`} className="hover:underline">{post.author.username}</Link>
                    </p>
                    <small className="text-xs text-gray-500 dark:text-gray-400">{new Date(post.timestamp).toLocaleString()}</small>
                </div>
            )} 
            {post.image_url && ( 
                <img src={`${import.meta.env.VITE_API_BASE_URL}/${post.image_url}`} alt="Post" className="w-full h-auto max-h-[60vh] object-cover rounded-md mb-3" />
            )}
            <p className="dark:text-gray-300 mb-3">{post.content}</p>
            
            <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-4">
                    <button onClick={handleLikeToggle} className={`font-semibold ${post.is_liked_by_current_user ? 'text-violet-600' : 'hover:text-violet-500'}`}>
                        {post.is_liked_by_current_user ? 'Unlike' : 'Like'}
                    </button>
                    <span>{post.like_count} {post.like_count === 1 ? 'like' : 'likes'}</span>
                    {isOwnPost && (
                        <button onClick={handleDelete} className="font-semibold text-red-600 hover:text-red-500">
                            Delete
                        </button>
                    )}
                </div>
                <Link to={`/posts/${post.id}`} className="hover:underline">
                    View Post & Comments ({post.comments.length})
                </Link>
            </div>
            
            {location.pathname.startsWith('/posts/') && (
                <div className="mt-4 border-t pt-4 dark:border-gray-700">
                    <div className="mt-4 border-t pt-4 dark:border-gray-700">
                        {post.comments.map(comment => (
                            <div key={comment.id} className="text-sm mb-2">
                                <p>
                                    <Link to={`/profile/${comment.author.username}`} className="font-semibold hover:underline dark:text-gray-200">{comment.author.username}</Link>
                                    <span className="ml-2 dark:text-gray-300">{comment.content}</span>
                                </p>
                            </div>
                        ))}
                        <form onSubmit={handleCommentSubmit} className="mt-2">
                            <div className="flex items-center">
                                <input
                                    type="text"
                                    value={commentContent}
                                    onChange={(e) => setCommentContent(e.target.value)}
                                    placeholder="Add a comment..."
                                    className="bg-gray-100 border-none text-gray-900 sm:text-sm rounded-l-lg focus:ring-0 block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white"
                                />
                                <button type="submit" className="px-4 py-2.5 text-sm font-semibold rounded-r-lg bg-violet-600 text-gray-50 hover:bg-violet-700 disabled:bg-violet-400" disabled={!commentContent.trim()}>
                                    Post
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}