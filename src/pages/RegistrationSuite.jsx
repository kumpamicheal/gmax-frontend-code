import React, { useState } from 'react';
import './RegistrationSuite.css';

const RegistrationSuite = ({ onGoLogin }) => {
    // Flows: 'normal' | 'google' | 'premium'
    const [currentFlow, setCurrentFlow] = useState('normal');

    // Form Inputs State
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        billingCycle: 'monthly', // for premium flow
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        console.log(`Submitting ${currentFlow} registration:`, formData);
    };

    return (
        <div className="phone-container">
            <div className="login-content">

                {/* Fixed Top Brand Header */}
                <div className="brand-header">
                    <div className="brand-logo">G-<span>MAX</span></div>
                    <div className="tagline">ENTER THE CINEMATIC WORLD</div>
                </div>

                {/* FLOW NAVIGATION TABS */}
                <div className="flow-tabs">
                    <button
                        className={`tab-btn ${currentFlow === 'normal' ? 'active' : ''}`}
                        onClick={() => setCurrentFlow('normal')}
                    >
                        Standard
                    </button>
                    <button
                        className={`tab-btn ${currentFlow === 'google' ? 'active' : ''}`}
                        onClick={() => setCurrentFlow('google')}
                    >
                        Google Link
                    </button>
                    <button
                        className={`tab-btn ${currentFlow === 'premium' ? 'active' : ''}`}
                        onClick={() => setCurrentFlow('premium')}
                    >
                        VIP Pass
                    </button>
                </div>

                {/* DYNAMIC FLOW CONTENT WRAPPER */}
                <div className="flow-body">

                    {/* FLOW 1: STANDARD EMAIL SIGN UP */}
                    {currentFlow === 'normal' && (
                        <form onSubmit={handleFormSubmit} className="fade-in">
                            <h2 className="flow-title">Create Account</h2>
                            <div className="form-group">
                                <label>Full Name</label>
                                <div className="input-wrapper">
                                    <input type="text" name="name" placeholder="John Doe" required onChange={handleChange}/>
                                    <i className="fa-regular fa-user"></i>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Email Address</label>
                                <div className="input-wrapper">
                                    <input type="email" name="email" placeholder="name@domain.com" required onChange={handleChange}/>
                                    <i className="fa-regular fa-envelope"></i>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Secure Password</label>
                                <div className="input-wrapper">
                                    <input type="password" name="password" placeholder="••••••••••••" required onChange={handleChange}/>
                                    <i className="fa-solid fa-lock"></i>
                                </div>
                            </div>
                            <button type="submit" className="btn-action primary-btn">Complete Sign Up</button>
                        </form>
                    )}

                    {/* FLOW 2: GOOGLE QUICK CONNECT */}
                    {currentFlow === 'google' && (
                        <div className="google-flow-panel fade-in">
                            <h2 className="flow-title">Google One-Click Secure</h2>
                            <p className="flow-desc">Link your device's primary active Google Profile to securely spin up your profile instantly without separate passwords.</p>

                            <div className="google-profile-card">
                                <div className="g-avatar">
                                    <i className="fa-brands fa-google"></i>
                                </div>
                                <div className="g-info">
                                    <span className="g-status">Secure Connection Ready</span>
                                    <span className="g-secure-text">OAuth 2.0 Encryption Active</span>
                                </div>
                            </div>

                            <button onClick={handleFormSubmit} className="btn-action google-btn">
                                <i className="fa-brands fa-google"></i> Continue with Google
                            </button>
                        </div>
                    )}

                    {/* FLOW 3: VIP PREMIUM REGISTRATION */}
                    {currentFlow === 'premium' && (
                        <form onSubmit={handleFormSubmit} className="fade-in">
                            <h2 className="flow-title">Select Premium Access</h2>
                            <p className="flow-desc">Unlock Ultra-HD 4K streaming, offline movie downloads, and unlimited profile screens.</p>

                            <div className="premium-tier-selection">
                                <label className={`tier-card ${formData.billingCycle === 'monthly' ? 'selected' : ''}`}>
                                    <input
                                        type="radio"
                                        name="billingCycle"
                                        value="monthly"
                                        checked={formData.billingCycle === 'monthly'}
                                        onChange={handleChange}
                                    />
                                    <div className="tier-details">
                                        <span className="tier-name">Monthly Pass</span>
                                        <span className="tier-perks">Cancel anytime • 2 Screens</span>
                                    </div>
                                    <span className="tier-price">$9.99/mo</span>
                                </label>

                                <label className={`tier-card ${formData.billingCycle === 'yearly' ? 'selected' : ''}`}>
                                    <div className="best-value-badge">Save 20%</div>
                                    <input
                                        type="radio"
                                        name="billingCycle"
                                        value="yearly"
                                        checked={formData.billingCycle === 'yearly'}
                                        onChange={handleChange}
                                    />
                                    <div className="tier-details">
                                        <span className="tier-name">Annual Cine-Pass</span>
                                        <span className="tier-perks">Priority streaming • 4 Screens</span>
                                    </div>
                                    <span className="tier-price">$95.99/yr</span>
                                </label>
                            </div>

                            <button type="submit" className="btn-action premium-btn">
                                <i className="fa-solid fa-crown"></i> Activate VIP Membership
                            </button>
                        </form>
                    )}

                </div>

                {/* Fixed App Footer Toggle */}
                <div className="signup-text">
                    Already have a profile? <a onClick={onGoLogin} style={{ cursor: "pointer" }}>
                    Sign In here
                </a>

                </div>

            </div>
        </div>
    );
};

export default RegistrationSuite;
