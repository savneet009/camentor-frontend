"use client";
import { useState, useEffect, useRef } from "react";

const CONFIGURED_API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";
const LOCAL_API_BASE_URL = "http://localhost:8000";

const nowTime = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const getApiRoot = () => {
  const isLocalBrowser =
    typeof window !== "undefined" &&
    ["localhost", "127.0.0.1"].includes(window.location.hostname);
  const base = (CONFIGURED_API_BASE_URL || (isLocalBrowser ? LOCAL_API_BASE_URL : "")).replace(/\/+$/, "");
  if (!base) {
    throw new Error("Set NEXT_PUBLIC_API_BASE_URL to your backend URL");
  }
  return base.endsWith("/api") ? base : `${base}/api`;
};

const apiUrl = (path) => `${getApiRoot()}${path.startsWith("/") ? path : `/${path}`}`;

const getStoredToken = () => {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem("caMentorToken") || "";
};

const setStoredToken = (token) => {
  if (typeof window !== "undefined" && token) {
    window.localStorage.setItem("caMentorToken", token);
  }
};

const clearStoredToken = () => {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem("caMentorToken");
  }
};

async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  const token = options.token || getStoredToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(apiUrl(path), {
    ...options,
    headers,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};
  if (!response.ok) {
    throw new Error(data.message || `Request failed with ${response.status}`);
  }
  return data;
}

// ==================== MOCK DATA ====================
const MOCK_MESSAGES = [
  { id: 1, role: "assistant", text: "Hello! I'm your CA Mentor AI Tutor. I can help you with any CA Foundation, Inter, or Final topics. What would you like to learn today?", time: "10:00 AM" },
  { id: 2, role: "user", text: "Can you explain AS-2 Valuation of Inventories?", time: "10:01 AM" },
  { id: 3, role: "assistant", text: "Great question! AS-2 deals with the valuation of inventories. Here are the key points:\n\n📌 **Scope**: Applies to all inventories except WIP under construction contracts, financial instruments, and biological assets.\n\n📦 **Cost of Inventories includes**:\n• Cost of purchase (including duties, freight)\n• Cost of conversion (direct labor + overheads)\n• Other costs incurred to bring inventory to its present location\n\n📊 **Cost Formulas allowed**:\n1. FIFO (First In First Out)\n2. Weighted Average Cost\n\n⚠️ **LIFO is NOT permitted** under AS-2.\n\n📉 **Lower of Cost or NRV**: Inventories should be measured at the lower of cost and Net Realizable Value.\n\nWould you like me to solve some practice problems on this topic?", time: "10:01 AM" },
];

const MOCK_QUESTIONS = [
  {
    id: 1,
    subject: "Financial Accounting",
    question: "Under AS-2, which of the following cost formulas is NOT permitted for valuation of inventories?",
    options: ["FIFO", "Weighted Average", "LIFO", "Specific Identification"],
    correct: 2,
    explanation: "LIFO (Last In First Out) is not permitted under AS-2 Valuation of Inventories. Only FIFO and Weighted Average Cost are allowed.",
  },
  {
    id: 2,
    subject: "Business Laws",
    question: "Under the Indian Contract Act, 1872, a contract made by a minor is:",
    options: ["Valid", "Voidable at the option of minor", "Void ab initio", "Illegal"],
    correct: 2,
    explanation: "A contract made by a minor is void ab initio (void from the beginning) as a minor lacks the capacity to contract.",
  },
  {
    id: 3,
    subject: "Taxation",
    question: "The maximum deduction allowed under Section 80C of Income Tax Act is:",
    options: ["₹1,00,000", "₹1,25,000", "₹1,50,000", "₹2,00,000"],
    correct: 2,
    explanation: "The maximum deduction under Section 80C is ₹1,50,000 per annum from gross total income.",
  },
];

const PERFORMANCE_DATA = [
  { month: "Aug", score: 52 },
  { month: "Sep", score: 61 },
  { month: "Oct", score: 58 },
  { month: "Nov", score: 67 },
  { month: "Dec", score: 74 },
  { month: "Jan", score: 79 },
  { month: "Feb", score: 85 },
];

const SUBJECT_DATA = [
  { subject: "Fin. Acc.", accuracy: 82, color: "#3B82F6" },
  { subject: "Law", accuracy: 68, color: "#8B5CF6" },
  { subject: "Taxation", accuracy: 75, color: "#10B981" },
  { subject: "Costing", accuracy: 59, color: "#F59E0B" },
  { subject: "Audit", accuracy: 71, color: "#EF4444" },
  { subject: "SFM", accuracy: 64, color: "#06B6D4" },
];

const HEATMAP_DATA = Array.from({ length: 7 }, (_, week) =>
  Array.from({ length: 7 }, (_, day) => ({
    week,
    day,
    value: Math.floor(Math.random() * 5),
  }))
).flat();

const TESTIMONIALS = [
  { name: "Priya Sharma", level: "CA Final", rank: "AIR 12", avatar: "PS", text: "CA Mentor's AI Tutor explained SFM concepts better than my coaching classes. The mock tests are incredibly realistic. Cleared Final in first attempt!", rating: 5 },
  { name: "Rahul Verma", level: "CA Inter", rank: "AIR 34", avatar: "RV", text: "The performance analytics showed exactly where I was weak. Targeted my preparation and improved from 45% to 78% accuracy in just 2 months.", rating: 5 },
  { name: "Ananya Patel", level: "CA Foundation", rank: "AIR 8", avatar: "AP", text: "As a working professional, the AI Study Planner helped me prepare efficiently. The structured approach is perfect for self-study.", rating: 5 },
  { name: "Karan Singh", level: "CA Final", rank: "AIR 21", avatar: "KS", text: "The quality of mock tests is unmatched. Each question comes with detailed explanations. Worth every rupee!", rating: 5 },
];

const WEAK_TOPICS = [
  { topic: "Derivatives & Hedging", subject: "SFM", accuracy: 38, trend: "down" },
  { topic: "Capital Budgeting", subject: "FM", accuracy: 45, trend: "up" },
  { topic: "Partnership Accounts", subject: "Fin. Acc.", accuracy: 51, trend: "up" },
  { topic: "GST Input Tax Credit", subject: "Taxation", accuracy: 54, trend: "down" },
];

const FALLBACK_MATERIALS = [
  {
    id: "demo-accounts",
    level: "Foundation",
    title: "Accounting Fundamentals Handbook",
    description: "Core journal, ledger, trial balance and final accounts concepts with solved examples.",
    type: "PDF",
    subject: { name: "Accounts", color: "#6366f1" },
    viewUrl: "",
  },
  {
    id: "demo-tax",
    level: "Intermediate",
    title: "Direct Tax Fast Revision",
    description: "Updated tax rates, deduction charts, and practical question sets.",
    type: "PDF",
    subject: { name: "Taxation", color: "#10b981" },
    viewUrl: "",
  },
  {
    id: "demo-audit",
    level: "Final",
    title: "Advanced Auditing Master Notes",
    description: "SA-wise compact notes, reporting formats and frequently tested points.",
    type: "PDF",
    subject: { name: "Audit", color: "#f59e0b" },
    viewUrl: "",
  },
];

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "🏠" },
  { id: "materials", label: "Study Material", icon: "📚" },
  { id: "tests", label: "Mock Tests", icon: "📝" },
  { id: "tutor", label: "AI Tutor", icon: "🤖" },
  { id: "analytics", label: "Analytics", icon: "📊" },
  { id: "planner", label: "Study Planner", icon: "📅" },
  { id: "profile", label: "Profile", icon: "👤" },
];

