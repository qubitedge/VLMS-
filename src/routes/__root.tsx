import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { LayoutDashboard, Database, FlaskConical, BookOpen, Beaker, Users, Terminal, ShieldCheck } from "lucide-react";
import { getPendingCount, subscribeToPaymentUpdates } from "@/lib/payment-service";
import { Loader } from "@/components/Loader";
import { ErrorGraphic } from "@/components/ErrorGraphic";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { supabase, migrateGuestProgress } from "../lib/supabase";
function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center flex flex-col items-center">
        <ErrorGraphic />
        <h1 className="text-3xl font-bold text-foreground font-display mt-4">Route Not Found</h1>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
          The requested experiment or page could not be found in the registry. Check your connection or return to the main dashboard.
        </p>
        <Link to="/" className="mt-8 inline-flex items-center gap-2 rounded-full bg-cyan px-6 py-2.5 text-sm font-semibold text-cyan-foreground hover:bg-cyan/90 transition-all shadow-lg hover:scale-105">
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center flex flex-col items-center">
        <ErrorGraphic />
        <h1 className="text-3xl font-bold text-foreground font-display mt-4">Runtime Fault</h1>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
          The sandbox encountered an unexpected exception. Our systems have logged this issue.
        </p>
        <button onClick={() => { router.invalidate(); reset(); }} className="mt-8 inline-flex items-center gap-2 rounded-full bg-red-500/10 text-red-500 border border-red-500/20 px-6 py-2.5 text-sm font-semibold hover:bg-red-500/20 transition-all shadow-lg hover:scale-105">
          Re-initialize System
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "VLMS — Virtual Lab Management System" },
      { name: "description", content: "Isolated, authoritative laboratory framework for computer science curricula." },
      { property: "og:title", content: "VLMS — Virtual Lab Management System" },
      { name: "twitter:title", content: "VLMS — Virtual Lab Management System" },
      { property: "og:description", content: "Isolated, authoritative laboratory framework for computer science curricula." },
      { name: "twitter:description", content: "Isolated, authoritative laboratory framework for computer science curricula." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/1c5de5e9-659c-44d2-bc64-d262ce156f24" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/1c5de5e9-659c-44d2-bc64-d262ce156f24" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" },
      { rel: "stylesheet", href: "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
  pendingComponent: Loader,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/courses", label: "Courses", icon: Database },
  { to: "/workspace", label: "Compiler", icon: Terminal },
  { to: "/resources", label: "Resources", icon: BookOpen },
  { to: "/about", label: "About", icon: Users },
] as const;

import { useState } from "react";
import { AuthModal } from "@/components/AuthModal";
import { User } from "lucide-react";

function ProfileNav() {
  const [showAuth, setShowAuth] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [name, setName] = useState('');

  useEffect(() => {
    // Helper function to fetch the user's custom database profile info
    const fetchUserProfile = async (userId: string) => {
      setIsLoggedIn(true); // the session decides this, even if the profile row is missing
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('name')
          .eq('id', userId)
          .single();

        if (data && data.name) {
          setName(data.name);
        } else if (error) {
          console.error("Error loading user profile records:", error);
        }
      } catch (err) {
        console.error("Unexpected error retrieving profile data:", err);
      }
    };

    // 1. Initial Check: See if there is already an active session right now
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchUserProfile(session.user.id);
      } else {
        setIsLoggedIn(false);
        setName('');
      }
    });

    // 2. Continuous Listener: Watch for background state modifications (SIGN_IN, SIGN_OUT)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        const userId = session.user.id;
        fetchUserProfile(userId);
        // Deferred: Supabase can deadlock if its client is used inside this callback
        if (event === 'SIGNED_IN') setTimeout(() => migrateGuestProgress(userId), 0);
      } else {
        setIsLoggedIn(false);
        setName('');
      }
    });

    // 3. Cleanup subscription whenever the layout component unmounts
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return (
    <>
      {isLoggedIn ? (
        <Link to="/profile" className="flex items-center gap-3 pl-4 pr-2 py-2 rounded-full hover:bg-secondary transition-colors group">
          <span className="hidden sm:block text-sm font-medium text-foreground">
            {name ? name.split(' ')[0] : 'User'}
          </span>
          <div className="grid place-items-center size-9 rounded-full bg-cyan/20 text-cyan group-hover:bg-cyan/30 transition-colors">
            <User className="size-4" />
          </div>
        </Link>
      ) : (
        <button onClick={() => setShowAuth(true)} className="flex items-center gap-3 pl-4 pr-2 py-2 rounded-full hover:bg-secondary transition-colors group text-muted-foreground hover:text-foreground">
          <span className="hidden sm:block text-sm font-medium">Sign In</span>
          <div className="grid place-items-center size-9 rounded-full bg-secondary text-foreground group-hover:bg-secondary/80 transition-colors">
            <User className="size-4" />
          </div>
        </button>
      )}

      <AuthModal 
        isOpen={showAuth} 
        onClose={() => setShowAuth(false)} 
        onAuthenticated={() => {
          setShowAuth(false);
        }} 
        courseId="" 
      />
    </>
  );
}

