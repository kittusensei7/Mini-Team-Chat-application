import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Chat from './pages/Chat';
import { authAPI } from './services/api';
import ToastProvider from './components/Toast';

function App() {
    return (
        <ToastProvider>
            <AppContent />
        </ToastProvider>
    );
}

function AppContent() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const verifyAuth = async () => {
            const token = authAPI.getToken();
            if (token) {
                try {
                    await authAPI.verify();
                    setIsAuthenticated(true);
                } catch (error) {
                    console.error('Auth verification failed:', error);
                    setIsAuthenticated(false);
                }
            }
            setIsLoading(false);
        };

        verifyAuth();
    }, []);

    if (isLoading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                flexDirection: 'column',
                gap: '1rem'
            }}>
                <div className="spinner" style={{ width: '40px', height: '40px' }}></div>
                <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
            </div>
        );
    }

    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/login"
                    element={isAuthenticated ? <Navigate to="/chat" /> : <Login setIsAuthenticated={setIsAuthenticated} />}
                />
                <Route
                    path="/signup"
                    element={isAuthenticated ? <Navigate to="/chat" /> : <Signup setIsAuthenticated={setIsAuthenticated} />}
                />
                <Route
                    path="/chat"
                    element={isAuthenticated ? <Chat setIsAuthenticated={setIsAuthenticated} /> : <Navigate to="/login" />}
                />
                <Route path="/" element={<Navigate to="/chat" />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
