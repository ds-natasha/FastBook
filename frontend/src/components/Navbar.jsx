import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar({ user = null, onLogout }) {
  const [query, setQuery] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      console.log("Search for:", query);
      navigate(`/search?q=${query}`);
      setQuery("");
    }
  };

  return (
    <header className="p-4 bg-white shadow-md dark:bg-gray-800 dark:text-gray-100">
      <div className="container flex justify-between h-16 mx-auto">
        <Link to="/" aria-label="Back to homepage" className="flex items-center p-2 text-2xl font-bold text-violet-600">
          FastBook
        </Link>

        {/* Desktop Menu */}
        <div className="items-center flex-shrink-0 hidden lg:flex space-x-4">
          <form onSubmit={handleSearch} className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2">
                <button type="submit" title="Search" className="p-1 focus:outline-none focus:ring">
                  <svg fill="currentColor" viewBox="0 0 512 512" className="w-4 h-4 dark:text-gray-100">
                    <path d="M479.6,399.716l-81.084-81.084-62.368-25.767A175.014,175.014,0,0,0,368,192c0-97.047-78.953-176-176-176S16,94.953,16,192,94.953,368,192,368a175.034,175.034,0,0,0,101.619-32.377l25.7,62.2L400.4,478.911a56,56,0,1,0,79.2-79.195ZM48,192c0-79.4,64.6-144,144-144s144,64.6,144,144S271.4,336,192,336,48,271.4,48,192ZM456.971,456.284a24.028,24.028,0,0,1-33.942,0l-76.572-76.572-23.894-57.835L380.4,345.771l76.573,76.572A24.028,24.028,0,0,1,456.971,456.284Z"></path>
                  </svg>
                </button>
              </span>
              <input type="search" name="Search" placeholder="Search..." value={query}
                onChange={(e) => setQuery(e.target.value)} className="w-32 py-2 pl-10 text-sm rounded-md sm:w-auto focus:outline-none bg-gray-100 text-gray-800 focus:bg-gray-50" />
          </form>
          {user?.username ? (
            <>
              <Link to={`/profile/${user.username}`}> {user.username} </Link >
              <Link to="/dashboard" className="px-4 py-2 font-semibold rounded-md dark:text-gray-50 hover:bg-gray-100 dark:hover:bg-gray-700">
                Dashboard
              </Link>
              <button className="px-4 py-2 font-semibold rounded-md bg-violet-600 text-gray-50 hover:bg-violet-700" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="px-6 py-2 font-semibold rounded-md bg-violet-600 text-gray-50 hover:bg-violet-700">Log in</Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button title="Open menu" type="button" className="p-4 lg:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6 dark:text-gray-100">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden">
          <div className="flex flex-col items-center px-4 pt-2 pb-4 space-y-3">
            <form onSubmit={handleSearch} className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-2">
                  <button type="submit" title="Search" className="p-1 focus:outline-none focus:ring">
                    <svg fill="currentColor" viewBox="0 0 512 512" className="w-4 h-4 dark:text-gray-100">
                      <path d="M479.6,399.716l-81.084-81.084-62.368-25.767A175.014,175.014,0,0,0,368,192c0-97.047-78.953-176-176-176S16,94.953,16,192,94.953,368,192,368a175.034,175.034,0,0,0,101.619-32.377l25.7,62.2L400.4,478.911a56,56,0,1,0,79.2-79.195ZM48,192c0-79.4,64.6-144,144-144s144,64.6,144,144S271.4,336,192,336,48,271.4,48,192ZM456.971,456.284a24.028,24.028,0,0,1-33.942,0l-76.572-76.572-23.894-57.835L380.4,345.771l76.573,76.572A24.028,24.028,0,0,1,456.971,456.284Z"></path>
                    </svg>
                  </button>
                </span>
                <input type="search" name="Search" placeholder="Search..." value={query}
                  onChange={(e) => setQuery(e.target.value)} className="w-full py-2 pl-10 text-sm rounded-md bg-gray-100 text-gray-800 focus:bg-gray-50" />
            </form>
            {user?.username ? (
              <>
                <Link to={`/profile/${user.username}`} className="w-full text-center">
                  {user.username}
                </Link>
                <Link to="/dashboard" className="w-full px-4 py-2 font-semibold rounded-md bg-violet-600 text-gray-50 hover:bg-violet-700">
                  Dashboard
                </Link>
                <button className="w-full px-4 py-2 font-semibold rounded-md bg-violet-600 text-gray-50 hover:bg-violet-700" onClick={onLogout}>
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="w-full px-6 py-2 font-semibold text-center rounded-md bg-violet-600 text-gray-50 hover:bg-violet-700">Log in</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
