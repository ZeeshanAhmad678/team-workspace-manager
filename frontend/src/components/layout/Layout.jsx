import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";

const Layout = () => {
    return (
        <>
            <style>{`
                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(5px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .page-fade-in {
                    animation: fadeIn 0.4s ease-in-out;
                }
            `}</style>

            <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 overflow-y-scroll">
                <Navbar />
                <main className="flex-grow container mx-auto px-4 py-8 relative z-10 page-fade-in">
                    <Outlet />
                </main>
                <Footer />
            </div>
        </>
    );
};

export default Layout;