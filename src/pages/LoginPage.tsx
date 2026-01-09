import { useAuth } from "react-oidc-context";
import { FaCloud, FaArrowRight } from "react-icons/fa";
import "../styles/LoginPage.css";

export default function LoginPage() {
    const auth = useAuth();

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="logo-area">
                    <FaCloud className="logo-icon" />
                    <h1 className="app-title">ECM Drive</h1>
                    <p className="app-subtitle">
                        Secure, fast, and intelligent enterprise content management for your organization.
                    </p>
                </div>

                {auth.error && (
                    <div className="error-message">
                        Authentication Error: {auth.error.message}
                    </div>
                )}

                <button
                    className="login-button"
                    onClick={() => auth.signinRedirect()}
                    disabled={auth.isLoading}
                >
                    {auth.isLoading ? (
                        <div className="loading-spinner" />
                    ) : (
                        <>
                            Sign in with Organization ID <FaArrowRight />
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
