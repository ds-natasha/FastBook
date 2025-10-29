import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import PostCard from '../components/PostCard';

function StatCard({ title, value }) {
    return (
        <div className="p-4 bg-white rounded-lg shadow-md dark:bg-gray-800">
            <h5 className="text-sm font-semibold text-gray-500 dark:text-gray-400">{title}</h5>
            <p className="text-2xl font-bold text-violet-600 dark:text-violet-400">{value}</p>
        </div>
    );
}

export default function Dashboard() {
    const [dashboardData, setDashboardData] = useState(null);
    const [error, setError] = useState('');
    const [key, setKey] = useState(0); // Used to force re-render

    const refreshData = () => setKey(prevKey => prevKey + 1);

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                setError('Authentication token not found. Please log in.');
                return;
            }

            try {
                const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/dashboard`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                setDashboardData(response.data);
            } catch (err) {
                if (err.response && err.response.status === 401) {
                    setError('Your session has expired. Please log in again.');

                } else {
                    console.log(err);   
                    setError('Failed to fetch dashboard data.');
                }
                console.error('Dashboard fetch error:', err);
            }
        };

        fetchData();
    }, [key]);

    if (error) {
        return <div className="text-center text-red-500 dark:text-red-400 mt-8">{error}</div>;
    }

    if (!dashboardData) {
        return <div className="text-center text-gray-500 mt-8">Loading dashboard...</div>;
    }

    const { stats, user_posts, all_posts } = dashboardData;

    return (
        <div className="p-4 md:p-6 space-y-8">
            <h1 className="text-3xl font-bold dark:text-white">Dashboard</h1>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard title="Your Posts" value={stats.post_count} />
                <StatCard title="Avg. Post Length" value={`${stats.avg_post_length} chars`} />
                <StatCard title="Longest Post" value={`${stats.longest_post} chars`} />
                <StatCard title="Total Characters" value={stats.total_characters} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold dark:text-gray-100">Your Recent Posts</h2>
                        <Link to="/create-post" className="px-4 py-2 text-sm font-semibold rounded-md bg-violet-600 text-gray-50 hover:bg-violet-700">Create Post</Link>
                    </div>
                    <div className="space-y-4">
                        {user_posts.length > 0 ? user_posts.map(post => <PostCard key={post.id} post={post} onCommentAdded={refreshData} />) : <p className="dark:text-gray-400">You haven't created any posts yet.</p>}
                    </div>
                </div>
                <div>
                    <h2 className="text-2xl font-bold mb-4 dark:text-gray-100">Community Feed</h2>
                    <div className="space-y-4">
                        {all_posts.map(post => <PostCard key={post.id} post={post} onCommentAdded={refreshData} />)}
                    </div>
                </div>
            </div>
        </div>
    );
}