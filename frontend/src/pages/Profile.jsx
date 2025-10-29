import { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import PostCard from '../components/PostCard';

export default function Profile() {
    const { username } = useParams();
    const [profileData, setProfileData] = useState(null);
    const [currentUser, setCurrentUser] = useState(null); // To check if it's our own profile
    const [error, setError] = useState('');
    const [key, setKey] = useState(0); // Used to force re-render

    const refreshData = () => setKey(prevKey => prevKey + 1);
    const token = localStorage.getItem('accessToken');

    useEffect(() => {
        const fetchProfile = async () => {
            setError('');
            const token = localStorage.getItem('accessToken');
            if (!token) {
                setError('Authentication required to view profiles.');
                return;
            }

            // Fetch current user data to compare with profile
            axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/users/me`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => {
                setCurrentUser(res.data);
            }).catch(err => {
                console.error("Could not fetch current user", err);
            });

            try {
                const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/users/${username}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setProfileData(response.data);
                console.log(response.data);
            } catch (err) {
                if (err.response && err.response.status === 404) {
                    setError('User not found.');
                } else {
                    setError('Failed to fetch profile data.');
                }
                console.error('Profile fetch error:', err);
            }
        };

        fetchProfile();
    }, [username, key]);

    const handleFollowToggle = async () => {
        try {
            // Optimistic UI update
            const isCurrentlyFollowing = profileData.is_following;
            const originalFollowersCount = profileData.followers_count;

            setProfileData(prev => ({
                ...prev,
                is_following: !isCurrentlyFollowing,
                // followers_count: isCurrentlyFollowing ? originalFollowersCount - 1 : originalFollowersCount + 1,
            }));

            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/users/${username}/follow`, {}, {
                headers: { Authorization: `Bearer ${token}` },
            });
        } catch (error) {
            console.error('Failed to toggle follow:', error);
            // Revert on error by refreshing data
            refreshData();
        }
    };

    if (error) {
        return <div className="text-center text-red-500 dark:text-red-400 mt-8">{error}</div>;
    }

    if (!profileData) {
        return <div className="text-center text-gray-500 mt-8">Loading profile...</div>;
    }

    const { posts, bio, date_joined, followers_count, following_count, profile_pic } = profileData;
    const isOwnProfile = currentUser && currentUser.username === profileData.username;
    const daysActive = Math.floor((new Date() - new Date(date_joined)) / (1000 * 60 * 60 * 24));

    return (
        <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-8">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                {profile_pic ? (
                    <img src={`${import.meta.env.VITE_API_BASE_URL}/${profile_pic}`} alt="Profile" className="w-32 h-32 rounded-full object-cover border-4 border-violet-500" />
                ) : (
                    <div className="w-32 h-32 rounded-full bg-gray-300 dark:bg-gray-700 flex items-center justify-center text-gray-500 text-4xl font-bold">
                        {profileData.username.charAt(0).toUpperCase()}
                    </div>
                )}
                <div className="flex-grow text-center sm:text-left">
                    <div className="flex flex-col sm:flex-row justify-between items-center">
                        <h1 className="text-4xl font-bold dark:text-white">{profileData.username}</h1>
                        {isOwnProfile ? (
                            <Link to="/profile/edit" className="mt-2 sm:mt-0 px-4 py-2 text-sm font-semibold rounded-md bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600">Edit Profile</Link>
                        ) : (
                            <button onClick={handleFollowToggle} className="mt-2 sm:mt-0 px-4 py-2 text-sm font-semibold rounded-md bg-violet-600 text-gray-50 hover:bg-violet-700">
                                {profileData.is_following ? 'Unfollow' : 'Follow'}
                            </button>
                        )}
                    </div>
                    <p className="text-lg text-gray-500 dark:text-gray-400">{profileData.email}</p>
                    {bio && <p className="mt-2 text-gray-600 dark:text-gray-300">{bio}</p>}
                    <div className="mt-4 flex justify-center sm:justify-start gap-4 text-sm text-gray-500 dark:text-gray-400">
                        <span><strong className="dark:text-gray-200">{posts.length}</strong> Posts</span>
                        <span><strong className="dark:text-gray-200">{followers_count}</strong> Followers</span>
                        {/* <span><strong className="dark:text-gray-200">{following_count}</strong> Following</span> */}
                        <span>Joined {new Date(date_joined).toLocaleDateString()}</span>
                        <span>Active for <strong className="dark:text-gray-200">{daysActive}</strong> days</span>
                    </div>
                </div>
            </div>

            <div>
                <div className="space-y-4">
                    {posts.length > 0 ? posts.map(post => <PostCard key={post.id} post={post} onCommentAdded={refreshData} />) : <p className="dark:text-gray-400">You haven't created any posts yet.</p>}
                    {isOwnProfile? (<Link to="/create-post" className="px-4 py-2 text-sm font-semibold rounded-md bg-violet-600 text-gray-50 hover:bg-violet-700">Create Post</Link>) : null}
                </div>
            </div>
        </div>
    );
}