import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function Home() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/home`)
      .then(res => setStats(res.data))
      .catch(console.error);
  }, []);

  if (!stats) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-lg text-gray-500">Loading...</p>
      </div>
    );
  };

  return (
    <main className="p-4 md:p-6 space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold dark:text-gray-100">Welcome to {stats.name}</h1>
        <p className="text-gray-600 dark:text-gray-400">Version: {stats.version}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
          <h2 className="text-2xl font-semibold dark:text-gray-100">Total Users</h2>
          <p className="text-4xl font-bold text-violet-600">{stats.users}</p>
        </div>
        <div className="p-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
          <h2 className="text-2xl font-semibold dark:text-gray-100">Total Posts</h2>
          <p className="text-4xl font-bold text-violet-600">{stats.posts}</p>
        </div>
      </div>

      <div>
        <h3 className="text-3xl font-bold mb-4 dark:text-gray-100">Recent Posts</h3>
        <div className="space-y-4">
          {stats.recent_posts.map(p => (
            <div key={p.id} className="p-4 bg-white rounded-lg shadow-md dark:bg-gray-800">
              <p className="dark:text-gray-300">{p.content}</p>
              {/* Assuming a post will have an author with a username */}
              {p.author && <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">- <Link to={`/profile/${p.author.username}`} className="hover:underline">{p.author.username}</Link></p>}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
