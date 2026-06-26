import React, { useState } from 'react';
import './LoginPage.css';
import googleLogo from "../img/google.jpeg"; // adjust the path if necessary

// Make sure to install fontawesome or include the CDN link in your index.html
// <link rel="stylesheet" href="https://cloudflare.com">

const LoginPage = ({ onLogin, onGoRegister }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();

        // Later you'll replace this with your backend API
        onLogin();
    };
    return (
        <div className="phone-container">
            <div className="login-content">
                <div>
                    {/* Top Brand Area */}
                    <div className="brand-header">
                        <div className="brand-logo">G-<span>MAX</span></div>
                        <div className="tagline">ENTER THE CINEMATIC WORLD</div>
                    </div>

                    {/* Input Interface Area */}
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="email">Account Access</label>
                            <div className="input-wrapper">
                                <input
                                    type="text"
                                    id="email"
                                    placeholder="Email or registered phone"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                                <i className="fa-regular fa-envelope"></i>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <div className="input-wrapper">
                                <input
                                    type="password"
                                    id="password"
                                    placeholder="••••••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <i className="fa-solid fa-lock"></i>
                            </div>
                        </div>

                        <div className="form-options">
                            <label className="remember-me">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                />
                                <span>Keep me secure</span>
                            </label>
                            <a href="#forgot" className="forgot-pass">Forgot?</a>
                        </div>

                        <button type="submit" className="btn-login">Sign In</button>
                    </form>

                    {/* Alternative Integration Elements */}
                    <div className="divider">Or continue with</div>

                    <button
                        type="button"
                        className="google-signin-btn"
                    >
                        <img
                            src={googleLogo}
                            alt="Google"
                            className="google-logo"
                        />

                        <span>Continue with Google</span>
                    </button>
                </div>

                <div className="signup-text">
                    New here? <a onClick={onGoRegister} style={{ cursor: "pointer" }}>
                    Create account
                </a>

                </div>
            </div>
        </div>
    );
};

export default LoginPage;
