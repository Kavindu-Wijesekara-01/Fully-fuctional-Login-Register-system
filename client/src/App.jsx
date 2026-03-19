import { useState } from 'react';
import axios from 'axios';
import { GoogleLogin } from '@react-oauth/google';

axios.defaults.withCredentials = true;

function App() {
  const [isLoginView, setIsLoginView] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);

  // Normal Email/Password Login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    setIsLoading(true);

    const endpoint = isLoginView ? '/login' : '/register';
    const url = `http://localhost:5000/api/auth${endpoint}`;

    try {
      const response = await axios.post(url, { email, password });
      
      if (isLoginView) {
        setMessage({ text: `Welcome back, ${response.data.user.email}!`, type: 'success' });
      } else {
        setMessage({ text: 'Registration successful! Please login.', type: 'success' });
        setIsLoginView(true);
        setPassword('');
      }
    } catch (error) {
      setMessage({ 
        text: error.response?.data?.message || 'Something went wrong', 
        type: 'error' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Google Login Success Handler
  const handleGoogleSuccess = async (credentialResponse) => {
    setIsLoading(true);
    setMessage({ text: '', type: '' });
    
    try {
      // Google eken labena token eka apige backend ekata yawanawa
      const response = await axios.post('http://localhost:5000/api/auth/google', {
        googleToken: credentialResponse.credential,
      });
      setMessage({ text: `Google Login Successful! Welcome ${response.data.user.email}`, type: 'success' });
    } catch (error) {
      setMessage({ text: 'Google Login Failed. Please try again.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          {isLoginView ? 'Sign in to your account' : 'Create a new account'}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Or{' '}
          <button 
            onClick={() => setIsLoginView(!isLoginView)} 
            className="font-medium text-blue-600 hover:text-blue-500 transition-colors"
          >
            {isLoginView ? 'register for free' : 'sign in to your existing account'}
          </button>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl sm:rounded-xl sm:px-10 border border-gray-100">
          
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email address</label>
              <div className="mt-1">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <div className="mt-1">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {message.text && (
              <div className={`p-3 rounded-md text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
                {message.text}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors"
              >
                {isLoading ? 'Processing...' : (isLoginView ? 'Sign in' : 'Register')}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>

            <div className="mt-6 flex justify-center">
               {/* Google Official Login Button */}
               <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => {
                    setMessage({ text: 'Google Auth Failed', type: 'error' });
                  }}
                  useOneTap={false}
                  shape="rectangular"
                  theme="outline"
                  size="large"
                />
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}

export default App;