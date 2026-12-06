import { useState } from 'react';
import { useNavigate , Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';
import styles from './RegisterForm.module.css'

function RegisterForm() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        if (!name.trim()) {
            setError('Enter your name.');
            return;
        }
        if (!email.includes('@')) {
            setError('Enter a valid email address.');
            return;
        }
        if (password.length < 8) {
            setError('Password must be at least 8 characters.');
            return;
        }
        try {
            const response = await authService.registerUser(name, email, password);
            console.log('Registration successful!', response);
            alert('Registration successful! Check console for token.');
            login(response.data.user, response.data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Registration failed');
        }
    }
    return (
        <div className={styles.page}>
            <div className={styles.card}>
                <span className={styles.head}>VisioMeet</span>
                <h1 className={styles.title}>Create your account</h1>

                <form className={styles.form} onSubmit={handleSubmit}>
                    <label className={styles.label} htmlFor="name">Name</label>
                    <input
                        id="name"
                        type="text"
                        className={styles.input}
                        placeholder="Your full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={30}
                    />
                    <label className={styles.label} htmlFor="email">Email</label>
                    <input
                        id="email"
                        type="email"
                        className={styles.input}
                        placeholder="xyz@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <label className={styles.label} htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        className={styles.input}
                        placeholder="At least 8 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    {error && <p className={styles.error}>{error}</p>}

                    <button type="submit" className={styles.btn}>Create account</button>
                </form>

                <p className={styles.footer}>
                    Already have an account? <Link to="/login">Log in</Link>
                </p>
            </div>
        </div>
    );
}
export default RegisterForm;