// ==================== UTILITY COMPONENTS ====================

const cn = (...classes) => classes.filter(Boolean).join(" ");

function Badge({ children, variant = "default", className }) {
  const variants = {
    default: "bg-blue-100 text-blue-700",
    success: "bg-green-100 text-green-700",
    warning: "bg-amber-100 text-amber-700",
    danger: "bg-red-100 text-red-700",
    purple: "bg-purple-100 text-purple-700",
  };
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold", variants[variant], className)}>
      {children}
    </span>
  );
}

function Card({ children, className, hover = false }) {
  return (
    <div className={cn(
      "bg-white rounded-2xl border border-slate-100 shadow-sm",
      hover && "transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer",
      className
    )}>
      {children}
    </div>
  );
}

function Button({ children, variant = "primary", size = "md", onClick, className, disabled, type = "button" }) {
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-200",
    secondary: "bg-slate-100 hover:bg-slate-200 text-slate-700",
    outline: "border-2 border-blue-600 text-blue-600 hover:bg-blue-50",
    ghost: "hover:bg-slate-100 text-slate-600",
    gradient: "bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white shadow-lg shadow-blue-200",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-5 py-2.5 text-sm",
    lg: "px-8 py-3.5 text-base",
    xl: "px-10 py-4 text-lg",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </button>
  );
}

function StarRating({ rating }) {
  return (
    <div className="flex gap-0.5">
      {[...Array(5)].map((_, i) => (
        <span key={i} className={i < rating ? "text-amber-400" : "text-slate-200"}>★</span>
      ))}
    </div>
  );
}

// ==================== LANDING PAGE COMPONENTS ====================

function Navbar({ onNavigate, currentPage }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
      scrolled ? "bg-white/80 backdrop-blur-xl border-b border-slate-100 shadow-sm" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate("landing")}>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white font-bold text-sm">CA</div>
            <span className="font-bold text-slate-900 text-lg">CA Mentor</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {["Features", "Courses", "Pricing", "Testimonials"].map(item => (
              <a key={item} href="#" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">{item}</a>
            ))}
          </div>
          <div className="hidden md:flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => onNavigate("login")}>Sign In</Button>
            <Button variant="gradient" size="sm" onClick={() => onNavigate("register")}>Get Started Free</Button>
          </div>
          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            <span className="text-xl">{mobileOpen ? "✕" : "☰"}</span>
          </button>
        </div>
        {mobileOpen && (
          <div className="md:hidden pb-4 border-t border-slate-100 mt-2 pt-4 space-y-3">
            {["Features", "Courses", "Pricing", "Testimonials"].map(item => (
              <a key={item} href="#" className="block text-sm font-medium text-slate-600 py-1">{item}</a>
            ))}
            <Button variant="ghost" size="sm" className="w-full" onClick={() => onNavigate("login")}>Sign In</Button>
            <Button variant="gradient" size="sm" className="w-full" onClick={() => onNavigate("register")}>Get Started Free</Button>
          </div>
        )}
      </div>
    </nav>
  );
}