function AdminNavPill() {
  const [pending, setPending] = useState(0);

  useEffect(() => {
    setPending(getPendingCount());
    const unsub = subscribeToPaymentUpdates(() => {
      setPending(getPendingCount());
    });
    return () => unsub();
  }, []);

  return (
    <Link
      to="/admin"
      className="relative flex items-center gap-1.5 px-3 py-2 rounded-full hover:bg-secondary text-muted-foreground hover:text-foreground text-xs font-semibold transition-colors shrink-0"
      title="Admin Portal — Verify UPI Payments"
    >
      <ShieldCheck className="size-4 text-cyan" />
      <span className="hidden xl:inline">Admin</span>
      {pending > 0 && (
        <span className="flex size-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-black text-slate-950 animate-bounce">
          {pending}
        </span>
      )}
    </Link>
  );
}

function DynamicIsland() {
  return (
    <div className="fixed top-2 md:top-4 left-1/2 -translate-x-1/2 z-40 w-[min(1440px,calc(100vw-1rem))] md:w-[min(1440px,calc(100vw-2rem))]">
      <div className="navbar flex items-center gap-2 md:gap-4 px-2 md:px-4 py-2 md:py-3 overflow-x-auto no-scrollbar">
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center gap-2 md:gap-3 pl-1 md:pl-3 pr-2 md:pr-4 py-1 md:py-2 rounded-full">
          <div className="grid place-items-center size-8 md:size-10 rounded-full bg-white overflow-hidden shadow-sm">
            <img src="/qubitedge.webp" alt="qubitedge" className="w-full h-full object-contain p-[2px]" />
          </div>
          <div className="hidden sm:flex flex-col leading-tight">
            <span className="font-display font-bold text-base tracking-tight">VLMS</span>
            <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Virtual Lab</span>
          </div>
        </Link>

        <span className="hidden md:block h-8 w-px bg-border shrink-0" />

        {/* Nav */}
        <nav className="flex items-center gap-1 md:gap-2 flex-1 justify-center shrink-0">
          {navItems.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="group relative flex items-center gap-2 rounded-full px-3 md:px-5 py-2 md:py-2.5 text-[15px] font-medium text-muted-foreground hover:text-foreground transition-colors"
              activeProps={{ className: "bg-secondary text-foreground shadow-sm" }}
            >
              <Icon className="size-4 shrink-0" />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          ))}
        </nav>

        <span className="h-8 w-px bg-border shrink-0" />

        {/* Admin & Profile Nav */}
        <div className="shrink-0 flex items-center gap-1">
          <AdminNavPill />
          <ProfileNav />
        </div>
      </div>
    </div>
  );
}

import { Chatbot } from "@/components/Chatbot";
import { TileGridBackground } from "@/components/TileGridBackground";
import { Footer } from "@/components/Footer";

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const location = useLocation();
  const hideBot = location.pathname.startsWith('/course/') || location.pathname.startsWith('/workspace');
  const isQuantumCourse = location.pathname.includes('/course/foundations-of-quantum-computing') || location.pathname.includes('/course/quantum-computing-using-qiskit-lab') || location.href.includes('/workspace?exp=qc-') || location.href.includes('/workspace?exp=qk-');
  const isDbmsCourse = location.pathname.includes('/course/dbms');
  const hasCustomBg = isQuantumCourse || isDbmsCourse;
  const hideFooter = location.pathname === '/' || location.pathname.startsWith('/workspace');

  useEffect(() => {
    console.log("🚀 Developed with ❤️ by Team SAPL | Sai Rupini• Asma • Pravallika • Likhith 👾");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <div className={`min-h-screen relative flex flex-col transition-colors duration-1000 overflow-hidden ${hasCustomBg ? 'bg-[#F8FAFF] dark:bg-[#0F172A]' : ''}`}>
        <div className="orb orb1"></div>
        <div className="orb orb2"></div>
        {!hasCustomBg && <TileGridBackground />}
        {location.pathname !== '/' && <DynamicIsland />}
        <main className={`${location.pathname !== '/' ? 'pt-24' : ''} relative z-10 flex-1 flex flex-col`}>
          <Outlet />
        </main>
        {!hideFooter && <Footer />}
        {!hideBot && <Chatbot />}
        <Toaster />
      </div>
    </QueryClientProvider>
  );
}
