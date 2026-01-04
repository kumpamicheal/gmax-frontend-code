import "./SplashScreen.css";
import logo from "../assets/logo/logo.png";

function SplashScreen() {
    return (
        <div className="splash-container">
            <img src={logo} alt="App Logo" className="splash-logo" />

            <p className="splash-tagline">Unlimited Movies & Series</p>
        </div>
    );
}

export default SplashScreen;