function HeroSection({ onNavigate }) {
  const [count, setCount] = useState({ students: 0, questions: 0, success: 0 });

  useEffect(() => {
    const target = { students: 50000, questions: 250000, success: 94 };
    const duration = 2000;
    const steps = 60;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      setCount({
        students: Math.floor(target.students * progress),
        questions: Math.floor(target.questions * progress),
        success: Math.floor(target.success * progress),
      });
      if (step >= steps) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-violet-950 pt-16">
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-blue-600/20 blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-violet-600/20 blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 rounded-full bg-cyan-500/10 blur-2xl animate-pulse" style={{ animationDelay: "2s" }} />
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(to right, #fff 1px, transparent 1px)",
          backgroundSize: "60px 60px"
        }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        {/* <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white mb-6 leading-tight">
          <span className="block mb-3 text-6xl sm:text-7xl md:text-8xl lg:text-9xl bg-gradient-to-r from-blue-300 via-cyan-300 to-violet-300 text-transparent bg-clip-text">
            CA Mentor
          </span>
          Crack CA Without
          <span className="block bg-gradient-to-r from-blue-400 via-cyan-400 to-violet-400 text-transparent bg-clip-text">
            Expensive Coaching
          </span>
        </h1> */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white mb-6 leading-tight">

  {/* BIG BRAND TITLE */}
  <span className="block mb-4 text-7xl sm:text-8xl md:text-9xl lg:text-[10rem] bg-gradient-to-r from-blue-300 via-cyan-300 to-violet-300 text-transparent bg-clip-text">
    CA Mentor
  </span>

  {/* MAIN HEADLINE */}
  <span className="block">
    Crack CA Without
  </span>

  <span className="block bg-gradient-to-r from-blue-400 via-cyan-400 to-violet-400 text-transparent bg-clip-text">
    Expensive Coaching
  </span>
</h1>
        <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          AI-powered structured learning for Foundation, Inter & Final. Get personalized tutoring, smart mock tests, and performance analytics — at a fraction of coaching costs.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Button variant="gradient" size="xl" onClick={() => onNavigate("register")} className="w-full sm:w-auto">
            🚀 Get Started Free
          </Button>
          <Button variant="outline" size="xl" onClick={() => onNavigate("tutor")} className="border-white/20 text-white hover:bg-white/10 w-full sm:w-auto">
            ▶ Explore Demo
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto">
          {[
            { value: count.students.toLocaleString() + "+", label: "Students" },
            { value: count.questions.toLocaleString() + "+", label: "Practice Questions" },
            { value: count.success + "%", label: "First Attempt Clear Rate" },
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <div className="text-2xl sm:text-3xl font-black text-white">{stat.value}</div>
              <div className="text-xs sm:text-sm text-slate-400 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Hero UI Preview */}
        <div className="mt-16 relative max-w-4xl mx-auto">
          <div className="absolute -inset-4 bg-gradient-to-r from-blue-600/30 to-violet-600/30 rounded-3xl blur-xl" />
          <div className="relative bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-4 sm:p-6 shadow-2xl">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <div className="flex-1 bg-slate-800 rounded-full h-5 ml-4 flex items-center px-3">
                <span className="text-slate-500 text-xs">ca-mentor.ai/dashboard</span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-left">
              {[
                { label: "Today's Study Time", value: "4h 32m", icon: "⏱️", color: "blue" },
                { label: "Mock Test Score", value: "82%", icon: "📝", color: "green" },
                { label: "Rank Improvement", value: "+156", icon: "🚀", color: "purple" },
              ].map((item, i) => (
                <div key={i} className="bg-slate-800/60 rounded-xl p-3 border border-white/5">
                  <div className="text-xl mb-2">{item.icon}</div>
                  <div className="text-white font-bold text-base sm:text-lg">{item.value}</div>
                  <div className="text-slate-400 text-xs">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  const features = [
    {
      icon: "🤖",
      title: "AI Tutor",
      desc: "Get instant, personalized explanations for any CA concept. Like having an expert CA faculty available 24/7.",
      tags: ["NLP-Powered", "Instant Answers"],
      color: "blue",
    },
    {
      icon: "📝",
      title: "Smart Mock Tests",
      desc: "ICAI-pattern tests with adaptive difficulty. Real exam simulation with detailed answer explanations.",
      tags: ["ICAI Pattern", "Adaptive AI"],
      color: "violet",
    },
    {
      icon: "📊",
      title: "Performance Analytics",
      desc: "Deep insights into your preparation. Track accuracy, identify weak topics, and optimize your study time.",
      tags: ["Real-time", "Predictive"],
      color: "green",
    },
    {
      icon: "📅",
      title: "AI Study Planner",
      desc: "Personalized study schedules based on your exam date, weak areas, and daily availability.",
      tags: ["Smart Schedule", "Dynamic Updates"],
      color: "amber",
    },
    {
      icon: "🎯",
      title: "Concept Cards",
      desc: "Bite-sized flashcards for quick revision. Spaced repetition algorithm ensures maximum retention.",
      tags: ["Spaced Repetition", "Quick Revision"],
      color: "rose",
    },
    {
      icon: "👥",
      title: "Peer Discussions",
      desc: "Connect with thousands of CA aspirants. Share doubts, resources, and motivation.",
      tags: ["Community", "Live Discussions"],
      color: "cyan",
    },
  ];

  const colorMap = {
    blue: { bg: "bg-blue-50", icon: "bg-blue-100 text-blue-600", border: "border-blue-100" },
    violet: { bg: "bg-violet-50", icon: "bg-violet-100 text-violet-600", border: "border-violet-100" },
    green: { bg: "bg-emerald-50", icon: "bg-emerald-100 text-emerald-600", border: "border-emerald-100" },
    amber: { bg: "bg-amber-50", icon: "bg-amber-100 text-amber-600", border: "border-amber-100" },
    rose: { bg: "bg-rose-50", icon: "bg-rose-100 text-rose-600", border: "border-rose-100" },
    cyan: { bg: "bg-cyan-50", icon: "bg-cyan-100 text-cyan-600", border: "border-cyan-100" },
  };

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="default" className="mb-4">⚡ Features</Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-4">
            Everything You Need to <span className="text-blue-600">Clear CA</span>
          </h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            A complete ecosystem built specifically for CA preparation. No more juggling between multiple resources.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => {
            const c = colorMap[feature.color];
            return (
              <div
                key={i}
                className={cn(
                  "group relative rounded-2xl p-6 border transition-all duration-300 cursor-pointer",
                  "hover:shadow-xl hover:-translate-y-2",
                  c.bg, c.border
                )}
              >
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 transition-transform group-hover:scale-110", c.icon)}>
                  {feature.icon}
                </div>
                <h3 className="font-bold text-slate-900 text-lg mb-2">{feature.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-4">{feature.desc}</p>
                <div className="flex gap-2 flex-wrap">
                  {feature.tags.map(tag => (
                    <span key={tag} className="text-xs font-medium text-slate-500 bg-white/80 border border-slate-200 rounded-full px-2.5 py-1">{tag}</span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function CourseLevelsSection({ onNavigate }) {
  const levels = [
    {
      name: "Foundation",
      badge: "Entry Level",
      badgeVariant: "success",
      subjects: ["Principles of Accounting", "Business Laws", "Business Mathematics", "Business Economics"],
      exams: "2 exams per year",
      students: "18,000+",
      color: "from-emerald-500 to-teal-600",
      bg: "bg-gradient-to-br from-emerald-50 to-teal-50",
      border: "border-emerald-200",
      duration: "4 months",
    },
    {
      name: "Intermediate",
      badge: "Most Popular",
      badgeVariant: "warning",
      subjects: ["Advanced Accounting", "Corporate Laws", "Taxation", "Cost & Management Accounting"],
      exams: "2 groups, 2 exams/year",
      students: "22,000+",
      color: "from-blue-500 to-violet-600",
      bg: "bg-gradient-to-br from-blue-50 to-violet-50",
      border: "border-blue-200",
      duration: "8 months",
      featured: true,
    },
    {
      name: "Final",
      badge: "Advanced",
      badgeVariant: "danger",
      subjects: ["Financial Reporting", "SFM", "Advanced Auditing", "Indirect Tax Laws"],
      exams: "2 groups, 2 exams/year",
      students: "10,000+",
      color: "from-rose-500 to-orange-600",
      bg: "bg-gradient-to-br from-rose-50 to-orange-50",
      border: "border-rose-200",
      duration: "12 months",
    },
  ];

  return (
    <section className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="purple" className="mb-4">📚 Course Levels</Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-4">
            Complete Coverage for <span className="text-blue-600">All CA Levels</span>
          </h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Structured content aligned with the latest ICAI curriculum across all three levels.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {levels.map((level, i) => (
            <div
              key={i}
              className={cn(
                "relative rounded-3xl overflow-hidden border-2 transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 cursor-pointer",
                level.bg, level.border,
                level.featured && "ring-2 ring-blue-500 ring-offset-4"
              )}
            >
              {level.featured && (
                <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-blue-600 to-violet-600 text-white text-center text-xs font-bold py-1.5">
                  ⭐ MOST POPULAR
                </div>
              )}
              <div className={cn("p-6", level.featured && "pt-10")}>
                <div className={cn("w-12 h-12 rounded-2xl bg-gradient-to-br flex items-center justify-center text-white font-black text-lg mb-4", level.color)}>
                  {level.name[0]}
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-2xl font-black text-slate-900">CA {level.name}</h3>
                  <Badge variant={level.badgeVariant}>{level.badge}</Badge>
                </div>
                <div className="flex gap-4 text-sm text-slate-500 mb-4">
                  <span>📅 {level.duration}</span>
                  <span>👥 {level.students}</span>
                </div>
                <div className="space-y-2 mb-6">
                  {level.subjects.map((subj, j) => (
                    <div key={j} className="flex items-center gap-2 text-sm text-slate-600">
                      <span className="text-green-500">✓</span>
                      {subj}
                    </div>
                  ))}
                  <div className="text-sm text-slate-400 italic">+ more subjects covered</div>
                </div>
                <div className="text-xs text-slate-500 mb-4">📋 {level.exams}</div>
                <Button
                  variant={level.featured ? "gradient" : "outline"}
                  className="w-full"
                  onClick={() => onNavigate("register")}
                >
                  Start {level.name} →
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialsSection() {
  return (
    <section className="py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="success" className="mb-4">🏆 Success Stories</Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-4">
            Real Results from <span className="text-blue-600">Real Aspirants</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <Card key={i} hover className="p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white font-bold text-sm">
                  {t.avatar}
                </div>
                <div>
                  <div className="font-semibold text-slate-900 text-sm">{t.name}</div>
                  <div className="text-xs text-slate-500">{t.level} • {t.rank}</div>
                </div>
              </div>
              <StarRating rating={t.rating} />
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">&ldquo;{t.text}&rdquo;</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function PricingSection({ onNavigate }) {
  const plans = [
    {
      name: "Free",
      price: "₹0",
      period: "forever",
      desc: "Perfect for getting started",
      features: [
        "100 Practice Questions/month",
        "5 Mock Tests/month",
        "Basic Performance Analytics",
        "Community Forum Access",
        "Foundation Level Content",
      ],
      cta: "Start for Free",
      variant: "outline",
    },
    {
      name: "Premium",
      price: "₹999",
      period: "per month",
      desc: "For serious CA aspirants",
      features: [
        "Unlimited Practice Questions",
        "Unlimited Mock Tests",
        "AI Tutor (Unlimited queries)",
        "Advanced Performance Analytics",
        "All Three CA Levels",
        "AI Study Planner",
        "Live Doubt Sessions",
        "Previous Year Papers",
        "Priority Support",
      ],
      cta: "Start 7-Day Free Trial",
      variant: "gradient",
      featured: true,
      badge: "Most Popular",
    },
  ];

  return (
    <section className="py-24 bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="default" className="mb-4">💰 Pricing</Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-4">
            Transparent, <span className="text-blue-600">Affordable Pricing</span>
          </h2>
          <p className="text-lg text-slate-500">
            Save ₹1,50,000+ on coaching fees. Get better preparation with AI.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {plans.map((plan, i) => (
            <div
              key={i}
              className={cn(
                "relative rounded-3xl border-2 p-8 transition-all duration-300",
                plan.featured
                  ? "border-blue-500 bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-2xl shadow-blue-200 scale-105"
                  : "border-slate-200 bg-white hover:border-blue-200 hover:shadow-xl"
              )}
            >
              {plan.featured && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-amber-400 text-amber-900 text-xs font-black px-4 py-1.5 rounded-full">
                  ⭐ {plan.badge}
                </div>
              )}
              <div className="mb-6">
                <h3 className={cn("text-xl font-bold mb-1", plan.featured ? "text-white" : "text-slate-900")}>{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className={cn("text-4xl font-black", plan.featured ? "text-white" : "text-slate-900")}>{plan.price}</span>
                  <span className={cn("text-sm", plan.featured ? "text-blue-200" : "text-slate-400")}>/{plan.period}</span>
                </div>
                <p className={cn("text-sm", plan.featured ? "text-blue-200" : "text-slate-500")}>{plan.desc}</p>
              </div>
              <div className="space-y-3 mb-8">
                {plan.features.map((feature, j) => (
                  <div key={j} className="flex items-center gap-2 text-sm">
                    <span className={plan.featured ? "text-blue-300" : "text-green-500"}>✓</span>
                    <span className={plan.featured ? "text-blue-100" : "text-slate-600"}>{feature}</span>
                  </div>
                ))}
              </div>
              <Button
                variant={plan.featured ? "secondary" : "gradient"}
                className={cn("w-full", plan.featured && "bg-white text-blue-600 hover:bg-blue-50")}
                onClick={() => onNavigate("register")}
              >
                {plan.cta}
              </Button>
            </div>
          ))}
        </div>

        <p className="text-center text-slate-500 text-sm mt-8">
          🔒 No credit card required • Cancel anytime • 30-day money-back guarantee
        </p>
      </div>
    </section>
  );
}

function Footer({ onNavigate }) {
  return (
    <footer className="bg-slate-950 text-slate-400 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white font-bold text-sm">CA</div>
              <span className="font-bold text-white text-lg">CA Mentor</span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs">

            </p>
            <div className="flex gap-3 mt-4">
              {["Twitter", "LinkedIn", "YouTube", "Instagram"].map(s => (
                <div key={s} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-blue-600 flex items-center justify-center cursor-pointer transition-colors text-xs">{s[0]}</div>
              ))}
            </div>
          </div>
          {[
            { title: "Product", links: ["Features", "Pricing", "Mock Tests", "AI Tutor", "Analytics"] },
            { title: "Resources", links: ["Blog", "ICAI Updates", "Previous Papers", "Study Tips", "Webinars"] },
            { title: "Company", links: ["About Us", "Careers", "Press", "Contact", "Privacy Policy"] },
          ].map(col => (
            <div key={col.title}>
              <h4 className="text-white font-semibold mb-4">{col.title}</h4>
              <div className="space-y-2">
                {col.links.map(link => (
                  <div key={link} className="text-sm hover:text-white cursor-pointer transition-colors">{link}</div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm">© 2024 CA Mentor Technologies Pvt. Ltd. All rights reserved.</p>
          <p className="text-sm">Made with ❤️ for CA aspirants across India</p>
        </div>
      </div>
    </footer>
  );
}

function LandingPage({ onNavigate }) {
  return (
    <div className="min-h-screen">
      <Navbar onNavigate={onNavigate} />
      <HeroSection onNavigate={onNavigate} />
      <FeaturesSection />
      <CourseLevelsSection onNavigate={onNavigate} />
      <TestimonialsSection />
      <PricingSection onNavigate={onNavigate} />
      <Footer onNavigate={onNavigate} />
    </div>
  );
}

function AuthPage({ mode = "login", onNavigate, onAuth }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    level: "Final",
  });
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setStatus("");

    try {
      const payload = await apiRequest(isRegister ? "/auth/register" : "/auth/login", {
        method: "POST",
        token: "",
        body: JSON.stringify(
          isRegister
            ? form
            : { email: form.email, password: form.password }
        ),
      });
      setStoredToken(payload.accessToken);
      onAuth(payload.user, payload.accessToken);
      onNavigate("dashboard");
    } catch (error) {
      setStatus(error.message.includes("NEXT_PUBLIC_API_BASE_URL")
        ? "Backend URL is missing. Add NEXT_PUBLIC_API_BASE_URL in Vercel."
        : error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <button
          type="button"
          onClick={() => onNavigate("landing")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white"
        >
          ← Back to CA Mentor
        </button>
        <Card className="p-6 sm:p-8 border-slate-800 bg-white">
          <div className="mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white font-bold text-sm mb-4">CA</div>
            <h1 className="text-2xl font-black text-slate-900">
              {isRegister ? "Create your account" : "Sign in to CA Mentor"}
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              {isRegister ? "Use real backend auth instead of demo data." : "Continue to your live dashboard."}
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {isRegister && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Name</label>
                <input
                  value={form.name}
                  onChange={updateField("name")}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Rahul Sharma"
                  required
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={updateField("email")}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={updateField("password")}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Minimum 6 characters"
                required
              />
            </div>
            {isRegister && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Level</label>
                <select
                  value={form.level}
                  onChange={updateField("level")}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>Foundation</option>
                  <option>Intermediate</option>
                  <option>Final</option>
                </select>
              </div>
            )}
            {status && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                {status}
              </div>
            )}
            <Button type="submit" variant="gradient" className="w-full" disabled={submitting}>
              {submitting ? "Connecting..." : isRegister ? "Create Account" : "Sign In"}
            </Button>
          </form>

          <div className="mt-5 text-center text-sm text-slate-500">
            {isRegister ? "Already have an account?" : "New to CA Mentor?"}{" "}
            <button
              type="button"
              onClick={() => onNavigate(isRegister ? "login" : "register")}
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              {isRegister ? "Sign in" : "Create account"}
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ==================== DASHBOARD LAYOUT ====================

function DashboardLayout({ children, currentPage, onNavigate, user, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-100 shadow-xl transition-transform duration-300",
        "lg:static lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-2 px-5 h-16 border-b border-slate-100 cursor-pointer" onClick={() => onNavigate("landing")}>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white font-bold text-sm">CA</div>
            <span className="font-bold text-slate-900">CA Mentor</span>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => { onNavigate(item.id); setSidebarOpen(false); }}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                  currentPage === item.id
                    ? "bg-blue-50 text-blue-600 border border-blue-100"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
                {currentPage === item.id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-600" />}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-100">
            <div className="bg-gradient-to-br from-blue-600 to-violet-600 rounded-2xl p-4 text-white">
              <div className="text-sm font-bold mb-1">Upgrade to Premium</div>
              <div className="text-xs text-blue-200 mb-3">Unlock unlimited AI Tutor access</div>
              <Button size="sm" className="bg-white text-blue-600 hover:bg-blue-50 w-full text-xs" onClick={() => onNavigate("landing")}>
                Upgrade Now
              </Button>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center px-4 sm:px-6 gap-4 shrink-0">
          <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
            <span className="text-xl">☰</span>
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <input className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm w-48 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Search topics..." />
            </div>
            <div className="hidden sm:block text-right">
              <div className="text-sm font-bold text-slate-900">{user?.name || "Student"}</div>
              <button type="button" onClick={onLogout} className="text-xs font-semibold text-slate-500 hover:text-red-600">
                Sign out
              </button>
            </div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold">
              {(user?.name || "S").trim().charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

// ==================== DASHBOARD PAGE ====================

function DashboardPage({ user }) {
  const [dashboard, setDashboard] = useState(null);
  const [apiState, setApiState] = useState("Connecting to backend...");

  useEffect(() => {
    let alive = true;
    apiRequest("/dashboard")
      .then((payload) => {
        if (!alive) return;
        setDashboard(payload.data || null);
        setApiState("Backend connected");
      })
      .catch((error) => {
        if (!alive) return;
        setApiState(`Backend unavailable: ${error.message}`);
      });
    return () => {
      alive = false;
    };
  }, []);

  const backendStats = dashboard?.stats;
  const backendUser = user || dashboard?.user;
  const trendData = dashboard?.progress?.length
    ? dashboard.progress.map((item) => ({ month: item.day, score: item.score }))
    : PERFORMANCE_DATA;

  const stats = [
    { label: "Study Hours Today", value: "4h 32m", change: "+12%", icon: "⏱️", color: "blue" },
    { label: "AI Questions", value: String(backendStats?.aiQuestions ?? 142), change: "+8%", icon: "✅", color: "green" },
    { label: "Average Score", value: `${backendStats?.averageScore ?? 82}%`, change: "+5%", icon: "📝", color: "violet" },
    { label: "Current Rank", value: "#1,234", change: "+156", icon: "🏆", color: "amber" },
  ];

  const colorMap = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    violet: "bg-violet-50 text-violet-600",
    amber: "bg-amber-50 text-amber-600",
  };

  const studyPlan = [
    { time: "9:00 AM", subject: "Financial Reporting", topic: "AS-15 Employee Benefits", duration: "2h", status: "done" },
    { time: "11:00 AM", subject: "SFM", topic: "Portfolio Management Theory", duration: "1.5h", status: "done" },
    { time: "2:00 PM", subject: "Taxation", topic: "Input Tax Credit under GST", duration: "2h", status: "current" },
    { time: "4:30 PM", subject: "Auditing", topic: "Vouching & Verification", duration: "1.5h", status: "upcoming" },
    { time: "7:00 PM", subject: "Mock Test", topic: "Financial Reporting - Full Test", duration: "3h", status: "upcoming" },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Good morning, {backendUser?.name || "Rahul"}! 👋</h1>
            <p className="text-slate-500">CA Final • November 2024 Attempt • 87 days remaining</p>
          </div>
          <Badge variant={dashboard ? "success" : "warning"}>{apiState}</Badge>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Card key={i} hover className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-xl", colorMap[stat.color])}>
                {stat.icon}
              </div>
              <Badge variant="success" className="text-xs">{stat.change}</Badge>
            </div>
            <div className="text-2xl font-black text-slate-900">{stat.value}</div>
            <div className="text-sm text-slate-500 mt-1">{stat.label}</div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Performance Chart */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-900">Performance Trend</h3>
              <Badge variant="success">↑ 63% this month</Badge>
            </div>
            <div className="flex items-end gap-2 h-40">
              {trendData.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full relative group">
                    <div
                      className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg transition-all duration-500 hover:from-violet-600 hover:to-violet-400 cursor-pointer"
                      style={{ height: `${(d.score / 100) * 140}px` }}
                      title={`${d.month}: ${d.score}%`}
                    />
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      {d.score}%
                    </div>
                  </div>
                  <span className="text-xs text-slate-400">{d.month}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Weak Topics */}
        <Card className="p-6">
          <h3 className="font-bold text-slate-900 mb-4">⚠️ Weak Topics</h3>
          <div className="space-y-3">
            {WEAK_TOPICS.map((topic, i) => (
              <div key={i} className="p-3 bg-slate-50 rounded-xl">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="text-sm font-medium text-slate-800">{topic.topic}</div>
                    <div className="text-xs text-slate-400">{topic.subject}</div>
                  </div>
                  <span className={topic.trend === "up" ? "text-green-500 text-xs" : "text-red-500 text-xs"}>
                    {topic.trend === "up" ? "↑" : "↓"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={cn("h-full rounded-full", topic.accuracy < 45 ? "bg-red-500" : "bg-amber-500")}
                      style={{ width: `${topic.accuracy}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-600">{topic.accuracy}%</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Study Plan */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-slate-900">📅 Today&apos;s Study Plan</h3>
          <Badge variant="default">5 sessions</Badge>
        </div>
        <div className="space-y-3">
          {studyPlan.map((session, i) => (
            <div key={i} className={cn(
              "flex items-center gap-4 p-4 rounded-xl border transition-all",
              session.status === "done" && "bg-green-50 border-green-100 opacity-70",
              session.status === "current" && "bg-blue-50 border-blue-200 shadow-sm",
              session.status === "upcoming" && "bg-white border-slate-100"
            )}>
              <div className="text-xs text-slate-400 w-16 shrink-0">{session.time}</div>
              <div className={cn(
                "w-2 h-2 rounded-full shrink-0",
                session.status === "done" ? "bg-green-500" : session.status === "current" ? "bg-blue-500 animate-pulse" : "bg-slate-300"
              )} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-slate-800 truncate">{session.topic}</div>
                <div className="text-xs text-slate-400">{session.subject} • {session.duration}</div>
              </div>
              {session.status === "current" && <Badge variant="default">In Progress</Badge>}
              {session.status === "done" && <Badge variant="success">Done ✓</Badge>}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ==================== AI TUTOR PAGE ====================

function AITutorPage({ token }) {
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [apiState, setApiState] = useState("Ready");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const handleSend = async () => {
    const question = input.trim();
    if (!question) return;
    const userMsg = { id: Date.now(), role: "user", text: question, time: nowTime() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setTyping(true);
    setApiState("Asking backend...");

    try {
      const payload = await apiRequest("/tutor/chat", {
        method: "POST",
        body: JSON.stringify({ message: question }),
        token,
      });
      setTyping(false);
      const botMsg = {
        id: Date.now() + 1,
        role: "assistant",
        text: payload.reply || payload.message || "I received your question, but the backend did not return a reply.",
        time: nowTime(),
      };
      setMessages(prev => [...prev, botMsg]);
      setApiState("Backend connected");
    } catch (error) {
      setTyping(false);
      setApiState(`Backend unavailable: ${error.message}`);
      const botMsg = {
        id: Date.now() + 1,
        role: "assistant",
        text: "I could not reach the live tutor backend, so I am showing the demo response for now.\n\nGreat question. Start by identifying the relevant standard or section, list the conditions, then apply it to a small example. This pattern works well for CA exam answers.",
        time: nowTime(),
      };
      setMessages(prev => [...prev, botMsg]);
    }
  };

  const suggestions = [
    "Explain AS-9 Revenue Recognition",
    "What is ESOP accounting?",
    "Explain Section 115BAA",
    "What are CARO 2020 requirements?",
  ];

  return (
    <div className={cn("flex flex-col h-full", darkMode ? "bg-slate-900" : "bg-slate-50")}>
      {/* Header */}
      <div className={cn("flex items-center justify-between px-6 py-4 border-b", darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white text-xl">🤖</div>
          <div>
            <div className={cn("font-bold", darkMode ? "text-white" : "text-slate-900")}>CA Mentor AI Tutor</div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className={cn("text-xs", darkMode ? "text-slate-400" : "text-slate-500")}>Online • {apiState}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={cn("px-3 py-1.5 rounded-lg text-sm font-medium transition-colors", darkMode ? "bg-slate-700 text-white" : "bg-slate-100 text-slate-600")}
          >
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={cn("flex gap-3", msg.role === "user" ? "flex-row-reverse" : "flex-row")}>
            <div className={cn(
              "w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-sm font-bold",
              msg.role === "assistant" ? "bg-gradient-to-br from-blue-600 to-violet-600 text-white" : "bg-slate-300 text-slate-700"
            )}>
              {msg.role === "assistant" ? "🤖" : "R"}
            </div>
            <div className={cn("max-w-[80%] sm:max-w-[70%]", msg.role === "user" ? "items-end" : "items-start", "flex flex-col gap-1")}>
              <div className={cn(
                "px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line",
                msg.role === "assistant"
                  ? darkMode ? "bg-slate-800 text-slate-100 border border-slate-700" : "bg-white text-slate-800 border border-slate-100 shadow-sm"
                  : "bg-gradient-to-br from-blue-600 to-violet-600 text-white",
                msg.role === "assistant" ? "rounded-tl-sm" : "rounded-tr-sm"
              )}>
                {msg.text}
              </div>
              <span className={cn("text-xs px-1", darkMode ? "text-slate-500" : "text-slate-400")}>{msg.time}</span>
            </div>
          </div>
        ))}

        {typing && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-sm shrink-0">🤖</div>
            <div className={cn("px-4 py-3 rounded-2xl rounded-tl-sm border", darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100 shadow-sm")}>
              <div className="flex gap-1 items-center h-5">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-blue-500 animate-bounce"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions */}
      <div className={cn("px-4 sm:px-6 pb-3 flex gap-2 overflow-x-auto scrollbar-hide")}>
        {suggestions.map((s, i) => (
          <button
            key={i}
            onClick={() => setInput(s)}
            className={cn(
              "shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap",
              darkMode
                ? "bg-slate-800 border-slate-700 text-slate-300 hover:border-blue-500"
                : "bg-white border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-600"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className={cn("px-4 sm:px-6 pb-6 pt-2 border-t", darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
        <div className={cn("flex gap-3 items-end p-3 rounded-2xl border transition-all", darkMode ? "bg-slate-900 border-slate-700 focus-within:border-blue-500" : "bg-slate-50 border-slate-200 focus-within:border-blue-400 focus-within:shadow-md")}>
          <textarea
            className={cn("flex-1 bg-transparent text-sm resize-none outline-none min-h-[44px] max-h-32", darkMode ? "text-white placeholder-slate-500" : "text-slate-800 placeholder-slate-400")}
            placeholder="Ask me anything about CA syllabus..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            rows={1}
          />
          <Button variant="gradient" size="sm" onClick={handleSend} disabled={!input.trim() || typing} className="shrink-0">
            Send ↑
          </Button>
        </div>
        <p className={cn("text-center text-xs mt-2", darkMode ? "text-slate-600" : "text-slate-400")}>
          Press Enter to send • Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}

// ==================== MOCK TEST PAGE ====================

function MockTestPage({ token }) {
  const [questions, setQuestions] = useState(MOCK_QUESTIONS);
  const [apiState, setApiState] = useState("Loading backend questions...");
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45 * 60);
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    let alive = true;
    apiRequest("/tests/questions/random?n=5&level=Final", { token })
      .then((payload) => {
        if (!alive || !payload.questions?.length) return;
        setQuestions(payload.questions.map((q) => ({
          ...q,
          subject: q.subject || q.level || "CA",
          correct: q.correctAnswer ?? q.correct,
        })));
        setApiState("Backend questions loaded");
      })
      .catch((error) => {
        if (!alive) return;
        setApiState(`Backend unavailable: ${error.message}`);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => setTimeLeft(t => t > 0 ? t - 1 : 0), 1000);
    return () => clearInterval(timer);
  }, [submitted]);

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const progress = ((currentQ + 1) / questions.length) * 100;
  const question = questions[currentQ];
  const isAnswered = selected[currentQ] !== undefined;
  const isCorrect = selected[currentQ] === question.correct;

  const handleSubmit = () => setSubmitted(true);

  const score = submitted ? Object.entries(selected).filter(([qi, ans]) => questions[parseInt(qi)]?.correct === ans).length : 0;

  if (submitted) {
    return (
      <div className="p-4 sm:p-8 max-w-2xl mx-auto">
        <Card className="p-8 text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Test Completed!</h2>
          <div className="text-5xl font-black text-blue-600 my-6">{Math.round((score / questions.length) * 100)}%</div>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-green-50 rounded-xl p-4">
              <div className="text-2xl font-black text-green-600">{score}</div>
              <div className="text-sm text-green-700">Correct</div>
            </div>
            <div className="bg-red-50 rounded-xl p-4">
              <div className="text-2xl font-black text-red-600">{questions.length - score}</div>
              <div className="text-sm text-red-700">Incorrect</div>
            </div>
            <div className="bg-blue-50 rounded-xl p-4">
              <div className="text-2xl font-black text-blue-600">{formatTime(45 * 60 - timeLeft)}</div>
              <div className="text-sm text-blue-700">Time Used</div>
            </div>
          </div>
          <Button variant="gradient" onClick={() => { setSubmitted(false); setSelected({}); setCurrentQ(0); setTimeLeft(45 * 60); setShowExplanation(false); }}>
            Retake Test
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-black text-slate-900">Mock Test</h1>
          <p className="text-sm text-slate-500">CA Final • Backend Question Bank • {questions.length} Questions</p>
          <Badge variant={apiState.startsWith("Backend") ? "success" : "warning"} className="mt-2">{apiState}</Badge>
        </div>
        <div className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-bold text-lg",
          timeLeft < 300 ? "bg-red-100 text-red-600 animate-pulse" : "bg-slate-100 text-slate-700"
        )}>
          ⏱ {formatTime(timeLeft)}
        </div>
      </div>

      {/* Progress */}
      <div>
        <div className="flex justify-between text-xs text-slate-500 mb-1.5">
          <span>Question {currentQ + 1} of {questions.length}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Question Navigator */}
      <div className="flex gap-2">
        {questions.map((_, i) => (
          <button
            key={i}
            onClick={() => { setCurrentQ(i); setShowExplanation(false); }}
            className={cn(
              "w-9 h-9 rounded-xl text-sm font-bold transition-all",
              i === currentQ ? "bg-blue-600 text-white shadow-md" :
              selected[i] !== undefined ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"
            )}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* Question Card */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Badge variant="purple">{question.subject}</Badge>
          <Badge variant="default">MCQ</Badge>
        </div>

        <p className="text-slate-800 font-semibold text-base leading-relaxed mb-6">{question.question}</p>

        <div className="space-y-3">
          {question.options.map((option, i) => {
            const isSelected = selected[currentQ] === i;
            const showResult = showExplanation;

            return (
              <button
                key={i}
                onClick={() => { if (!showExplanation) setSelected(prev => ({ ...prev, [currentQ]: i })); }}
                className={cn(
                  "w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left text-sm transition-all duration-200",
                  !showResult && !isSelected && "border-slate-100 hover:border-blue-300 hover:bg-blue-50",
                  !showResult && isSelected && "border-blue-500 bg-blue-50",
                  showResult && i === question.correct && "border-green-500 bg-green-50",
                  showResult && isSelected && i !== question.correct && "border-red-500 bg-red-50",
                  showResult && !isSelected && i !== question.correct && "border-slate-100 opacity-50",
                )}
              >
                <div className={cn(
                  "w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 font-bold text-xs",
                  !showResult && !isSelected && "border-slate-300 text-slate-500",
                  !showResult && isSelected && "border-blue-500 bg-blue-500 text-white",
                  showResult && i === question.correct && "border-green-500 bg-green-500 text-white",
                  showResult && isSelected && i !== question.correct && "border-red-500 bg-red-500 text-white",
                )}>
                  {showResult ? (i === question.correct ? "✓" : (isSelected ? "✕" : String.fromCharCode(65 + i))) : String.fromCharCode(65 + i)}
                </div>
                <span className={cn(
                  "font-medium",
                  showResult && i === question.correct ? "text-green-700" :
                  showResult && isSelected && i !== question.correct ? "text-red-700" : "text-slate-700"
                )}>{option}</span>
              </button>
            );
          })}
        </div>

        {showExplanation && (
          <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="font-bold text-amber-800 text-sm mb-1">💡 Explanation</div>
            <p className="text-amber-700 text-sm">{question.explanation}</p>
          </div>
        )}
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-between gap-3">
        <Button variant="secondary" onClick={() => { if (currentQ > 0) { setCurrentQ(c => c - 1); setShowExplanation(false); } }} disabled={currentQ === 0}>
          ← Previous
        </Button>
        <div className="flex gap-2">
          {isAnswered && (
            <Button variant="outline" onClick={() => setShowExplanation(!showExplanation)} size="sm">
              {showExplanation ? "Hide" : "Explain"}
            </Button>
          )}
          {currentQ < questions.length - 1 ? (
            <Button variant="primary" onClick={() => { setCurrentQ(c => c + 1); setShowExplanation(false); }}>
              Next →
            </Button>
          ) : (
            <Button variant="gradient" onClick={handleSubmit}>
              Submit Test 🎯
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== ANALYTICS PAGE ====================

function AnalyticsPage() {
  const maxScore = Math.max(...PERFORMANCE_DATA.map(d => d.score));

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Performance Analytics</h1>
        <p className="text-slate-500">Detailed insights into your CA preparation journey</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Avg Score", value: "72%", sub: "Last 30 days", icon: "📊", trend: "+12%" },
          { label: "Tests Taken", value: "34", sub: "This month", icon: "📝", trend: "+8" },
          { label: "Best Score", value: "89%", sub: "SFM Full Test", icon: "🏆", trend: "" },
          { label: "Study Streak", value: "14 days", sub: "Keep it up!", icon: "🔥", trend: "" },
        ].map((s, i) => (
          <Card key={i} className="p-5">
            <div className="text-2xl mb-2">{s.icon}</div>
            <div className="text-2xl font-black text-slate-900">{s.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{s.sub}</div>
            {s.trend && <Badge variant="success" className="mt-2">{s.trend}</Badge>}
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Performance Trend */}
        <Card className="p-6">
          <h3 className="font-bold text-slate-900 mb-6">📈 Performance Trend (7 Months)</h3>
          <div className="relative">
            {/* Y-axis labels */}
            <div className="absolute left-0 top-0 bottom-8 flex flex-col justify-between text-xs text-slate-400">
              {[100, 75, 50, 25, 0].map(v => <span key={v}>{v}%</span>)}
            </div>
            {/* Chart */}
            <div className="ml-8">
              {/* Grid lines */}
              <div className="relative h-48 border-b border-l border-slate-200">
                {[0, 25, 50, 75, 100].map(v => (
                  <div key={v} className="absolute left-0 right-0 border-t border-slate-100" style={{ bottom: `${v}%` }} />
                ))}
                {/* Line chart */}
                <svg className="absolute inset-0 w-full h-full overflow-visible">
                  <defs>
                    <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <polyline
                    fill="none"
                    stroke="url(#grad)"
                    strokeWidth="2"
                    points={PERFORMANCE_DATA.map((d, i) => {
                      const x = (i / (PERFORMANCE_DATA.length - 1)) * 100;
                      const y = 100 - d.score;
                      return `${x}%,${y}%`;
                    }).join(" ")}
                  />
                  <polyline
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    points={PERFORMANCE_DATA.map((d, i) => {
                      const x = (i / (PERFORMANCE_DATA.length - 1)) * 100;
                      const y = 100 - d.score;
                      return `${x}%,${y}%`;
                    }).join(" ")}
                  />
                  {PERFORMANCE_DATA.map((d, i) => {
                    const x = (i / (PERFORMANCE_DATA.length - 1)) * 100;
                    const y = 100 - d.score;
                    return (
                      <g key={i}>
                        <circle cx={`${x}%`} cy={`${y}%`} r="4" fill="white" stroke="#3B82F6" strokeWidth="2" />
                        <circle cx={`${x}%`} cy={`${y}%`} r="4" fill="#3B82F6" opacity="0" className="hover:opacity-100" />
                      </g>
                    );
                  })}
                </svg>
              </div>
              {/* X-axis labels */}
              <div className="flex justify-between mt-2">
                {PERFORMANCE_DATA.map(d => <span key={d.month} className="text-xs text-slate-400">{d.month}</span>)}
              </div>
            </div>
          </div>
        </Card>

        {/* Subject Accuracy */}
        <Card className="p-6">
          <h3 className="font-bold text-slate-900 mb-6">📊 Subject-wise Accuracy</h3>
          <div className="space-y-4">
            {SUBJECT_DATA.map((s, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-slate-700">{s.subject}</span>
                  <span className="font-bold" style={{ color: s.color }}>{s.accuracy}%</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${s.accuracy}%`, backgroundColor: s.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Heatmap */}
      <Card className="p-6">
        <h3 className="font-bold text-slate-900 mb-2">🗓️ Chapter Performance Heatmap</h3>
        <p className="text-sm text-slate-500 mb-6">Activity intensity over the past 7 weeks</p>
        <div className="overflow-x-auto">
          <div className="inline-flex flex-col gap-2 min-w-max">
            <div className="flex gap-2 ml-16">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => (
                <div key={d} className="w-8 text-center text-xs text-slate-400">{d}</div>
              ))}
            </div>
            {Array.from({ length: 7 }, (_, week) => (
              <div key={week} className="flex items-center gap-2">
                <div className="w-14 text-right text-xs text-slate-400">Week {week + 1}</div>
                <div className="flex gap-2">
                  {Array.from({ length: 7 }, (_, day) => {
                    const intensity = HEATMAP_DATA[week * 7 + day]?.value || 0;
                    const colors = ["bg-slate-100", "bg-blue-100", "bg-blue-300", "bg-blue-500", "bg-blue-700"];
                    return (
                      <div
                        key={day}
                        className={cn("w-8 h-8 rounded-lg cursor-pointer transition-transform hover:scale-110", colors[intensity])}
                        title={`${intensity * 25}% accuracy`}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 mt-4">
          <span className="text-xs text-slate-400">Less</span>
          {["bg-slate-100", "bg-blue-100", "bg-blue-300", "bg-blue-500", "bg-blue-700"].map((c, i) => (
            <div key={i} className={cn("w-4 h-4 rounded", c)} />
          ))}
          <span className="text-xs text-slate-400">More</span>
        </div>
      </Card>

      {/* Weak Areas Table */}
      <Card className="p-6">
        <h3 className="font-bold text-slate-900 mb-4">🎯 Topics Needing Attention</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-400 border-b border-slate-100">
                <th className="pb-3 font-semibold">Topic</th>
                <th className="pb-3 font-semibold">Subject</th>
                <th className="pb-3 font-semibold">Accuracy</th>
                <th className="pb-3 font-semibold">Trend</th>
                <th className="pb-3 font-semibold">Attempts</th>
                <th className="pb-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {WEAK_TOPICS.map((topic, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 font-medium text-slate-800">{topic.topic}</td>
                  <td className="py-3 text-slate-500">{topic.subject}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className={cn("h-full rounded-full", topic.accuracy < 45 ? "bg-red-500" : "bg-amber-500")} style={{ width: `${topic.accuracy}%` }} />
                      </div>
                      <span className="font-semibold text-slate-700">{topic.accuracy}%</span>
                    </div>
                  </td>
                  <td className="py-3">
                    <span className={topic.trend === "up" ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                      {topic.trend === "up" ? "↑ Improving" : "↓ Declining"}
                    </span>
                  </td>
                  <td className="py-3 text-slate-500">{12 + i * 3} attempts</td>
                  <td className="py-3">
                    <button className="text-blue-600 hover:text-blue-700 font-medium text-xs hover:underline">Practice →</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ==================== PLACEHOLDER PAGES ====================

function MaterialsPage({ token }) {
  const [materials, setMaterials] = useState(FALLBACK_MATERIALS);
  const [level, setLevel] = useState("Final");
  const [apiState, setApiState] = useState("Loading backend materials...");

  useEffect(() => {
    let alive = true;
    apiRequest(`/materials?level=${encodeURIComponent(level)}`, { token })
      .then((payload) => {
        if (!alive) return;
        setMaterials(payload.materials?.length ? payload.materials.slice(0, 12) : FALLBACK_MATERIALS);
        setApiState("Backend materials loaded");
      })
      .catch((error) => {
        if (!alive) return;
        setMaterials(FALLBACK_MATERIALS);
        setApiState(`Backend unavailable: ${error.message}`);
      });
    return () => {
      alive = false;
    };
  }, [level]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Study Material</h1>
          <p className="text-slate-500">Official ICAI material from the backend materials service.</p>
          <Badge variant={apiState.startsWith("Backend") ? "success" : "warning"} className="mt-2">{apiState}</Badge>
        </div>
        <div className="flex rounded-xl border border-slate-200 bg-white p-1">
          {["Foundation", "Intermediate", "Final"].map((item) => (
            <button
              key={item}
              onClick={() => setLevel(item)}
              className={cn(
                "px-3 py-2 text-sm font-semibold rounded-lg transition-colors",
                level === item ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100"
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {materials.map((item) => (
          <Card key={item.id || item.sourceUrl || item.title} hover className="p-5">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-black"
                style={{ backgroundColor: item.subject?.color || "#6366f1" }}
              >
                {(item.subject?.name || item.level || "CA").slice(0, 1)}
              </div>
              <Badge variant="default">{item.level || level}</Badge>
            </div>
            <h3 className="font-bold text-slate-900 line-clamp-2">{item.title}</h3>
            <p className="text-sm text-slate-500 mt-2 line-clamp-3">{item.description || "Study resource from the backend."}</p>
            <div className="flex items-center justify-between mt-5 text-xs text-slate-400">
              <span>{item.subject?.name || "All Subjects"}</span>
              <span>{item.type || "Notes"}</span>
            </div>
            {item.viewUrl && (
              <a
                href={item.viewUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                Open Material
              </a>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

function PlaceholderPage({ title, icon, description }) {
  return (
    <div className="p-8 flex items-center justify-center min-h-full">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6">{icon}</div>
        <h2 className="text-2xl font-black text-slate-900 mb-3">{title}</h2>
        <p className="text-slate-500 mb-6">{description}</p>
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}

// ==================== MAIN APP ====================

export default function CAMentor() {
  const [currentPage, setCurrentPage] = useState("landing");
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const storedToken = getStoredToken();
    if (!storedToken) {
      setAuthChecked(true);
      return;
    }

    setToken(storedToken);
    apiRequest("/auth/me", { token: storedToken })
      .then((payload) => {
        setUser(payload.user || null);
      })
      .catch(() => {
        clearStoredToken();
        setToken("");
        setUser(null);
      })
      .finally(() => setAuthChecked(true));
  }, []);

  const handleAuth = (nextUser, nextToken) => {
    setUser(nextUser || null);
    setToken(nextToken || "");
  };

  const handleLogout = () => {
    clearStoredToken();
    setToken("");
    setUser(null);
    setCurrentPage("landing");
  };

  const protectedPages = ["dashboard", "materials", "tests", "tutor", "analytics", "planner", "profile"];
  const isDashboardPage = protectedPages.includes(currentPage);

  const renderPage = () => {
    if (currentPage === "landing") return <LandingPage onNavigate={setCurrentPage} />;
    if (currentPage === "login" || currentPage === "register") {
      return <AuthPage mode={currentPage} onNavigate={setCurrentPage} onAuth={handleAuth} />;
    }

    if (!authChecked) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm font-semibold text-slate-500">
          Checking session...
        </div>
      );
    }

    if (isDashboardPage && !token) {
      return <AuthPage mode="login" onNavigate={setCurrentPage} onAuth={handleAuth} />;
    }

    const dashboardContent = {
      dashboard: <DashboardPage user={user} />,
      materials: <MaterialsPage token={token} />,
      tests: <MockTestPage token={token} />,
      tutor: <AITutorPage token={token} />,
      analytics: <AnalyticsPage />,
      planner: <PlaceholderPage icon="📅" title="AI Study Planner" description="Your personalized study schedule powered by AI. Optimized for your exam date and weak areas." />,
      profile: <PlaceholderPage icon="👤" title="Profile Settings" description="Manage your account, preferences, exam dates, and notification settings." />,
    };

    return (
      <DashboardLayout currentPage={currentPage} onNavigate={setCurrentPage} user={user} onLogout={handleLogout}>
        {dashboardContent[currentPage] || <DashboardPage />}
      </DashboardLayout>
    );
  };

  return (
    <div className="font-sans antialiased">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        .animate-bounce { animation: bounce 1s infinite; }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .animate-pulse { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
      `}</style>
      {renderPage()}
    </div>
  );
}
