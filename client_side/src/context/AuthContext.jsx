import { createContext , useState , useEffect } from 'react';
import { authService } from '../services/authService';
import { disconnectSocket } from '../services/socketService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {


    const [token, settoken] = useState(()=> localStorage.getItem("token"));
    const [user, setUser] = useState(null);
    const [loading,setLoading]= useState(true)


    useEffect(() => {
        const restoreSession = async () => {
            try {
                const res = await authService.refreshToken();
                if (res?.data?.token && res?.data?.user) {
                    settoken(res.data.token);
                    setUser(res.data.user);
                    localStorage.setItem("token", res.data.token);
                }
            } catch (err) {
                setUser(null);
                settoken(null);
                localStorage.removeItem("token");
                disconnectSocket();
            } finally {
                setLoading(false);
            }
        };

        restoreSession();
    }, []);

    const login = (userData, authToken) => {
        setUser(userData);
        settoken(authToken);
        localStorage.setItem("token", authToken);
    };

    const logout = async () => {
        try {
            await authService.logoutUser();
        } catch (err) {
            console.error(err);
        }
        disconnectSocket();
        setUser(null);
        settoken(null);
        localStorage.removeItem("token");
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};