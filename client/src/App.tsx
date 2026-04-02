import './App.css'
import ResumeAnalyzer from './components/resumeAnalyzer'
import { useState,useEffect } from 'react'
import Login from './components/login'
import { LogOut } from 'lucide-react';
function App() {
  const [user, setUser] = useState<any>(null);
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };
  return (
   <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm p-4 h-15 flex relative justify-between md:justify-end items-center text-center">
        <h1 className="text-xl font-bold text-indigo-600 md:absolute md:left-1/2 md:-translate-x-1/2 z-10">ResumeInspector</h1>
        {user && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <img src={user.picture} alt="Profile" className="w-8 h-8 rounded-full" />
              <span className="hidden sm:block text-sm font-medium text-gray-700">{user.name}</span>
            </div>
            <button 
              onClick={handleLogout}
              className="text-sm text-red-600 hover:text-red-800 font-medium"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        )}
      </header>
      <main className="p-4">
        {!user ? (
          <div className="max-w-md mx-auto mt-10">
            <Login onLoginSuccess={setUser} />
          </div>
        ) : (
          <ResumeAnalyzer />
        )}
      </main>
    </div>
  )
}
export default App
