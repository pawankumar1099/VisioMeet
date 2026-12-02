import React , {useState } from 'react'
import {Link , useNavigate} from 'react-router-dom'
import { authService } from '../../services/authService'
import { useAuth } from '../../hooks/useAuth'
import styles from './RegisterForm.module.css'


function LoginForm() {
    const [email , setEmail] = useState('')
    const [password , setPassword] = useState('')
    const [error , setError] = useState('')

    const {login} = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(e){
        e.preventDefault() //stops page refresh
        setError('')
        if(!email.includes('@')){
            setError('Enter a valid email')
            return
        }
        if (password.length <8){
            setError('Password must be at least 8 characters.')
            return
        }
        try {
            const response = await authService.loginUser(email, password)
            console.log('Login successful!', response)
            login(response.data.user, response.data.token)
            navigate('/dashboard')
        } catch (err) {
            setError(err.message || 'Login failed')
        }
    }
        return (
        <div className={styles.page}>
            <div className={styles.card}>
                <span className={styles.head}>VisioMeet</span>
                <h1 className={styles.title}>Welcome Back!</h1>

                <form className={styles.form} onSubmit={handleSubmit}>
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

                    <button type="submit" className={styles.btn}>Login</button>
                </form>

                <p style={{textAlign:'center',marginTop:'10px'}}>or</p>
                <a className={styles['google-btn']} href="/api/auth/google">Continue with google</a>
                <p className={styles.footer}>
                    Create new account? <Link to="/register">Sign in</Link>
                </p>
            </div>
        </div>
    )
}
export default LoginForm;