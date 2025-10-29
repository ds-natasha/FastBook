import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function EditProfile() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        bio: '',
    });
    const [profilePicFile, setProfilePicFile] = useState(null);
    const [currentPicUrl, setCurrentPicUrl] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserData = async () => {
            const token = localStorage.getItem('accessToken');
            try { // Changed to /api/users/me
                const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/users/me`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const { username, email, bio, profile_pic } = response.data;
                setFormData({ username, email, bio: bio || '' });
                if (profile_pic) { // Changed to /api/users/me
                    setCurrentPicUrl(`${import.meta.env.VITE_API_BASE_URL}/${profile_pic}`);
                }
            } catch (err) {
                setError('Failed to load profile data.');
                console.error(err);
            }
        };
        fetchUserData();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setProfilePicFile(e.target.files[0]);
    };

    const handleRemovePicture = async () => {
        setError('');
        setIsSubmitting(true);
        const token = localStorage.getItem('accessToken');
        try { // Changed to /api/users/me
            await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/api/users/me/profile-pic`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setCurrentPicUrl('');
            setProfilePicFile(null);
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to remove profile picture.');
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        const token = localStorage.getItem('accessToken');
        const data = new FormData();
        // data.append('username', formData.username); // Removed
        // data.append('email', formData.email);       // Removed
        data.append('bio', formData.bio);
        if (profilePicFile) {
            data.append('profile_pic', profilePicFile);
        }

        try {
            await axios.put(`${import.meta.env.VITE_API_BASE_URL}/api/users/me`, data, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                },
            });
            navigate(`/profile/${formData.username}`); // Navigate back to the user's profile page
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to update profile.');
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-4 md:p-6">
            <h1 className="text-3xl font-bold mb-6 dark:text-white">Edit Profile</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="mb-3">
                    <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Username</label>
                    <p className="bg-gray-100 border border-gray-300 text-gray-900 sm:text-sm rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-400">{formData.username}</p>
                    <small className="text-gray-500 dark:text-gray-400">Username cannot be changed.</small>
                </div>
                <div className="mb-3">
                    <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Email</label>
                    <p className="bg-gray-100 border border-gray-300 text-gray-900 sm:text-sm rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-400">{formData.email}</p>
                    <small className="text-gray-500 dark:text-gray-400">Email cannot be changed.</small>
                </div>
                <div className="mb-3">
                    <label htmlFor="bio" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Bio</label>
                    <textarea id="bio" name="bio" rows="3" value={formData.bio} onChange={handleChange} className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-violet-600 focus:border-violet-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white" placeholder="Tell us about yourself..."></textarea>
                </div>
                <div className="mb-3">
                    <label htmlFor="profile_pic" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Profile Picture</label>
                    {currentPicUrl ? (
                        <div className="flex items-center gap-4 mb-2"> // Changed to /api/users/me
                            <img src={currentPicUrl} alt="Current profile" className="w-24 h-24 rounded-full object-cover" />
                            <button type="button" onClick={handleRemovePicture} disabled={isSubmitting} className="text-sm text-red-600 dark:text-red-500 hover:underline disabled:opacity-50">
                                Remove Picture
                            </button>
                        </div>
                    ) : (
                         <div className="w-24 h-24 rounded-full bg-gray-300 dark:bg-gray-700 flex items-center justify-center text-gray-500 text-4xl font-bold mb-2">
                            {formData.username.charAt(0).toUpperCase()}
                        </div>
                    )}
                    <input type="file" id="profile_pic" accept="image/*" onChange={handleFileChange} className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-gray-400 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400" />
                </div>
                {error && <p className="text-sm text-red-500 dark:text-red-400">{error}</p>}
                <div className="flex items-center gap-4">
                    <button type="submit" disabled={isSubmitting} className="text-white bg-violet-600 hover:bg-violet-700 focus:ring-4 focus:outline-none focus:ring-violet-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center disabled:bg-violet-400 dark:bg-violet-600 dark:hover:bg-violet-700 dark:focus:ring-violet-800">
                        {isSubmitting ? 'Updating...' : 'Update Profile'}
                    </button>
                    <button type="button" onClick={() => navigate(-1)} className="text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 focus:ring-4 focus:ring-gray-200 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:border-gray-600 dark:focus:ring-gray-700">
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}