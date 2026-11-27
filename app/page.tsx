"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Storefront } from '@/components/Storefront';
import { EduPredAI } from '@/components/EduPredAI';
import { safeLocalStorage } from '@/lib/safeStorage';
// Removed ScholarshipPredictor3D import

// Math/science formulas for the floating background animation
const floatingFormulas = [
  "F = ma", "∇ × B = μ₀J", "pv = nRT", "sin²θ + cos²θ = 1",
  "∫ x dx = x²/2 + C", "H₂ + O₂ → H₂O", "λ = h/p", "V = IR", "i² = -1",
  "F = G(m₁m₂)/r²", "pH = -log[H⁺]"
];

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated' && session?.user) {
      const role = (session.user as any).role || 'STUDENT';
      router.push(`/dashboard/${role.toLowerCase()}`);
    }
  }, [status, session, router]);

  // Target Exam state for College Matcher
  const [targetExam, setTargetExam] = useState<'JEE' | 'NEET'>('JEE');
  const [studyHours, setStudyHours] = useState<number>(6);
  const [mockScore, setMockScore] = useState<number>(75);
  const [predictorResult, setPredictorResult] = useState<{ rank: string; college: string; quote: string } | null>(null);

  // Daily Math Challenge states
  const [currentDay, setCurrentDay] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);





  // Bug Report states
  const [showReportBugModal, setShowReportBugModal] = useState<boolean>(false);
  const [reportTitle, setReportTitle] = useState<string>("");
  const [reportMessage, setReportMessage] = useState<string>("");
  const [reportLoading, setReportLoading] = useState<boolean>(false);
  const [reportSuccess, setReportSuccess] = useState<boolean>(false);
  const [reportEmail, setReportEmail] = useState<string>("");
  const [reportScreenshot, setReportScreenshot] = useState<string | null>(null);



  // Mobile Navigation Drawer state
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // ST Guru Ji AI Doubt Solver states
  const MAX_FREE_DOUBTS = 3;
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [doubtText, setDoubtText] = useState<string>("");
  const [doubtResponse, setDoubtResponse] = useState<string>("");
  const [doubtSubject, setDoubtSubject] = useState<string>("");
  const [typingDoubt, setTypingDoubt] = useState<boolean>(false);
  const [aiQuestionsAsked, setAiQuestionsAsked] = useState<number>(0);
  const [aiLimitReached, setAiLimitReached] = useState<boolean>(false);
  const [isSpeakingDoubt, setIsSpeakingDoubt] = useState<boolean>(false);
  const [isListeningVoice, setIsListeningVoice] = useState<boolean>(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [doubtError, setDoubtError] = useState<string>("");
  const [showSubscriptionModal, setShowSubscriptionModal] = useState<boolean>(false);

  useEffect(() => {
    const storedCount = safeLocalStorage.getItem('st_guru_ji_free_doubts') || safeLocalStorage.getItem('st_guru_ji_asked') || '0';
    const asked = parseInt(storedCount, 10);
    const count = isNaN(asked) ? 0 : asked;
    setAiQuestionsAsked(count);
    if (count >= MAX_FREE_DOUBTS) {
      setAiLimitReached(true);
    }
  }, []);

  // Math problems rotating daily (Index 0-6 corresponding to new Date().getDay())
  const mathQuestions = [
    {
      q: "Find the limit: lim (x->0) [sin(5x) / x].",
      options: [
        { id: "A", text: "1", correct: false },
        { id: "B", text: "5", correct: true },
        { id: "C", text: "1/5", correct: false },
        { id: "D", text: "0", correct: false }
      ],
      explanation: "Using the standard limit formula: lim (u->0) [sin(u) / u] = 1. Multiply and divide by 5: lim (x->0) [5 * sin(5x) / 5x] = 5 * 1 = 5."
    },
    {
      q: "If log₂ (x - 3) = 4, what is the value of x?",
      options: [
        { id: "A", text: "19", correct: true },
        { id: "B", text: "11", correct: false },
        { id: "C", text: "7", correct: false },
        { id: "D", text: "16", correct: false }
      ],
      explanation: "Convert the logarithmic equation to exponential form: x - 3 = 2⁴. Since 2⁴ = 16, we get x - 3 = 16, which simplifies to x = 19."
    },
    {
      q: "What is the derivative of x * ln(x) with respect to x?",
      options: [
        { id: "A", text: "ln(x) + 1", correct: true },
        { id: "B", text: "ln(x)", correct: false },
        { id: "C", text: "1/x", correct: false },
        { id: "D", text: "1", correct: false }
      ],
      explanation: "Use the product rule: d/dx [f(x)g(x)] = f'(x)g(x) + f(x)g'(x). Here, d/dx [x * ln(x)] = (1)*ln(x) + x*(1/x) = ln(x) + 1."
    },
    {
      q: "Find the area bounded by the curve y = x² and the x-axis from x = 0 to x = 3.",
      options: [
        { id: "A", text: "3", correct: false },
        { id: "B", text: "9", correct: true },
        { id: "C", text: "27", correct: false },
        { id: "D", text: "6", correct: false }
      ],
      explanation: "Evaluate the definite integral of x² from 0 to 3: ∫[0 to 3] x² dx = [x³/3] evaluated from 0 to 3 = 3³/3 - 0 = 9."
    },
    {
      q: "What is the sum of the infinite geometric series: 12 + 6 + 3 + 1.5 + ... ?",
      options: [
        { id: "A", text: "18", correct: false },
        { id: "B", text: "24", correct: true },
        { id: "C", text: "16", correct: false },
        { id: "D", text: "30", correct: false }
      ],
      explanation: "Use the infinite sum formula: S = a / (1 - r), where first term a = 12, and common ratio r = 0.5. S = 12 / (1 - 0.5) = 12 / 0.5 = 24."
    },
    {
      q: "If sin(θ) + cos(θ) = √2, what is the value of sin(2θ)?",
      options: [
        { id: "A", text: "1", correct: true },
        { id: "B", text: "1/2", correct: false },
        { id: "C", text: "0", correct: false },
        { id: "D", text: "√2", correct: false }
      ],
      explanation: "Square both sides: (sin(θ) + cos(θ))² = (√2)². This gives sin²(θ) + cos²(θ) + 2sin(θ)cos(θ) = 2. Since sin²(θ) + cos²(θ) = 1, we get 1 + sin(2θ) = 2, so sin(2θ) = 1."
    },
    {
      q: "What is the value of the determinant of the matrix [[3, 5], [2, 4]]?",
      options: [
        { id: "A", text: "2", correct: true },
        { id: "B", text: "22", correct: false },
        { id: "C", text: "7", correct: false },
        { id: "D", text: "-2", correct: false }
      ],
      explanation: "The determinant of a 2x2 matrix [[a, b], [c, d]] is ad - bc. Thus, det = (3 * 4) - (5 * 2) = 12 - 10 = 2."
    }
  ];

  useEffect(() => {
    setCurrentDay(new Date().getDay());
  }, []);

  const quizQuestion = mathQuestions[currentDay];

  // College matching logic
  const calculateDreamCollege = () => {
    let rank = "";
    let college = "";
    let quote = "";

    if (targetExam === 'JEE') {
      if (studyHours >= 10 && mockScore >= 90) {
        rank = "AIR 100 - 500";
        college = "IIT Bombay / IIT Delhi (Computer Science)";
        quote = "Outstanding! You are operating at the level of top-tier IITians. Sudhir Tutorials' advanced rank files will help you cement this target!";
      } else if (studyHours >= 8 && mockScore >= 75) {
        rank = "AIR 800 - 2500";
        college = "IIT Roorkee / IIT Kharagpur (Electrical / Mechanical)";
        quote = "Excellent core strength. Directing focused mock test analysis will safely elevate you into the core IIT branches.";
      } else if (studyHours >= 6 && mockScore >= 60) {
        rank = "AIR 3000 - 8000";
        college = "NIT Trichy / DTU Delhi (Computer Science / IT)";
        quote = "Highly promising! With Sudhir Tutorials' structured practice matrices, you can easily turn this into a premium IIT selection.";
      } else {
        rank = "AIR 10000 - 25000";
        college = "Newer NITs / Top State Engineering Colleges";
        quote = "You have the talent, now let's build the discipline. Structured coaching and daily review will amplify your study hours by 3x.";
      }
    } else {
      // NEET
      if (studyHours >= 10 && mockScore >= 90) {
        rank = "AIR 50 - 300";
        college = "AIIMS New Delhi / Maulana Azad Medical College (MAMC)";
        quote = "Sensational biology speed and chemistry recall! MAMC/AIIMS is within your grasp. Maintain this peak conceptual state.";
      } else if (studyHours >= 8 && mockScore >= 75) {
        rank = "AIR 500 - 1500";
        college = "VMMC New Delhi / Lady Hardinge Medical College";
        quote = "Excellent baseline. Focus on resolving minor physics errors. Your government medical seat is well within range.";
      } else if (studyHours >= 6 && mockScore >= 60) {
        rank = "AIR 2000 - 6000";
        college = "Top State Government Medical Colleges";
        quote = "Very strong. Our intense test series will help you transition from the state-level lists into the national elite ranks.";
      } else {
        rank = "AIR 8000 - 20000";
        college = "State Colleges / Reputed Semi-Govt Universities";
        quote = "Consistency beats intensity. Leveraging our concept maps and mock test feedback will safely double your output.";
      }
    }

    setPredictorResult({ rank, college, quote });
  };

  useEffect(() => {
    calculateDreamCollege();
  }, [targetExam, studyHours, mockScore]);

  const resetQuiz = () => {
    setQuizAnswer(null);
    setQuizSubmitted(false);
  };





  // ST Guru Ji AI Doubt Solver Handler
  const handleSolveDoubt = async (e?: React.FormEvent, customQuery?: string) => {
    if (e) e.preventDefault();
    const query = (customQuery || doubtText).trim();
    if (!query) return;

    if (aiQuestionsAsked >= MAX_FREE_DOUBTS) {
      setAiLimitReached(true);
      setShowSubscriptionModal(true);
      return;
    }

    setTypingDoubt(true);
    setDoubtError("");
    setDoubtResponse("");

    try {
      const res = await fetch('/api/public/guru-ji', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: query,
          image: photoPreview || undefined
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to get answer from ST Guru Ji');
      }

      const newCount = aiQuestionsAsked + 1;
      setAiQuestionsAsked(newCount);
      safeLocalStorage.setItem('st_guru_ji_free_doubts', newCount.toString());
      safeLocalStorage.setItem('st_guru_ji_asked', newCount.toString());

      if (newCount >= MAX_FREE_DOUBTS) {
        setAiLimitReached(true);
        setTimeout(() => {
          setShowSubscriptionModal(true);
        }, 1200);
      }

      setDoubtSubject(data.subject || "");
      
      const fullText = data.answer || "";
      let i = 0;
      const step = Math.max(1, Math.floor(fullText.length / 50));
      const interval = setInterval(() => {
        i += step;
        if (i >= fullText.length) {
          setDoubtResponse(fullText);
          clearInterval(interval);
          setTypingDoubt(false);
        } else {
          setDoubtResponse(fullText.slice(0, i));
        }
      }, 15);

    } catch (err: any) {
      console.error("Doubt solve error:", err);
      setDoubtError(err.message || "Failed to solve doubt. Please try again.");
      setTypingDoubt(false);
    }
  };

  // Toggle voice reading with Web Speech API
  const toggleSpeech = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    if (isSpeakingDoubt) {
      window.speechSynthesis.cancel();
      setIsSpeakingDoubt(false);
      return;
    }
    if (!doubtResponse) return;

    const cleanSpeech = doubtResponse.replace(/[*_#•`-]/g, ' ').replace(/\s+/g, ' ');
    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    utterance.rate = 0.95;
    utterance.pitch = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const hindiVoice = voices.find(v => v.lang.includes('hi') || v.lang.includes('IN'));
    if (hindiVoice) utterance.voice = hindiVoice;

    utterance.onend = () => setIsSpeakingDoubt(false);
    utterance.onerror = () => setIsSpeakingDoubt(false);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsSpeakingDoubt(true);
  };

  // Voice speech-to-text input
  const startVoiceInput = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser. Please type your doubt.");
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'hi-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setIsListeningVoice(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0]?.[0]?.transcript;
        if (transcript) {
          setDoubtText(transcript);
        }
        setIsListeningVoice(false);
      };
      recognition.onerror = () => setIsListeningVoice(false);
      recognition.onend = () => setIsListeningVoice(false);
      recognition.start();
    } catch (e) {
      setIsListeningVoice(false);
    }
  };

  // Photo upload handling
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      alert("Image is too large. Please select a photo under 4MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <main className="landing-page-root" style={{ overflowX: 'hidden', position: 'relative', minHeight: '100vh', backgroundColor: 'var(--background)' }}>
      
      {/* Decorative Grid and Ambient Lights */}
      <div className="grid-overlay"></div>
      <div className="glow-orb red-glow"></div>
      <div className="glow-orb blue-glow"></div>

      {/* Floating formulas background animations */}
      <div className="formula-bg">
        {floatingFormulas.map((formula, idx) => (
          <span key={idx} className={`floating-formula f-${idx}`} style={{
            left: `${(idx * 17) % 95}%`,
            top: `${(idx * 23) % 90}%`,
            animationDelay: `${idx * 1.5}s`,
            animationDuration: `${15 + (idx % 3) * 5}s`
          }}>
            {formula}
          </span>
        ))}
      </div>

      {/* Fixed Bottom-Right Viewport Theme Toggle (aligned vertically with bug button) */}
      <div style={{ position: 'fixed', bottom: '4.125rem', right: '1.125rem', zIndex: 1000 }}>
        <ThemeToggle />
      </div>

      {/* Full-Width Sleek Fixed Top Navbar (Reference Design, No Floating Pill) */}
      <header className="st-topbar">
        <div className="st-topbar-inner">
          <Link href="/" className="navbar-logo" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.55rem', whiteSpace: 'nowrap', flexShrink: 0 }}>
            <Image src="/logo.png" alt="Sudhir Tutorials Logo" className="logo-img" width={32} height={32} style={{ width: '32px', height: '32px', objectFit: 'contain', flexShrink: 0 }} priority />
            <span className="logo-text" style={{ whiteSpace: 'nowrap', fontSize: 'clamp(1.16rem, 2.8vw, 1.38rem)', fontWeight: 900, letterSpacing: '0.3px' }}>
              <span className="text-red">SUDHIR</span> <span className="text-blue">TUTORIALS</span>
            </span>
          </Link>

          {/* Desktop Navigation Links (Suggested Navbar List) */}
          <nav className="st-topbar-nav" aria-label="Primary Navigation">
            <Link href="/" className="st-topbar-link">Home</Link>
            <Link href="#programs" className="st-topbar-link">Courses</Link>
            <Link href="/ncert-solutions" className="st-topbar-link">NCERT Solutions</Link>
            <Link href="#guru-ji" className="st-topbar-link">GuruJi AI</Link>
            <Link href="#edupred-ai" className="st-topbar-link">EduPred AI</Link>
            <Link href="#storefront" className="st-topbar-link">ST Store</Link>
            <Link href="#about" className="st-topbar-link">About Us</Link>
          </nav>

          {/* Right Actions & Mobile Hamburger Toggle */}
          <div className="st-topbar-actions">
            <Link href="/login" className="st-topbar-cta desktop-only">
              Login Portal <span className="arrow">→</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(v => !v)}
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
              className="vrsa-mobile-menu-btn"
              style={{
                background: 'var(--surface-light)',
                border: '1px solid rgba(128, 128, 128, 0.25)',
                color: 'var(--text-heading)',
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '1.15rem',
                fontWeight: 800,
                flexShrink: 0,
                position: 'relative',
                zIndex: 1002
              }}
            >
              {mobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu Drawer (Suggested Navbar List) */}
        {mobileMenuOpen && (
          <div className="st-mobile-drawer" style={{ animation: 'fadeIn 0.18s ease-out' }}>
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="st-mobile-link">
              <span>🏠 Home</span>
              <span style={{ opacity: 0.55 }}>→</span>
            </Link>
            <Link href="#programs" onClick={() => setMobileMenuOpen(false)} className="st-mobile-link">
              <span>🎓 Courses</span>
              <span style={{ opacity: 0.55 }}>→</span>
            </Link>
            <Link href="/ncert-solutions" onClick={() => setMobileMenuOpen(false)} className="st-mobile-link">
              <span>📚 NCERT Solutions</span>
              <span style={{ opacity: 0.55 }}>→</span>
            </Link>
            <Link href="#guru-ji" onClick={() => setMobileMenuOpen(false)} className="st-mobile-link">
              <span>✨ GuruJi AI</span>
              <span style={{ opacity: 0.55 }}>→</span>
            </Link>
            <Link href="#edupred-ai" onClick={() => setMobileMenuOpen(false)} className="st-mobile-link">
              <span>🤖 EduPred AI</span>
              <span style={{ opacity: 0.55 }}>→</span>
            </Link>
            <Link href="#storefront" onClick={() => setMobileMenuOpen(false)} className="st-mobile-link">
              <span>🛒 ST Store</span>
              <span style={{ opacity: 0.55 }}>→</span>
            </Link>
            <Link href="#about" onClick={() => setMobileMenuOpen(false)} className="st-mobile-link">
              <span>💡 About Us</span>
              <span style={{ opacity: 0.55 }}>→</span>
            </Link>
            <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="st-topbar-cta" style={{ width: '100%', padding: '0.68rem 1rem', marginTop: '0.25rem', justifyContent: 'center' }}>
              Login Portal →
            </Link>
          </div>
        )}
      </header>

      {/* Hero Section with Clean Offset Below Fixed Topbar */}
      <section className="vrsa-hero-container" style={{ paddingTop: '6.25rem' }}>
        {/* Admission Status Badge */}
        <Link href="/admissions" className="vrsa-top-badge animate-float" style={{ cursor: 'pointer', textDecoration: 'none' }}>
          <span className="red-dot"></span>
          Admissions Active for Academic Year 2026-27 (Apply Now)
        </Link>

        {/* Original Main Title */}
        <h1 className="vrsa-hero-title">
          Unlock Academic <span className="serif-italic">Excellence</span>.<br />
          <span className="text-gradient">Prepare. Compete. Conquer.</span>
        </h1>

        {/* Hero Tagline Quote */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '0.45rem 1rem',
          borderRadius: '100px',
          background: 'var(--hp-badge-bg)',
          border: '1px solid var(--hp-badge-border)',
          fontSize: 'clamp(0.78rem, 3.2vw, 1.35rem)',
          fontWeight: 800,
          color: 'var(--hp-badge-text)',
          margin: '0.25rem 0 1.5rem',
          fontStyle: 'italic',
          boxShadow: 'var(--shadow)',
          maxWidth: '100%',
          boxSizing: 'border-box',
          whiteSpace: 'nowrap'
        }} className="hero-tagline-quote">
          “साहब हम जबरदस्ती नहीं, जबरदस्त पढ़ाते हैं”
        </div>

        {/* Original Subtitle */}
        <p className="vrsa-hero-subtitle">
          Empowering every student with AI-driven intelligence. A premium digital learning ecosystem designed to personalize education, boost confidence, and drive academic success.
        </p>

        {/* Original Action Buttons */}
        <div className="vrsa-hero-buttons">
          <Link href="/login" className="btn-primary-hero" style={{ textDecoration: 'none' }}>
            Login Now →
          </Link>
          <Link href="/admissions" className="btn-secondary-hero" style={{ border: '1.5px solid var(--border)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            Admission Form
          </Link>
        </div>

        {/* ST Guru Ji AI Showcase Card (Photo, Voice, Text & Sudhir Sir Voice Audio) */}
        <div id="guru-ji" className="guru-ji-showcase-card" style={{
          width: '100%',
          maxWidth: '1380px',
          margin: '0 auto',
          background: 'var(--glass-bg)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: '28px',
          border: '1.5px solid var(--glass-border)',
          boxShadow: 'var(--shadow-lg)',
          padding: '2rem 2.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          textAlign: 'left',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Ambient Background Lighting Orbs */}
          <div style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '200px',
            height: '200px',
            background: 'radial-gradient(circle, var(--primary) 0%, transparent 70%)',
            filter: 'blur(30px)',
            opacity: 0.2,
            pointerEvents: 'none'
          }}></div>
          <div style={{
            position: 'absolute',
            bottom: '-50px',
            left: '-50px',
            width: '200px',
            height: '200px',
            background: 'radial-gradient(circle, var(--secondary) 0%, transparent 70%)',
            filter: 'blur(30px)',
            opacity: 0.2,
            pointerEvents: 'none'
          }}></div>

          {/* Top Header Row */}
          <div className="guru-ji-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{
                background: 'var(--hp-gradient-btn)',
                color: '#ffffff',
                fontSize: '0.72rem',
                fontWeight: 800,
                padding: '4px 12px',
                borderRadius: '20px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                ✨ 24/7 AI ACADEMIC GURU
              </span>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--text-heading)', margin: 0 }}>
                ST <span style={{ color: 'var(--primary)' }}>GURU</span> <span style={{ color: 'var(--secondary)' }}>JI</span>
              </h3>
            </div>
          </div>

          {/* Subtitle / Description */}
          <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', margin: 0, fontWeight: 500, lineHeight: 1.5 }}>
            Your personal 24/7 AI tutor that solves complex Physics, Chemistry & Math doubts instantly using <strong>Photo Scan</strong>, <strong>Voice Notes</strong>, and <strong>Text Queries</strong>.
          </p>

          {/* 3 Compact Feature Mode Cards */}
          <div className="guru-ji-modes-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
            {/* Mode 1: Photo Scan */}
            <div 
              onClick={() => {
                if (aiLimitReached) {
                  setShowSubscriptionModal(true);
                  return;
                }
                photoInputRef.current?.click();
              }}
              style={{
                padding: '0.85rem 1rem',
                background: 'var(--card-bg-alt)',
                borderRadius: '14px',
                border: photoPreview ? '1.5px solid var(--primary)' : '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ fontSize: '1.35rem', background: 'var(--hp-badge-bg)', color: 'var(--primary)', width: '38px', height: '38px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                📸
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.35rem' }}>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-heading)', margin: 0, whiteSpace: 'nowrap' }}>Photo & Scan</h4>
                  {photoPreview && (
                    <span style={{ fontSize: '0.68rem', background: 'var(--primary)', color: '#fff', padding: '1px 6px', borderRadius: '6px', fontWeight: 700 }}>Attached</span>
                  )}
                </div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Snap textbook problem
                </span>
              </div>
            </div>

            {/* Mode 2: Voice Notes */}
            <div 
              onClick={() => {
                if (aiLimitReached) {
                  setShowSubscriptionModal(true);
                  return;
                }
                startVoiceInput();
              }}
              style={{
                padding: '0.85rem 1rem',
                background: isListeningVoice ? 'rgba(59, 130, 246, 0.15)' : 'var(--card-bg-alt)',
                borderRadius: '14px',
                border: isListeningVoice ? '1.5px solid #3b82f6' : '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ fontSize: '1.35rem', background: 'var(--hp-badge-bg)', color: 'var(--secondary)', width: '38px', height: '38px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {isListeningVoice ? '🔴' : '🎙️'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.35rem' }}>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-heading)', margin: 0, whiteSpace: 'nowrap' }}>Voice Doubt</h4>
                  {isListeningVoice && (
                    <span style={{ fontSize: '0.68rem', background: '#ef4444', color: '#fff', padding: '1px 6px', borderRadius: '6px', fontWeight: 700 }}>Listening</span>
                  )}
                </div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Ask aloud in Hindi / English
                </span>
              </div>
            </div>

            {/* Mode 3: Sudhir Sir Voice Audio */}
            <div 
              onClick={() => {
                if (doubtResponse) toggleSpeech();
              }}
              style={{
                padding: '0.85rem 1rem',
                background: isSpeakingDoubt ? 'rgba(239, 68, 68, 0.12)' : 'var(--card-bg-alt)',
                borderRadius: '14px',
                border: isSpeakingDoubt ? '1.5px solid #ef4444' : '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: doubtResponse ? 'pointer' : 'default',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ fontSize: '1.35rem', background: 'var(--hp-badge-bg)', color: 'var(--primary)', width: '38px', height: '38px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {isSpeakingDoubt ? '🔊' : '📢'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.35rem' }}>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-heading)', margin: 0, whiteSpace: 'nowrap' }}>Sudhir Sir Voice</h4>
                  {isSpeakingDoubt && (
                    <span style={{ fontSize: '0.68rem', background: '#10b981', color: '#fff', padding: '1px 6px', borderRadius: '6px', fontWeight: 700 }}>Speaking</span>
                  )}
                </div>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {doubtResponse ? "Click to play/pause audio" : "Natural voice explainer"}
                </span>
              </div>
            </div>
          </div>

          {/* Hidden File Input for Doubt Photo Upload */}
          <input 
            type="file" 
            ref={photoInputRef}
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handlePhotoSelect}
          />

          {/* Photo Attachment preview chip if selected */}
          {photoPreview && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', padding: '0.4rem 0.75rem', background: 'var(--surface-light)', border: '1px solid var(--border)', borderRadius: '10px', fontSize: '0.82rem' }}>
              <span>📸 Photo attached</span>
              <button 
                type="button" 
                onClick={() => setPhotoPreview(null)}
                style={{ background: 'transparent', border: 'none', color: '#ef4444', fontWeight: 800, cursor: 'pointer', padding: 0 }}
              >
                ✕ Remove
              </button>
            </div>
          )}

          {/* Interactive AI Query Bar */}
          <form onSubmit={handleSolveDoubt} className="guru-ji-form" style={{ display: 'flex', gap: '0.6rem', marginTop: '0.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input 
              type="text" 
              value={doubtText}
              onChange={e => setDoubtText(e.target.value)}
              placeholder="Ask ST Guru Ji any doubt (e.g. Physics, Chemistry, Math, Formulas)..." 
              className="auth-input"
              style={{ flex: 1, minWidth: '0', padding: '0.75rem 1.1rem', fontSize: '0.9rem', borderRadius: '12px', background: 'var(--surface-light)', border: '1px solid var(--border)' }}
            />

            {/* Photo Attach Button */}
            <button
              type="button"
              onClick={() => {
                if (aiLimitReached) {
                  setShowSubscriptionModal(true);
                  return;
                }
                photoInputRef.current?.click();
              }}
              title="Attach Photo of your question"
              style={{ padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid var(--border)', background: photoPreview ? 'var(--primary)' : 'var(--surface-light)', color: photoPreview ? '#fff' : 'var(--text)', cursor: 'pointer', fontWeight: 700, fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              📸 {photoPreview ? 'Attached' : 'Photo'}
            </button>

            {/* Voice Input Button */}
            <button
              type="button"
              onClick={() => {
                if (aiLimitReached) {
                  setShowSubscriptionModal(true);
                  return;
                }
                startVoiceInput();
              }}
              title="Speak your doubt in Hindi or English"
              style={{ padding: '0.75rem 1rem', borderRadius: '12px', border: isListeningVoice ? '1.5px solid #ef4444' : '1px solid var(--border)', background: isListeningVoice ? 'rgba(239, 68, 68, 0.15)' : 'var(--surface-light)', color: isListeningVoice ? '#ef4444' : 'var(--text)', cursor: 'pointer', fontWeight: 700, fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              🎙️ {isListeningVoice ? 'Listening...' : 'Voice'}
            </button>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={typingDoubt || (!doubtText.trim() && !photoPreview)} 
              className="btn-primary" 
              style={{ padding: '0.75rem 1.5rem', borderRadius: '12px', fontWeight: 800, fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', border: 'none', background: 'var(--hp-gradient-btn)', color: '#fff', opacity: (typingDoubt || (!doubtText.trim() && !photoPreview)) ? 0.6 : 1 }}
            >
              {typingDoubt ? '✨ Solving...' : '✨ Ask ST Guru Ji'}
            </button>
          </form>

          {/* Error Message if any */}
          {doubtError && (
            <div style={{ padding: '0.75rem 1rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', color: '#ef4444', fontSize: '0.85rem' }}>
              ⚠️ {doubtError}
            </div>
          )}

          {/* AI Response Display Box */}
          {(doubtResponse || typingDoubt) && (
            <div style={{ padding: '1.15rem 1.35rem', background: 'var(--surface-light)', borderRadius: '16px', border: '1px solid var(--border)', marginTop: '0.5rem', position: 'relative', animation: 'fadeIn 0.2s ease-out' }}>
              {/* Response Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.76rem', fontWeight: 800, background: 'var(--primary)', color: '#fff', padding: '2px 8px', borderRadius: '6px' }}>
                    {doubtSubject || "ST Guru Ji"}
                  </span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-heading)' }}>
                    Sudhir Sir’s Academic Solution:
                  </span>
                </div>

                {doubtResponse && !typingDoubt && (
                  <button
                    type="button"
                    onClick={toggleSpeech}
                    style={{
                      background: isSpeakingDoubt ? '#ef4444' : 'var(--card-bg)',
                      border: '1px solid var(--border)',
                      color: isSpeakingDoubt ? '#fff' : 'var(--text)',
                      borderRadius: '8px',
                      padding: '4px 10px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem'
                    }}
                  >
                    {isSpeakingDoubt ? '⏹ Stop Voice' : '🔊 Listen in Sudhir Sir’s Voice'}
                  </button>
                )}
              </div>

              {/* Solution Text */}
              <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.6 }}>
                {doubtResponse}
                {typingDoubt && <span className="typing-cursor">|</span>}
              </div>

              {/* Follow-up / Limit Reached Prompt inside the solution */}
              {aiLimitReached && !typingDoubt && (
                <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    🎯 <strong>3 of 3 Free Doubts Used.</strong> Want to ask more doubts?
                  </span>
                  <Link href="/admissions" style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--primary)', textDecoration: 'none' }}>
                    Get Subscription to Ask More Doubts →
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Institute Classroom & Campus Spotlight Section */}
      <section className="campus-spotlight-section" style={{
        padding: '4rem 1.5rem',
        background: 'radial-gradient(circle at 50% 50%, rgba(239, 68, 68, 0.05) 0%, rgba(59, 130, 246, 0.03) 50%, var(--background) 100%)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)'
      }}>
        <div style={{ maxWidth: '1380px', width: '100%', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center' }}>
          
          {/* Left Column: Ultra-Realistic Classroom Photo Showcase Card */}
          <div style={{
            position: 'relative',
            borderRadius: '24px',
            overflow: 'hidden',
            boxShadow: '0 25px 50px -15px rgba(15, 23, 42, 0.3)',
            border: '1.5px solid var(--border)',
            background: 'var(--card-bg)'
          }}>
            <Image 
              src="/branded_students_photo.jpg" 
              alt="Sudhir Tutorials Enrolled Students Studying in Official Branded Uniform T-Shirts" 
              width={800} 
              height={500} 
              style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
              priority
            />
            {/* Top Verified Real Photo Badge */}
            <div style={{
              position: 'absolute',
              top: '0.85rem',
              left: '0.85rem',
              background: 'rgba(15, 23, 42, 0.75)',
              backdropFilter: 'blur(16px)',
              borderRadius: '16px',
              padding: '5px 12px',
              color: '#ffffff',
              fontSize: '0.75rem',
              fontWeight: 800,
              border: '1px solid rgba(255, 255, 255, 0.2)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <span>📸</span> Real Campus Snapshot
            </div>

            {/* Bottom Floating Information Bar */}
            <div className="campus-bar-floating" style={{
              position: 'absolute',
              bottom: '1rem',
              left: '1rem',
              right: '1rem',
              background: 'rgba(15, 23, 42, 0.88)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              borderRadius: '16px',
              padding: '0.85rem 1.1rem',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
            }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#ffffff' }}>Interactive Smart Classroom</div>
                <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>Sudhir Tutorials Main Campus, Ludhiana</div>
              </div>
              <span style={{ background: 'var(--hp-gradient-btn)', color: '#ffffff', padding: '5px 14px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', boxShadow: 'var(--shadow)', flexShrink: 0 }}>
                ● Active Batches
              </span>
            </div>
          </div>

          {/* Right Column: Campus Details & Highlights */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <span style={{
              background: 'var(--hp-badge-bg)',
              color: 'var(--primary)',
              padding: '5px 14px',
              borderRadius: '20px',
              fontSize: '0.78rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              alignSelf: 'flex-start',
              border: '1px solid var(--hp-badge-border)'
            }}>
              CAMPUS & FACULTY SPOTLIGHT
            </span>

            <h2 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2.25rem)', fontWeight: 900, lineHeight: 1.2, margin: 0, color: 'var(--text-heading)' }}>
              World-Class Facilities.<br/>
              <span className="text-gradient">Dedicated Mentorship.</span>
            </h2>

            <p style={{ fontSize: '0.95rem', lineHeight: '1.6', color: 'var(--text-muted)', margin: 0, fontWeight: 500 }}>
              At Sudhir Tutorials, our modern smart classrooms are equipped with high-resolution digital blackboards, AI-assisted doubt resolution, and personalized attention for every student. Experience immersive learning designed for top ranks in JEE, NEET, and Board Exams.
            </p>

            {/* Dark-mode compatible stats boxes */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', marginTop: '0.25rem' }}>
              <div style={{ padding: '1rem', background: 'var(--card-bg)', borderRadius: '16px', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--primary)' }}>500+</div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>Top Rankers Produced</div>
              </div>
              <div style={{ padding: '1rem', background: 'var(--card-bg)', borderRadius: '16px', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--secondary)' }}>100%</div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>Concept Clarity Guarantee</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.85rem', marginTop: '0.25rem', flexWrap: 'wrap' }}>
              <Link href="/admissions" className="btn-primary-hero" style={{ textDecoration: 'none', padding: '0.75rem 1.5rem', fontSize: '0.9rem' }}>
                Join Live Batch →
              </Link>
              <Link href="/login" className="btn-secondary-hero" style={{ border: '1.5px solid var(--border)', textDecoration: 'none', background: 'var(--card-bg)', color: 'var(--text)', padding: '0.75rem 1.5rem', fontSize: '0.9rem' }}>
                Explore Student Portal
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* NCERT Solutions Feature Intro Banner Section */}
      <section className="ncert-showcase-section" id="ncert-solutions" style={{
        padding: '3.5rem 1.5rem',
        background: 'radial-gradient(circle at 50% 0%, rgba(239, 68, 68, 0.08) 0%, rgba(37, 99, 235, 0.05) 50%, transparent 100%)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ maxWidth: '1380px', width: '100%', margin: '0 auto' }}>
          
          <div style={{
            background: 'var(--glass-bg)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderRadius: '28px',
            border: '1.5px solid var(--border)',
            boxShadow: 'var(--shadow-lg)',
            padding: '2.5rem 3rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '2.5rem',
            flexWrap: 'wrap',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Ambient Lighting Orbs */}
            <div style={{
              position: 'absolute',
              top: '-40px',
              right: '-40px',
              width: '180px',
              height: '180px',
              background: 'radial-gradient(circle, rgba(239, 68, 68, 0.2) 0%, transparent 70%)',
              filter: 'blur(30px)',
              pointerEvents: 'none'
            }} />

            {/* Left Column: Info & Highlights */}
            <div style={{ flex: '1 1 500px', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  color: '#ef4444',
                  padding: '4px 14px',
                  borderRadius: '50px',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  border: '1px solid rgba(239, 68, 68, 0.25)'
                }}>
                  📚 NCERT Solutions Portal
                </span>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '4px 12px', borderRadius: '50px', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
                  100% Free Access
                </span>
              </div>

              <h2 style={{
                fontSize: 'clamp(1.5rem, 3.5vw, 2.25rem)',
                fontWeight: 900,
                margin: 0,
                color: 'var(--text-heading)',
                lineHeight: 1.25,
                letterSpacing: '-0.5px'
              }}>
                Step-by-Step New NCERT Solutions for <span style={{ color: '#ef4444' }}>Class 6th to 12th</span> & Boards
              </h2>

              <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>
                Comprehensive, exercise-wise and question-wise explanations for CBSE Class 6th to 12th. Complete with step-by-step logic, key formulas, and instant audio explanations!
              </p>

            </div>

            {/* Right Column: CTA Button */}
            <div className="ncert-cta-wrapper" style={{ flexShrink: 0 }}>
              <Link 
                href="/ncert-solutions" 
                className="ncert-cta-btn"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.65rem',
                  padding: '0.9rem 1.8rem',
                  borderRadius: '16px',
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '0.96rem',
                  textDecoration: 'none',
                  boxShadow: '0 8px 25px rgba(239, 68, 68, 0.35)',
                  transition: 'all 0.3s ease',
                  boxSizing: 'border-box'
                }}
              >
                Check NCERT Solutions ➔
              </Link>
            </div>

          </div>

        </div>
      </section>

      {/* Mobile App Promotion Section */}
      <section className="mobile-app-section" id="mobile-app" style={{
        padding: '5.5rem 1.5rem',
        background: 'var(--background)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="section-container" style={{
          maxWidth: '1380px',
          width: '100%',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '3.5rem',
          alignItems: 'center'
        }}>
          {/* Left Column: App Info & Impressive Feature Grid */}
          <div className="mobile-app-content" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <span style={{
              background: 'var(--hp-badge-bg)',
              color: 'var(--primary)',
              padding: '6px 16px',
              borderRadius: '20px',
              fontSize: '0.8rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              alignSelf: 'flex-start',
              border: '1px solid var(--hp-badge-border)'
            }}>
              📱 Official Companion App
            </span>
            
            <h2 style={{
              fontSize: 'clamp(2rem, 4vw, 2.75rem)',
              fontWeight: 900,
              lineHeight: '1.2',
              margin: 0,
              color: 'var(--text-heading)',
              letterSpacing: '-1px'
            }}>
              Download Our <span className="text-gradient">Mobile App</span>
            </h2>

            <p style={{
              fontSize: '1rem',
              lineHeight: '1.6',
              color: 'var(--text-muted)',
              margin: 0
            }}>
              Empower your learning journey with our all-in-one mobile workspace! Designed to give students and parents instant control over academics, doubts, timetable, fees, and real-time communication.
            </p>

            {/* Impressive Feature Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '0.85rem',
              marginTop: '0.5rem'
            }}>
              {[
                { icon: '🔔', title: 'Live Notifications', desc: 'Instant real-time broadcast alerts & notice board updates.' },
                { icon: '📅', title: 'Daily Timetable', desc: 'Real-time schedule tracking for daily classes & faculty assignments.' },
                { icon: '🤖', title: 'ST Guru Ji (AI)', desc: '24/7 instant AI-powered doubt solving for complex concepts.' },
                { icon: '📊', title: 'Exam Results & Analytics', desc: 'Detailed test marksheets, score distributions, and performance graphs.' },
                { icon: '💳', title: 'Online Fee Payment', desc: 'Secure 1-click Razorpay fee payments & instant PDF receipt downloads.' },
                { icon: '💬', title: 'Teacher My-Chat', desc: 'Direct 1-on-1 private chat with assigned faculty to clarify doubts.' }
              ].map((feat, idx) => (
                <div key={idx} className="glass-card animate-scale-up" style={{
                  padding: '0.9rem 1rem',
                  borderRadius: '14px',
                  background: 'var(--card-bg)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  transition: 'all 0.25s ease'
                }}>
                  <div style={{
                    fontSize: '1.35rem',
                    background: 'rgba(239, 68, 68, 0.08)',
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    border: '1px solid rgba(239, 68, 68, 0.2)'
                  }}>{feat.icon}</div>
                  <div>
                    <h4 style={{ margin: '0 0 0.2rem 0', fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-heading)' }}>{feat.title}</h4>
                    <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '0.75rem' }}>
              <a 
                href="https://drive.google.com/drive/folders/1q1hIGvl-ilAepbElMnR3y96IRqnh32Gw?usp=sharing" 
                target="_blank" 
                rel="noopener noreferrer"
                className="btn-primary"
                style={{
                  padding: '0.9rem 2rem',
                  borderRadius: '50px',
                  fontWeight: 800,
                  fontSize: '1rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  textDecoration: 'none',
                  boxShadow: '0 8px 25px rgba(239, 68, 68, 0.35)',
                  background: 'var(--hp-gradient-btn)',
                  border: 'none',
                  color: 'white',
                  transition: 'all 0.25s ease'
                }}
              >
                🤖 Download Mobile App →
              </a>
            </div>
          </div>

          <div className="mobile-app-image-side" style={{
            position: 'relative',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            {/* Background glowing aura */}
            <div style={{
              position: 'absolute',
              width: '380px',
              height: '380px',
              background: 'radial-gradient(circle, rgba(239, 68, 68, 0.15) 0%, rgba(59, 130, 246, 0.08) 50%, transparent 100%)',
              filter: 'blur(50px)',
              zIndex: 0
            }}></div>

            <div style={{
              position: 'relative',
              zIndex: 1,
              maxWidth: '100%',
              borderRadius: '24px',
              overflow: 'hidden',
              boxShadow: '0 30px 60px rgba(0,0,0,0.4)',
              border: '1px solid var(--border)',
              transition: 'transform 0.4s ease'
            }}>
              <Image 
                src="/mobile_app_promo.png" 
                alt="Sudhir Tutorials Official Mobile App" 
                width={450} 
                height={450}
                style={{
                  display: 'block',
                  maxWidth: '100%',
                  height: 'auto',
                  objectFit: 'cover'
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3D Showcase Highlights Section */}
      <section className="interactive-arena-section" style={{
        background: 'linear-gradient(180deg, rgba(37, 99, 235, 0.02) 0%, var(--background) 100%)',
        padding: '3rem 6% 2rem 6%',
        zIndex: 2,
        position: 'relative'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '2rem',
          perspective: '1000px'
        }}>
          {[
            { 
              value: '98.4%', 
              label: 'JEE/NEET Selection Rate', 
              icon: (
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
                  <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
                  <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
                  <path d="M4 22h16"></path>
                  <path d="M10 14.66V17c0 .55-.45 1-1 1H4v2h16v-2h-5c-.55 0-1-.45-1-1v-2.34"></path>
                  <path d="M12 2a7.7 7.7 0 0 1 7.54 8H4.46A7.7 7.7 0 0 1 12 2z"></path>
                </svg>
              ), 
              border: 'var(--primary)', 
              shadow: 'rgba(239, 68, 68, 0.2)' 
            },
            { 
              value: '12 : 1', 
              label: 'Student-Teacher Ratio', 
              icon: (
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              ), 
              border: 'var(--secondary)', 
              shadow: 'rgba(37, 99, 235, 0.2)' 
            },
            { 
              value: '24/7', 
              label: 'AI + Offline Doubt Desk', 
              icon: (
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                </svg>
              ), 
              border: 'var(--primary)', 
              shadow: 'var(--hp-badge-border)' 
            },
            { 
              value: '10K+', 
              label: 'Successful Alumni', 
              icon: (
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
                  <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"></path>
                </svg>
              ), 
              border: 'var(--secondary)', 
              shadow: 'var(--hp-badge-border)' 
            }
          ].map((stat, idx) => (
            <div 
              key={idx}
              className="glass-card stat-3d-card"
              style={{
                padding: '2rem 1.5rem',
                textAlign: 'center',
                borderRadius: '20px',
                border: `1.5px solid ${stat.border}`,
                background: 'var(--glass-bg)',
                transformStyle: 'preserve-3d',
                transform: 'translateZ(0)',
                transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                cursor: 'pointer',
                ['--card-accent' as any]: stat.border,
                ['--card-shadow-color' as any]: stat.shadow
              }}
            >
              <div style={{
                fontSize: '2.5rem',
                marginBottom: '0.5rem',
                transform: 'translateZ(30px)',
                display: 'inline-block'
              }}>{stat.icon}</div>
              <h4 style={{
                fontSize: '2.2rem',
                fontWeight: 900,
                color: 'var(--text-heading)',
                margin: '0 0 0.5rem 0',
                background: `linear-gradient(135deg, ${stat.border} 0%, var(--text-heading) 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                transform: 'translateZ(40px)'
              }}>{stat.value}</h4>
              <p style={{
                fontSize: '0.85rem',
                color: 'var(--text-muted)',
                fontWeight: 700,
                margin: 0,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                transform: 'translateZ(20px)'
              }}>{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Legacy & Achievements Grid */}
      <section id="legacy" className="interactive-arena-section">
        <div className="section-header">
          <h2 className="section-title">Our Legacy & Achievements</h2>
          <p className="section-subtitle">A decade of uncompromised excellence, shaping the minds of tomorrow's leaders, doctors, and engineers.</p>
        </div>

        <div className="arena-grid">
          {/* Item 1: Legacy Stats */}
          <div className="glass-card arena-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', justifyContent: 'center' }}>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 900, marginBottom: '0.5rem', color: 'var(--text-heading)' }}>
              Numbers That Speak
            </h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', fontSize: '1.05rem', margin: 0 }}>
              At Sudhir Tutorials, our legacy isn't just measured by the years we've taught, but by the sheer volume of dreams we've realized. We consistently yield top-tier ranks in the nation's most competitive exams.
            </p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
              <div style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--primary)' }}>10+</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Years of Excellence</div>
              </div>
              <div style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--secondary)' }}>1K+</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>IIT / Medical Selections</div>
              </div>
              <div style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)', gridColumn: 'span 2' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--primary)' }}>10,000+</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Students Mentored</div>
              </div>
            </div>
          </div>

          {/* Item 2: Daily Math Challenge */}
          <div className="glass-card arena-card">
            <div className="card-header-icon">
              <span className="icon">📐</span>
              <h3>Daily Math Challenge</h3>
            </div>
            <p className="card-desc">Practice daily rotating Mathematics questions. Students receive automated step-by-step grading logs.</p>

            <div className="quiz-question-box">
              {quizQuestion ? (
                <>
                  <p className="quiz-question-text" style={{ minHeight: '3.5rem' }}>{quizQuestion.q}</p>
                  
                  <div className="quiz-options-list">
                    {quizQuestion.options.map(opt => {
                      let btnBg = 'var(--surface)';
                      let btnBorder = 'var(--border)';
                      if (quizSubmitted) {
                        if (opt.correct) {
                          btnBg = 'var(--hp-badge-bg)';
                          btnBorder = 'var(--secondary)';
                        } else if (quizAnswer === opt.id) {
                          btnBg = 'var(--hp-badge-bg)';
                          btnBorder = 'var(--primary)';
                        }
                      } else if (quizAnswer === opt.id) {
                        btnBg = 'var(--hp-badge-bg)';
                        btnBorder = 'var(--primary)';
                      }

                      return (
                        <button 
                          key={opt.id}
                          onClick={() => !quizSubmitted && setQuizAnswer(opt.id)}
                          className="quiz-option-btn"
                          style={{ background: btnBg, borderColor: btnBorder }}
                          disabled={quizSubmitted}
                        >
                          <span className="opt-letter">{opt.id}.</span> {opt.text}
                        </button>
                      );
                    })}
                  </div>

                  {!quizSubmitted ? (
                    <button 
                      onClick={() => quizAnswer && setQuizSubmitted(true)}
                      className="btn-primary"
                      style={{ width: '100%', marginTop: '1rem', border: 'none', background: 'var(--hp-gradient-btn)', color: '#ffffff' }}
                      disabled={!quizAnswer}
                    >
                      Submit Answer
                    </button>
                  ) : (
                    <div className="quiz-explanation-box">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.5rem' }}>
                        {quizQuestion.options.find(o => o.id === quizAnswer)?.correct ? "🎉 Correct Answer!" : "❌ Incorrect. Try again!"}
                      </div>
                      <p className="explanation-text">{quizQuestion.explanation}</p>
                      <button onClick={resetQuiz} className="btn-secondary" style={{ width: '100%', marginTop: '1rem', padding: '0.6rem' }}>Reset Challenge</button>
                    </div>
                  )}
                </>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>Loading today's challenge...</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Flagship Programs */}
      <section id="programs" className="programs-section">
        <div className="section-header">
          <h2 className="section-title">Our Flagship Programs</h2>
          <p className="section-subtitle">Exhaustive academic frameworks designed by top subject experts to secure elite ranks.</p>
        </div>

        <div className="programs-grid">
          {[
            { title: 'JEE & NEET (Competitive Excellence)', subtitle: 'Class 11, 12 & Droppers', desc: 'Integrated engineering and medical entrance coaching with rigorous Physics, Chemistry, Maths & Biology frameworks.', color: 'var(--primary)' },
            { title: 'Class 11 & 12 Boards', subtitle: 'CBSE / PSEB / ICSE', desc: 'Comprehensive board examination curriculum mastering core concepts, subjective answer writing, and NCERT exemplars.', color: 'var(--secondary)' },
            { title: 'Pre-Foundation Academy', subtitle: 'Class 6 to 10', desc: 'Pre-enrollment program constructing analytical frameworks for NTSE, Olympiads, and future competitive courses.', color: 'var(--primary)' }
          ].map((prog, i) => (
            <div key={i} className="glass-card program-card">
              <div className="card-top-accent" style={{ backgroundColor: prog.color }}></div>
              <h3 className="program-title">{prog.title}</h3>
              <div className="program-subtitle" style={{ color: prog.color }}>{prog.subtitle}</div>
              <p className="program-desc">{prog.desc}</p>
              <ul className="program-bullets">
                <li><span className="bullet-check" style={{ color: prog.color }}>✓</span> 500+ Hours Smart Lectures</li>
                <li><span className="bullet-check" style={{ color: prog.color }}>✓</span> Weekly Mock Papers & Ranks</li>
                <li><span className="bullet-check" style={{ color: prog.color }}>✓</span> Specialized Offline Doubt Counters</li>
              </ul>
              <Link href="/admissions" className="program-btn" style={{ textDecoration: 'none', display: 'block', textAlign: 'center' }}>Apply & Enroll Now</Link>
            </div>
          ))}
        </div>
      </section>

      {/* Founder's Message Section */}
      <section className="features-section" style={{
        background: 'var(--background)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
        zIndex: 2,
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="features-layout" style={{ gridTemplateColumns: '1fr 1fr', position: 'relative', zIndex: 1, alignItems: 'center' }}>
          {/* Founder Text on Left */}
          <div className="features-left" style={{ gap: '1.25rem' }}>
            <div className="admission-pill" style={{ margin: 0, alignSelf: 'flex-start', background: 'var(--hp-badge-bg)', color: 'var(--primary)', border: '1px solid var(--hp-badge-border)' }}>
              🎯 Leadership Message
            </div>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 900, margin: 0, color: 'var(--text-heading)' }}>
              A Message from Our Founder
            </h2>
            <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', lineHeight: '1.6', margin: 0, fontStyle: 'italic', borderLeft: '4px solid var(--primary)', paddingLeft: '1rem' }}>
              "At <span style={{ fontWeight: 800, color: 'var(--brand-sudhir)' }}>SUDHIR</span> <span style={{ fontWeight: 800, color: 'var(--brand-tutorials)' }}>TUTORIALS</span>, we believe that education is not merely the transmission of textbook knowledge, but the ignition of a lifelong passion for critical thinking."
            </p>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', lineHeight: '1.6', margin: 0 }}>
              Over the last decade, we have watched thousands of students walk through our doors, overcome their academic anxieties, and secure premium results in their respective board and competitive examinations. Our pedagogy is built strictly on three core pillars: structured offline practice, transparent cognitive tracking, and empathetic personal mentorship. We don't just prepare you for examinations; we teach you how to think, learn, and conquer any analytical hurdle. Welcome to your bridge to academic excellence.
            </p>
            <div style={{ marginTop: '0.5rem' }}>
              <strong style={{ fontSize: '1.2rem', color: 'var(--text-heading)', display: 'block' }}>Sudhir Singh,</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 650, display: 'block' }}>Founder & Educator,</span>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 800 }}><span style={{ color: 'var(--brand-sudhir)' }}>SUDHIR</span> <span style={{ color: 'var(--brand-tutorials)' }}>TUTORIALS</span></span>
            </div>
          </div>

          {/* Founder Image on Right */}
          <div className="features-right" style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{
              maxWidth: '420px',
              width: '100%',
              padding: '0.75rem',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '20px',
              boxShadow: 'var(--shadow)',
              position: 'relative'
            }}>
              <Image 
                src="/sudhirsir.jpg" 
                alt="Founder Sudhir Sir" 
                width={450}
                height={450}
                style={{
                  borderRadius: '14px',
                  display: 'block',
                  width: '100%',
                  height: 'auto'
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Why Us / Features Section */}
      <section id="about" className="features-section">
        <div className="section-header">
          <h2 className="section-title">Why Choose <span style={{ color: 'var(--brand-sudhir)' }}>SUDHIR</span> <span style={{ color: 'var(--brand-tutorials)' }}>TUTORIALS</span>?</h2>
          <p className="section-subtitle" style={{ maxWidth: '800px' }}>
            We don't just teach subjects; we engineer learning habits. Discover how our hybrid ecosystem changes students' and parents' minds.
          </p>
        </div>

        <div className="features-layout">
          <div className="features-left">
            {[
              { 
                title: 'Expert Faculty Mentorship', 
                desc: 'Learn directly from battle-tested educators who have years of teaching experience. Our faculty focuses on cognitive concept building rather than rote learning, bridging the gap between effort and high academic results.', 
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block' }}>
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
                    <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"></path>
                  </svg>
                )
              },
              { 
                title: 'Cognitive Tracking & Transparency', 
                desc: 'Say goodbye to guesswork. Through our proprietary LMS dashboard, parents receive real-time, bank-style fee ledgers, detailed student attendance tracking, and micro-conceptual mock test performance analytics.', 
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block' }}>
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                    <line x1="8" y1="21" x2="16" y2="21"></line>
                    <line x1="12" y1="17" x2="12" y2="21"></line>
                  </svg>
                )
              },
              { 
                title: 'Instant 12-Hour Doubt Counter', 
                desc: 'A student\'s doubt left unsolved is a rank compromised. We operate dedicated face-to-face offline doubt counters 12 hours a day, backed by our 24/7 AI-powered Doubt Solver for learning support at home.', 
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block' }}>
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                  </svg>
                )
              }
            ].map((feat, i) => (
              <div key={i} className="feature-row feature-card-tilt" style={{
                background: 'rgba(255,255,255,0.01)',
                border: '1px solid var(--border)',
                borderRadius: '16px',
                padding: '1.25rem 1.5rem',
                transition: 'all 0.3s ease',
                cursor: 'pointer'
              }}>
                <div className="feature-icon" style={{ background: 'var(--hp-badge-bg)', color: 'var(--primary)' }}>{feat.icon}</div>
                <div>
                  <h3 className="feature-row-title" style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 0.25rem 0' }}>{feat.title}</h3>
                  <p className="feature-row-desc" style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5', margin: 0 }}>{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="features-right">
            <div className="image-card features-img-tilt" style={{
              transformStyle: 'preserve-3d',
              perspective: '1000px',
              transition: 'transform 0.3s ease',
              cursor: 'pointer'
            }}>
              <Image 
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1200&auto=format&fit=crop" 
                alt="Students studying collaboratively" 
                width={1200}
                height={800}
                priority
                className="features-img"
                style={{
                  borderRadius: '20px',
                  boxShadow: 'var(--shadow)',
                  border: '1px solid var(--border)'
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* EduPred AI Performance Predictor Section */}
      <section className="edupred-section" id="edupred-ai" style={{
        padding: '4.5rem 2rem',
        background: 'var(--background)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
        textAlign: 'center',
        position: 'relative',
        zIndex: 2
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 1rem', borderRadius: '100px', background: 'var(--hp-badge-bg)', border: '1px solid var(--hp-badge-border)', color: 'var(--primary)', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>
            🤖 AI-Powered Academic Forecasting
          </div>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 900, color: 'var(--text-heading)', margin: 0, lineHeight: 1.2 }}>
            EduPred AI™ <span className="text-gradient">Academic Performance Predictor</span>
          </h2>
          <p style={{ fontSize: '1rem', color: 'var(--text-muted)', lineHeight: '1.6', margin: 0, maxWidth: '640px' }}>
            Forecast your exam scores, pass probability, and performance tier using our advanced machine learning trained algorithms.
          </p>
          <a
            href="https://sudhirtutorials-edupred-ai.onrender.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary-hero"
            style={{
              textDecoration: 'none',
              marginTop: '0.5rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '0.9rem 2.2rem',
              fontSize: '1.05rem',
              fontWeight: 800,
              borderRadius: '50px',
              boxShadow: '0 8px 25px rgba(239, 68, 68, 0.35)'
            }}
          >
            🚀 Click to Predict Academic Performance →
          </a>
        </div>
      </section>

      {/* Premium Storefront Section */}
      <Storefront />

      <footer className="footer-container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <div className="footer-logo">
              <Image src="/logo.png" alt="Sudhir Tutorials Logo" className="footer-logo-img" width={32} height={32} style={{ width: '32px', height: '32px', objectFit: 'contain' }} />
              <span><span style={{ color: 'var(--brand-sudhir)', fontWeight: 900 }}>SUDHIR</span> <span style={{ color: 'var(--brand-tutorials)', fontWeight: 900 }}>TUTORIALS</span></span>
            </div>
            <p className="footer-desc">Constructing foundational excellence and securing top-tier competitive results for over a decade.</p>
            <div className="social-links">
              <a href="https://instagram.com/Sudhir_tutorials" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="Instagram">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              </a>
              <a href="https://facebook.com/Sudhir.Tutorials" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="Facebook">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
              </a>
              <a href="https://youtube.com/@Sudhir_tutorials" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="YouTube">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg>
              </a>
              <a href="https://twitter.com/sudhir_tutorial" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="Twitter / X">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4l16 16M4 20L20 4"/><path d="M20 4H4l8 8-8 8h16L12 12l8-8z" style={{display:'none'}}/><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L2.25 2.25h6.934l4.265 5.636L18.244 2.25zM17.0 20.75h1.833L7.083 4.132H5.117L17.0 20.75z"/></svg>
              </a>
            </div>
          </div>

          <div className="footer-links-col">
            <h4>Academic Programs</h4>
            <ul>
              <li>JEE Main & Adv</li>
              <li>NEET (UG) Medical</li>
              <li>Pre-Foundation Academy</li>
              <li>Board Preparation Batches</li>
            </ul>
          </div>

          <div className="footer-links-col">
            <h4>Institution Portal</h4>
            <ul>
              <li><Link href="/login" className="footer-link">Student Login</Link></li>
              <li><Link href="/login" className="footer-link">Teacher Panel</Link></li>
              <li><Link href="/login" className="footer-link">Admin Command Center</Link></li>
              <li><Link href="/careers" className="footer-link">Careers</Link></li>
            </ul>
          </div>

          <div className="footer-links-col contact-col">
            <h4>Contact Info</h4>
            <ul>
              <li>📍 <a href="https://maps.google.com/?q=Haibowal,+Ludhiana,+Punjab" target="_blank" rel="noopener noreferrer" className="footer-link">Ludhiana, Punjab, India</a></li>
              <li>📞 <a href="tel:9914287998" className="footer-link">99142-87998</a></li>
              <li>✉️ <a href="mailto:contact@sudhirtutorials.me" className="footer-link" style={{ wordBreak: 'break-all' }}>contact@sudhirtutorials.me</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} Sudhir Tutorials Coaching Institute. All rights reserved.
        </div>
      </footer>

      {/* Embedded CSS styling for rich responsive aesthetics and human-coded micro-animations */}
      <style jsx global>{`
        .grid-overlay {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(var(--border) 1px, transparent 1px);
          background-size: 28px 28px;
          opacity: 0.25;
          z-index: 1;
          pointer-events: none;
        }

        .glow-orb {
          position: absolute;
          width: 500px;
          height: 500px;
          border-radius: 50%;
          filter: blur(140px);
          z-index: 0;
          opacity: 0.12;
          pointer-events: none;
        }
        .red-glow {
          top: 15%;
          left: -10%;
          background: radial-gradient(circle, var(--primary) 0%, transparent 70%);
        }
        .blue-glow {
          bottom: 25%;
          right: -10%;
          background: radial-gradient(circle, var(--secondary) 0%, transparent 70%);
        }

        .formula-bg {
          position: absolute;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          overflow: hidden;
        }
        .floating-formula {
          position: absolute;
          font-family: 'Courier New', Courier, monospace;
          font-size: 0.9rem;
          font-weight: 700;
          color: var(--text-muted);
          opacity: 0.15;
          animation: float-around infinite ease-in-out;
        }

        @keyframes float-around {
          0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
          50% { transform: translateY(-30px) rotate(8deg) scale(1.05); }
        }

        .navbar-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.25rem 6%;
          background: var(--glass-bg);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--glass-border);
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .navbar-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .logo-img {
          width: 36px;
          height: 36px;
          object-fit: contain;
          border-radius: 8px;
        }
        .logo-text {
          font-size: 1.35rem;
          font-weight: 800;
          letter-spacing: 0.5px;
          font-family: var(--font-poppins);
        }
        .text-red {
          color: var(--primary);
        }
        .text-blue {
          color: var(--secondary);
        }
        .navbar-links {
          display: flex;
          gap: 2rem;
          align-items: center;
        }
        .nav-link, .vrsa-nav-link {
          color: var(--text-heading);
          font-weight: 700;
          font-size: 0.78rem;
          white-space: nowrap;
          transition: color 0.2s, transform 0.2s;
        }
        .nav-link:hover, .vrsa-nav-link:hover {
          color: var(--primary);
          transform: translateY(-1px);
        }
        .login-portal-btn {
          padding: 0.35rem 0.95rem;
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%);
          border-radius: 30px;
          color: #fff;
          font-weight: 700;
          font-size: 0.8rem;
          box-shadow: 0 4px 15px rgba(239, 68, 68, 0.3);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .login-portal-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(239, 68, 68, 0.45);
        }
        .login-portal-btn .arrow {
          transition: transform 0.2s;
          display: inline-block;
          margin-left: 2px;
        }
        .login-portal-btn:hover .arrow {
          transform: translateX(3px);
        }

        .hero-section {
          min-height: 85vh;
          display: flex;
          align-items: center;
          padding: 2rem 6%;
          gap: 4rem;
          position: relative;
          z-index: 2;
        }
        .hero-content { animation: slideUp3D 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; opacity: 0; transform-origin: bottom center; 
          flex: 1.2;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }
        .admission-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1.25rem;
          background: rgba(239, 68, 68, 0.08);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 99px;
          font-size: 0.82rem;
          font-weight: 700;
          color: var(--primary);
          margin-bottom: 2rem;
          box-shadow: 0 4px 15px rgba(239, 68, 68, 0.05);
          transition: all 0.25s;
        }
        .admission-pill:hover {
          background: rgba(239, 68, 68, 0.15);
          transform: translateY(-2px);
        }
        .hero-title {
          font-size: 4rem;
          line-height: 1.15;
          margin-bottom: 1.5rem;
          font-weight: 900;
          letter-spacing: -0.03em;
        }
        .hero-subtitle {
          font-size: 1.15rem;
          color: var(--text-muted);
          line-height: 1.6;
          margin-bottom: 2.5rem;
          max-width: 90%;
        }
        .hero-cta-buttons {
          display: flex;
          gap: 1.25rem;
          flex-wrap: wrap;
        }
        .btn-primary-hero {
          padding: 1.1rem 2.2rem;
          background: var(--primary);
          border-radius: 12px;
          color: #fff;
          font-weight: 800;
          font-size: 1.05rem;
          box-shadow: 0 5px 20px rgba(239, 68, 68, 0.35);
          transition: all 0.25s;
        }
        .btn-primary-hero:hover {
          transform: translateY(-2px);
          background: var(--primary-hover);
          box-shadow: 0 8px 25px rgba(239, 68, 68, 0.45);
        }
        .btn-secondary-hero {
          padding: 1.1rem 2.2rem;
          background: transparent;
          border: 1.5px solid var(--border);
          border-radius: 12px;
          color: var(--text);
          font-weight: 800;
          font-size: 1.05rem;
          transition: all 0.25s;
        }
        .btn-secondary-hero:hover {
          background: var(--surface-light);
          border-color: var(--text-muted);
          transform: translateY(-2px);
        }

        .hero-widget-panel {
          flex: 0.9;
          display: flex;
          justify-content: center;
        }
        .widget-card {
          width: 100%;
          max-width: 440px;
          padding: 2rem;
          border-radius: 20px;
          border: 1px solid var(--glass-border);
          background: var(--glass-bg);
          backdrop-filter: blur(12px);
          box-shadow: var(--shadow-lg);
          transition: transform 0.3s;
        }
        .widget-header {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 1.25rem;
        }
        .widget-badge {
          align-self: flex-start;
          font-size: 0.68rem;
          font-weight: 800;
          background: var(--secondary);
          color: #fff;
          padding: 3px 8px;
          border-radius: 6px;
          letter-spacing: 0.5px;
        }
        .widget-card h3 {
          margin: 0;
          font-size: 1.2rem;
          font-weight: 800;
        }
        .widget-intro {
          font-size: 0.85rem;
          color: var(--text-muted);
          margin: 0 0 1rem 0;
          line-height: 1.5;
        }
        .widget-form {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }
        .widget-input {
          flex: 1;
          padding: 0.75rem 1rem;
          border-radius: 10px;
          background: var(--input-bg);
          border: 1px solid var(--border);
          color: var(--text);
          outline: none;
          font-size: 0.88rem;
        }
        .widget-input:focus {
          border-color: var(--secondary);
          background: var(--input-focus-bg);
        }
        .widget-submit {
          padding: 0.75rem 1.25rem;
          background: var(--secondary);
          color: #fff;
          border-radius: 10px;
          border: none;
          font-weight: 700;
          font-size: 0.85rem;
          cursor: pointer;
          transition: background 0.2s;
        }
        .widget-submit:hover {
          background: var(--secondary-hover);
        }
        .widget-response-box {
          min-height: 110px;
          background: rgba(0, 0, 0, 0.2);
          border-radius: 10px;
          padding: 1rem;
          border: 1px solid var(--border);
          display: flex;
          align-items: flex-start;
        }
        .typing-cursor {
          display: inline-block;
          margin-left: 2px;
          font-weight: bold;
          color: var(--secondary);
          animation: blink 0.8s infinite;
        }
        @keyframes blink {
          0%, 100% { opacity: 0; }
          50% { opacity: 1; }
        }

        .interactive-arena-section {
          padding: 2.25rem 6% 1.25rem 6%;
          position: relative;
          z-index: 2;
        }
        .section-header {
          text-align: center;
          margin-bottom: 1.5rem;
        }
        .section-title {
          font-size: 2.2rem;
          font-weight: 900;
          margin-bottom: 0.35rem;
        }
        .section-subtitle {
          color: var(--text-muted);
          font-size: 1rem;
          max-width: 600px;
          margin: 0 auto;
        }

        .arena-grid {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 1.25rem;
        }
        .arena-card {
          padding: 1.5rem;
          border-radius: 20px;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          backdrop-filter: blur(12px);
          box-shadow: var(--shadow);
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
        }
        .card-header-icon {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 0.5rem;
        }
        .card-header-icon .icon {
          font-size: 1.75rem;
        }
        .card-header-icon h3 {
          margin: 0;
          font-size: 1.3rem;
          font-weight: 850;
        }
        .card-desc {
          font-size: 0.9rem;
          color: var(--text-muted);
          margin: 0 0 1rem 0;
        }
        .input-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .input-label {
          font-size: 0.8rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--text-muted);
        }
        .selector-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0.5rem;
        }
        .selector-btn {
          padding: 0.6rem 0.5rem;
          border-radius: 10px;
          background: var(--input-bg);
          border: 1px solid var(--border);
          color: var(--text-muted);
          font-weight: 700;
          font-size: 0.8rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .selector-btn.active {
          box-shadow: 0 4px 10px rgba(59, 130, 246, 0.25);
        }
        .slider-input {
          -webkit-appearance: none;
          width: 100%;
          height: 6px;
          border-radius: 5px;
          background: var(--border);
          outline: none;
          margin: 0.5rem 0;
        }
        .slider-input::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: var(--primary);
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
          transition: transform 0.1s;
        }
        .slider-input::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }
        .slider-ticks {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          color: var(--text-muted);
          font-weight: 600;
        }
        .scholarship-badge {
          background: rgba(239, 68, 68, 0.12);
          color: var(--primary);
          padding: 2px 8px;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 800;
        }

        .fee-output-box {
          background: rgba(0,0,0,0.15);
          border-radius: 16px;
          padding: 1.25rem;
          margin-top: 1.25rem;
          border: 1px solid var(--border);
        }
        .fee-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.92rem;
          color: var(--text-muted);
          margin-bottom: 0.5rem;
        }
        .fee-row.discount {
          color: var(--primary);
          font-weight: 600;
        }
        .fee-divider {
          border: 0;
          border-top: 1px dashed var(--border);
          margin: 0.75rem 0;
        }
        .fee-row.total {
          align-items: center;
          margin-bottom: 0;
          color: var(--text);
          font-weight: 800;
        }
        .fee-net-price {
          font-size: 1.5rem;
          color: var(--secondary);
          font-weight: 900;
        }
        .month-span {
          font-size: 0.85rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        .quiz-question-box {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .quiz-question-text {
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-heading);
          line-height: 1.45;
        }
        .quiz-options-list {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }
        .quiz-option-btn {
          width: 100%;
          text-align: left;
          padding: 0.75rem 0.85rem;
          border-radius: 12px;
          border: 1px solid var(--border);
          background: var(--card-bg-alt);
          color: var(--text);
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s;
          display: flex;
          align-items: center;
          gap: 0.65rem;
        }
        .opt-letter {
          font-weight: 800;
          color: var(--text-muted);
        }
        .quiz-explanation-box {
          background: var(--surface-light);
          padding: 1rem;
          border-radius: 14px;
          border: 1px solid var(--border);
          margin-top: 0.35rem;
          animation: slide-down 0.3s ease-out;
        }
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .explanation-text {
          font-size: 0.85rem;
          color: var(--text-muted);
          line-height: 1.5;
          margin: 0;
        }

        .programs-section {
          padding: 1.25rem 6% 2.25rem 6%;
          position: relative;
          z-index: 2;
        }
        .programs-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.25rem;
        }
        .program-card {
          padding: 1.5rem 1.35rem;
          border-radius: 18px;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          backdrop-filter: blur(12px);
          box-shadow: var(--shadow);
          position: relative;
          overflow: hidden;
          transition: transform 0.3s, border-color 0.3s;
        }
        .program-card:hover {
          transform: translateY(-4px);
          border-color: rgba(255,255,255,0.15);
        }
        .card-top-accent {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
        }
        .program-title {
          font-size: 1.35rem;
          font-weight: 850;
          margin-bottom: 0.35rem;
        }
        .program-subtitle {
          font-size: 0.8rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          margin-bottom: 1rem;
        }
        .program-desc {
          font-size: 0.9rem;
          color: var(--text-muted);
          line-height: 1.5;
          margin-bottom: 1rem;
        }
        .program-bullets {
          list-style: none;
          padding: 0;
          margin: 0 0 1.25rem 0;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .program-bullets li {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-size: 0.88rem;
          font-weight: 600;
        }
        .bullet-check {
          font-weight: 900;
        }
        .program-btn {
          display: block;
          text-align: center;
          width: 100%;
          padding: 0.75rem 1rem;
          background: var(--surface-light);
          border: 1px solid var(--border);
          border-radius: 12px;
          color: var(--text);
          font-weight: 800;
          font-size: 0.9rem;
          transition: all 0.25s;
        }
        .program-btn:hover {
          background: var(--secondary);
          color: #fff;
          border-color: var(--secondary);
          box-shadow: 0 5px 15px rgba(59, 130, 246, 0.3);
        }

        .features-section {
          padding: 2.5rem 6%;
          position: relative;
          z-index: 2;
          background: linear-gradient(180deg, transparent 0%, var(--surface) 100%);
          border-top: 1px solid var(--glass-border);
          border-bottom: 1px solid var(--glass-border);
        }
        .features-layout {
          max-width: 1380px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 2.5rem;
          align-items: center;
        }
        .features-left {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        .feature-row {
          display: flex;
          gap: 1rem;
          align-items: flex-start;
        }
        .feature-icon {
          font-size: 1.5rem;
          width: 46px;
          height: 46px;
          background: var(--surface-light);
          border: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          flex-shrink: 0;
        }
        .feature-row-title {
          font-size: 1.1rem;
          font-weight: 800;
          margin-bottom: 0.25rem;
        }
        .feature-row-desc {
          color: var(--text-muted);
          font-size: 0.88rem;
          line-height: 1.45;
          margin: 0;
        }
        .image-card {
          padding: 0.4rem;
          background: rgba(255,255,255,0.02);
          border: 1px solid var(--glass-border);
          border-radius: 20px;
        }
        .features-img {
          width: 100%;
          height: auto;
          border-radius: 16px;
          object-fit: cover;
          display: block;
        }

        .footer-container {
          background: var(--background);
          padding: 3rem 6% 2rem 6%;
          position: relative;
          z-index: 2;
          border-top: 1px solid var(--border);
        }
        .footer-grid {
          max-width: 1380px;
          margin: 0 auto 2rem auto;
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr 1fr;
          gap: 2rem;
        }
        .footer-brand-col {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .footer-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 1.35rem;
          font-weight: 800;
          font-family: var(--font-poppins);
          color: var(--text-heading);
        }
        .footer-logo-img {
          width: 32px;
          height: 32px;
        }
        .footer-desc {
          color: #000000;
          font-weight: 600;
          font-size: 0.88rem;
          line-height: 1.6;
          max-width: 320px;
          margin: 0;
        }
        :root[data-theme="dark"] .footer-desc {
          color: #cbd5e1;
        }
        :root[data-theme="light"] .footer-desc {
          color: #000000;
        }
        @media (prefers-color-scheme: dark) {
          :root:not([data-theme="light"]) .footer-desc {
            color: #cbd5e1;
          }
        }
        .social-links {
          display: flex;
          gap: 1rem;
          margin-top: 0.5rem;
        }
        .social-icon {
          color: var(--text-muted);
          transition: color 0.2s, transform 0.2s;
        }
        .social-icon:hover {
          color: var(--primary);
          transform: translateY(-2px);
        }
        .footer-links-col h4 {
          color: var(--text-heading);
          font-size: 1.05rem;
          font-weight: 800;
          margin-bottom: 1.5rem;
        }
        .footer-links-col ul {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          color: var(--text-heading) !important;
          font-weight: 700;
          font-size: 0.88rem;
        }
        .footer-links-col ul li,
        .footer-link,
        .contact-col a {
          color: var(--text-heading) !important;
          font-weight: 700;
          text-decoration: none;
          transition: color 0.2s;
        }
        .footer-link:hover,
        .contact-col a:hover {
          color: var(--primary) !important;
        }
        .footer-bottom {
          border-top: 1px solid var(--border);
          padding-top: 2.5rem;
          text-align: center;
          color: var(--text-muted);
          font-size: 0.85rem;
          font-weight: 600;
        }

        /* 3D Animations & Tilts classes */
        .stat-3d-card:hover {
          transform: translateY(-8px) rotateX(8deg) rotateY(-8deg) translateZ(10px) !important;
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1), 0 0 20px var(--card-shadow-color) !important;
          border-color: var(--card-accent) !important;
        }

        .features-img-tilt:hover {
          transform: perspective(1000px) rotateX(-5deg) rotateY(5deg) translateY(-5px);
          box-shadow: 0 15px 35px rgba(37, 99, 235, 0.15) !important;
        }

        .feature-card-tilt:hover {
          transform: translateY(-3px) scale(1.02);
          border-color: var(--primary) !important;
          background: rgba(239, 68, 68, 0.02) !important;
          box-shadow: 0 10px 25px rgba(239, 68, 68, 0.04) !important;
        }

        @media (max-width: 1024px) {
          .hero-section {
            flex-direction: column;
            text-align: center;
            gap: 3rem;
            padding-top: 4rem;
          }
          .hero-content { animation: slideUp3D 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; opacity: 0; transform-origin: bottom center; 
            align-items: center;
          }
          .hero-title {
            font-size: 3.2rem;
          }
          .hero-subtitle {
            max-width: 100%;
          }
          .hero-cta-buttons {
            justify-content: center;
          }
          .arena-grid {
            grid-template-columns: 1fr;
            gap: 2.5rem;
          }
          .programs-grid {
            grid-template-columns: 1fr 1fr;
          }
          .features-layout {
            grid-template-columns: 1fr !important;
            gap: 3rem;
          }
          .mobile-app-section .section-container {
            grid-template-columns: 1fr !important;
            gap: 3rem !important;
            text-align: center !important;
          }
          .mobile-app-content {
            align-items: center !important;
          }
          .mobile-app-content ul {
            align-items: flex-start !important;
            margin: 0.5rem auto !important;
          }
          .footer-grid {
            grid-template-columns: 1fr 1fr;
            gap: 3rem;
          }
        }

        @media (max-width: 768px) {
          .vrsa-hero-container {
            padding-top: 5.5rem !important;
          }
          .vrsa-top-badge {
            margin-top: 0.5rem !important;
          }
          .navbar-links {
            display: none;
          }
          .hero-title {
            font-size: 2.5rem;
          }
          .programs-grid {
            grid-template-columns: 1fr;
          }
          .footer-grid {
            grid-template-columns: 1fr;
            gap: 2.5rem;
          }
        }

        /* ── Report Bug Floating Button & Modal ── */
        .report-fab {
          position: fixed;
          bottom: 0.75rem;
          right: 0.75rem;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: var(--hp-gradient-btn);
          color: white;
          font-size: 1.15rem;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: var(--shadow);
          z-index: 1000;
          transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.3s;
          border: 2px solid var(--glass-border);
        }
        .report-fab:hover {
          transform: scale(1.1) translateY(-3px);
          box-shadow: var(--shadow-lg);
        }

        .report-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.85);
          backdrop-filter: blur(12px);
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }
        .report-modal {
          width: 100%;
          max-width: 450px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 20px;
          padding: 2.5rem;
          box-shadow: 0 20px 50px rgba(0,0,0,0.5);
          position: relative;
          color: var(--text);
        }
      `}</style>
      {/* Report Bug Floating Action Button */}
      <button 
        className="report-fab" 
        onClick={() => setShowReportBugModal(true)}
        title="Report Bug or Suggestion"
      >
        🐞
      </button>

      {/* Report Bug Modal */}
      {showReportBugModal && (
        <div className="report-modal-overlay" onClick={() => setShowReportBugModal(false)}>
          <div className="report-modal animate-scale-up" onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowReportBugModal(false)} style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--primary)', fontWeight: 800 }}>Report a Bug / Suggestion</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Found an issue or have an idea to improve the platform? Let our admins know!</p>
            
            {reportSuccess ? (
              <div style={{ padding: '2rem', textAlign: 'center', background: 'var(--hp-badge-bg)', border: '1px solid var(--hp-badge-border)', borderRadius: '12px', color: 'var(--primary)' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
                <h3 style={{ margin: 0, fontWeight: 700 }}>Thank you!</h3>
                <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>Your report has been sent directly to the administrative team.</p>
                <button onClick={() => { setShowReportBugModal(false); setReportSuccess(false); setReportTitle(''); setReportMessage(''); setReportEmail(''); setReportScreenshot(null); }} className="btn-primary" style={{ marginTop: '1.5rem', width: '100%', background: 'var(--hp-gradient-btn)' }}>Close</button>
              </div>
            ) : (
              <form onSubmit={async (e) => {
                e.preventDefault();
                setReportLoading(true);
                try {
                  await fetch('/api/reports', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      title: reportTitle,
                      message: reportMessage,
                      email: reportEmail,
                      screenshot: reportScreenshot,
                      isBugReport: true
                    })
                  });
                  setReportSuccess(true);
                } catch(err) {
                  alert("Failed to submit report. Try again later.");
                }
                setReportLoading(false);
              }} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div>
                  <label className="input-label" style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.85rem' }}>Subject / Title</label>
                  <input type="text" required value={reportTitle} onChange={e => setReportTitle(e.target.value)} className="modal-input" placeholder="e.g. Broken link on homepage" style={{ width: '100%' }} />
                </div>
                <div>
                  <label className="input-label" style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.85rem' }}>Your Email (Optional)</label>
                  <input type="email" value={reportEmail} onChange={e => setReportEmail(e.target.value)} className="modal-input" placeholder="e.g. yourname@gmail.com" style={{ width: '100%' }} />
                </div>
                <div>
                  <label className="input-label" style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.85rem' }}>Attach Screenshot (Optional)</label>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file.size > 2 * 1024 * 1024) {
                          alert("⚠️ Image size exceeds 2 MB.");
                          e.target.value = '';
                          return;
                        }
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          const img = new window.Image();
                          img.onload = () => {
                            const canvas = document.createElement('canvas');
                            const ctx = canvas.getContext('2d');
                            if (!ctx) return;
                            const MAX_WIDTH = 800;
                            let width = img.width;
                            let height = img.height;
                            if (width > MAX_WIDTH) {
                              height *= MAX_WIDTH / width;
                              width = MAX_WIDTH;
                            }
                            canvas.width = width;
                            canvas.height = height;
                            ctx.drawImage(img, 0, 0, width, height);
                            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.65);
                            setReportScreenshot(compressedDataUrl);
                          };
                          img.src = event.target?.result as string;
                        };
                        reader.readAsDataURL(file);
                      }
                    }} 
                    style={{ width: '100%', fontSize: '0.8rem', color: 'var(--text-muted)' }} 
                  />
                  {reportScreenshot && (
                    <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <img src={reportScreenshot} alt="Preview" style={{ width: '50px', height: 'auto', borderRadius: '4px', border: '1px solid var(--border)' }} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>✓ Attached</span>
                      <button type="button" onClick={() => setReportScreenshot(null)} style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.75rem', padding: 0 }}>Remove</button>
                    </div>
                  )}
                </div>
                <div>
                  <label className="input-label" style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.85rem' }}>Description</label>
                  <textarea required value={reportMessage} onChange={e => setReportMessage(e.target.value)} className="modal-input" placeholder="Describe the bug in detail..." rows={4} style={{ width: '100%', resize: 'none' }}></textarea>
                </div>
                <button type="submit" disabled={reportLoading} className="btn-primary" style={{ marginTop: '0.5rem', padding: '0.85rem', background: 'var(--hp-gradient-btn)', color: '#ffffff' }}>
                  {reportLoading ? 'Sending...' : 'Submit Report 🚀'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ST Guru Ji Subscription Modal (Triggered after 3 free doubts) */}
      {showSubscriptionModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.25rem',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          <div style={{
            background: 'var(--card-bg)',
            border: '1.5px solid var(--border)',
            borderRadius: '24px',
            maxWidth: '540px',
            width: '100%',
            padding: '2rem 1.75rem',
            position: 'relative',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.45)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
            animation: 'scaleUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
          }}>
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setShowSubscriptionModal(false)}
              aria-label="Close modal"
              style={{
                position: 'absolute',
                top: '1.1rem',
                right: '1.1rem',
                background: 'var(--surface-light)',
                border: '1px solid var(--border)',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                fontSize: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--text-muted)',
                transition: 'all 0.2s ease'
              }}
            >
              ✕
            </button>

            {/* Badge & Title */}
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.35)', color: '#ef4444', fontSize: '0.78rem', fontWeight: 800, padding: '4px 12px', borderRadius: '20px', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                🔒 3 Free Doubts Limit Reached
              </div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-heading)', margin: '0 0 0.4rem 0', lineHeight: 1.3 }}>
                Get Subscription to Ask More Doubts & Access Premium ST Guru Ji!
              </h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                Aapke 3 free trial doubts poore ho chuke hain. Unlimited 24/7 AI doubts solve karne aur premium learning access ke liye Sudhir Tutorials ka subscription join karein:
              </p>
            </div>

            {/* Feature List */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.65rem' }}>
              <div style={{ padding: '0.75rem 0.9rem', background: 'var(--surface-light)', borderRadius: '12px', border: '1px solid var(--border)', fontSize: '0.84rem', color: 'var(--text)' }}>
                ✨ <strong>Unlimited 24/7 Doubts</strong> — Instant answers anytime
              </div>
              <div style={{ padding: '0.75rem 0.9rem', background: 'var(--surface-light)', borderRadius: '12px', border: '1px solid var(--border)', fontSize: '0.84rem', color: 'var(--text)' }}>
                📸 <strong>Photo & Notes Scanner</strong> — Upload textbook questions
              </div>
              <div style={{ padding: '0.75rem 0.9rem', background: 'var(--surface-light)', borderRadius: '12px', border: '1px solid var(--border)', fontSize: '0.84rem', color: 'var(--text)' }}>
                🔊 <strong>Sudhir Sir Voice Audio</strong> — Human voice audio solutions
              </div>
              <div style={{ padding: '0.75rem 0.9rem', background: 'var(--surface-light)', borderRadius: '12px', border: '1px solid var(--border)', fontSize: '0.84rem', color: 'var(--text)' }}>
                🎯 <strong>JEE / NEET Test Series</strong> — Chapter-wise mock tests
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.35rem' }}>
              <Link
                href="/admissions"
                onClick={() => setShowSubscriptionModal(false)}
                className="btn-primary"
                style={{
                  padding: '0.9rem 1.4rem',
                  fontSize: '0.96rem',
                  fontWeight: 800,
                  borderRadius: '14px',
                  textDecoration: 'none',
                  background: 'var(--hp-gradient-btn)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)'
                }}
              >
                🚀 Get Subscription / Enroll Now →
              </Link>
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <Link
                  href="#storefront"
                  onClick={() => setShowSubscriptionModal(false)}
                  style={{
                    flex: 1,
                    padding: '0.75rem 1rem',
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    borderRadius: '12px',
                    textDecoration: 'none',
                    border: '1.5px solid var(--border)',
                    background: 'var(--surface-light)',
                    color: 'var(--text)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    textAlign: 'center'
                  }}
                >
                  🛒 View Store Packages
                </Link>
                <Link
                  href="/login"
                  onClick={() => setShowSubscriptionModal(false)}
                  style={{
                    flex: 1,
                    padding: '0.75rem 1rem',
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    borderRadius: '12px',
                    textDecoration: 'none',
                    background: 'rgba(37, 99, 235, 0.1)',
                    border: '1px solid rgba(37, 99, 235, 0.25)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    textAlign: 'center'
                  }}
                >
                  Student Login →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}
