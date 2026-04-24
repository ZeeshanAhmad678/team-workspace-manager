import { Link } from "react-router-dom";

const features = [
    {
        label: "Project Tracking",
        desc: "Manage all your projects with granular control and complete visibility across your team."
    },
    {
        label: "Role-Based Access",
        desc: "Assign fine-grained permissions with a dynamic RBAC engine built for scale."
    },
    {
        label: "Task Assignment",
        desc: "Create, delegate, and monitor tasks across every member of your organization."
    }
];

const Landing = () => {
    return (
        <div className="min-h-screen bg-slate-50">
            <section className="max-w-5xl mx-auto px-6 pt-20 pb-24 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-semibold mb-8 tracking-wide uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    Now in Beta
                </div>

                <h1 className="text-5xl md:text-7xl font-bold text-slate-900 leading-tight tracking-tight max-w-4xl mx-auto mb-6">
                    The workspace your{" "}
                    <span className="text-indigo-600">team</span>{" "}
                    deserves
                </h1>

                <p className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
                    Unify your projects, roles, and tasks in one intelligent workspace. Built for teams that move fast and build with clarity.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link
                        to="/register"
                        className="px-8 py-3.5 rounded-xl text-white font-semibold text-sm bg-indigo-600 hover:bg-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg hover:scale-[1.02]"
                    >
                        Get Started Free
                    </Link>
                    <Link
                        to="/login"
                        className="px-8 py-3.5 rounded-xl text-slate-700 hover:text-slate-900 font-semibold text-sm bg-white border border-slate-200 hover:border-slate-300 transition-all duration-200 shadow-sm hover:shadow-md hover:scale-[1.02]"
                    >
                        Sign In
                    </Link>
                </div>
            </section>

            <section className="max-w-5xl mx-auto px-6 pb-24">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {features.map((feature) => (
                        <div
                            key={feature.label}
                            className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 text-left group"
                        >
                            <div className="w-8 h-1 rounded-full bg-indigo-500 mb-4 group-hover:w-12 transition-all duration-300" />
                            <h3 className="text-slate-900 font-semibold text-sm mb-2">{feature.label}</h3>
                            <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Landing;