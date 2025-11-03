import React, { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import { mountAlertManager } from "./components/Alert";
import "./index.css";
import { AuthProvider } from "./components/AuthContext";
import Home from "./Home.tsx";
import { HashRouter, Route, Routes } from "react-router-dom";
import Feedback from "./Feedback.tsx";

const App: React.FC = () => {
    useEffect(() => {
        mountAlertManager();
    }, []);

    const [eventName, setEventName] = useState("");
    const [showFeedback, setShowFeedback] = useState(false);

    return (
        <AuthProvider>
            <>
                <HashRouter>
                    <Navbar eventName={eventName} showFeedback={showFeedback} />
                    <Routes>
                        <Route path="/" element={<Home setEventName={setEventName} setShowFeedback={setShowFeedback} />} />
                        <Route path="/:id/feedback" element={<Feedback />} />
                        <Route path="/*" element={<div className="p-4 text-red-500 text-xl flex h-dvh justify-center">404 - Page not found</div>} />
                    </Routes>
                </HashRouter>
                {/* <Home /> */}
            </>
        </AuthProvider>
    );
};

export default App;
