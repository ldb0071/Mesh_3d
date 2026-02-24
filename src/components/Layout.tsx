import { Link, Outlet, useLocation } from "react-router-dom";

export function Layout() {
  const loc = useLocation();
  const nav = [
    { path: "/", label: "Convert" },
    { path: "/saved", label: "Saved" },
    { path: "/settings", label: "Settings" },
  ];
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#0a0a0f]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 md:px-6">
          <Link to="/" className="text-lg font-semibold gradient-text">
            Image to 3D
          </Link>
          <div className="flex gap-1">
            {nav.map(({ path, label }) => {
              const isActive = path === "/" ? loc.pathname === "/" : loc.pathname.startsWith(path);
              return (
              <Link
                key={path}
                to={path}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white/80"
                }`}
              >
                {label}
              </Link>
            );
            })}
          </div>
        </div>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
