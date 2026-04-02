import { GoogleLogin } from '@react-oauth/google';
import { useState } from 'react';
interface LoginProps {
  onLoginSuccess: (user: any) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [error, setError] = useState("");
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      // Send the Google token to our backend
      const res = await fetch(`${apiUrl}/api/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: credentialResponse.credential }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to authenticate with server");
      }

      // Save our custom JWT and user data to localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      
      // Update parent component state
      onLoginSuccess(data.user);
      
    } catch (err) {
      console.error(err);
      setError("Login failed. Please try again.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">Sign in to Analyze Resumes</h2>
      <p className="text-gray-600 mb-6 text-center">
        Create an account to upload your resume and get personalized insights.
      </p>
      
      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={() => setError("Google Sign-In was unsuccessful")}
        useOneTap
      />
      {error && <p className="mt-4 text-red-500 text-sm">{error}</p>}
    </div>
  );
}