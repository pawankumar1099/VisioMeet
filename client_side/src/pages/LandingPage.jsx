import React from 'react'
import { Link } from 'react-router-dom'
import styles from './LandingPage.module.css'

function LandingPage() {
  return (
    <div className={styles.page}>
        <h1 >VisioMeet</h1>
        <p >Instant Meeting Platform</p>
        <div>
            <Link to='/login' className={styles['login-btn']}>Log In</Link>
            <Link to='/register' className={styles['signup-btn']}>Sign In</Link>
        </div>
    </div>
  )
}

export default LandingPage