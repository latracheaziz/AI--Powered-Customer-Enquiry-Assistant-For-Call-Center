/**
 * Login page — AI-Powered Customer Enquiry Assistant For Call Center
 *
 * Premium interactive dark login with:
 *  - Animated floating particles (canvas)
 *  - Typewriter headline
 *  - Pulsing AI orb icon
 *  - Glassmorphism card with neon focus rings
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Headphones,
  Mail,
  Lock,
  LogIn,
  AlertCircle,
  Loader2,
  Sparkles,
  Radio,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

/* ─── Typewriter hook ──────────────────────────────────────────────────── */
function useTypewriter(text, speed = 55, startDelay = 400) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed("");
    setDone(false);
    let i = 0;
    const timeout = setTimeout(() => {
      const id = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) {
          clearInterval(id);
          setDone(true);
        }
      }, speed);
      return () => clearInterval(id);
    }, startDelay);
    return () => clearTimeout(timeout);
  }, [text, speed, startDelay]);

  return { displayed, done };
}

/* ─── Particle canvas ──────────────────────────────────────────────────── */
function ParticleCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const COUNT = 55;
    const particles = Array.from({ length: COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.8 + 0.4,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      alpha: Math.random() * 0.5 + 0.15,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      /* connection lines */
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(99,102,241,${0.12 * (1 - dist / 130)})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      /* dots */
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(139,92,246,${p.alpha})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}

/* ─── Pulsing orb ──────────────────────────────────────────────────────── */
function AiOrb() {
  return (
    <div className="relative flex items-center justify-center mb-6">
      {/* outer glow rings */}
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: 56 + i * 22,
            height: 56 + i * 22,
            border: `1px solid rgba(99,102,241,${0.25 - i * 0.06})`,
          }}
          animate={{ scale: [1, 1.12, 1], opacity: [0.6, 0.2, 0.6] }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            delay: i * 0.5,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* core */}
      <motion.div
        animate={{ boxShadow: [
          "0 0 18px 4px rgba(99,102,241,0.45)",
          "0 0 36px 12px rgba(139,92,246,0.6)",
          "0 0 18px 4px rgba(99,102,241,0.45)",
        ]}}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        style={{
          width: 64,
          height: 64,
          borderRadius: 20,
          background: "linear-gradient(135deg,#6366f1 0%,#8b5cf6 60%,#a78bfa 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          zIndex: 1,
        }}
      >
        <Headphones className="w-8 h-8 text-white" strokeWidth={1.8} />
      </motion.div>
    </div>
  );
}

/* ─── Live status badge ────────────────────────────────────────────────── */
function LiveBadge() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.6 }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "3px 10px",
        borderRadius: 999,
        background: "rgba(16,185,129,0.12)",
        border: "1px solid rgba(16,185,129,0.3)",
        marginBottom: 12,
      }}
    >
      <motion.span
        animate={{ opacity: [1, 0.2, 1] }}
        transition={{ duration: 1.2, repeat: Infinity }}
        style={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: "#10b981",
          display: "inline-block",
        }}
      />
      <span style={{ fontSize: 11, color: "#10b981", fontWeight: 600, letterSpacing: "0.04em" }}>
        SYSTEM ONLINE
      </span>
    </motion.div>
  );
}

/* ─── Main page ────────────────────────────────────────────────────────── */
export default function LoginPage() {
  const { login, loading, error, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [focused, setFocused] = useState(null);

  const TITLE = "AI-Powered Customer Enquiry Assistant";
  const SUBTITLE = "Call Center Portal";
  const { displayed, done } = useTypewriter(TITLE, 48, 300);

  useEffect(() => {
    if (isAuthenticated && !loading) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    try {
      await login(email.trim(), password.trim());
      navigate("/dashboard", { replace: true });
    } catch {
      // Error handled in AuthContext
    }
  };

  /* input wrapper style */
  const inputWrap = (field) => ({
    position: "relative",
    display: "flex",
    alignItems: "center",
    borderRadius: 14,
    transition: "all 0.25s",
    background: "rgba(255,255,255,0.04)",
    border:
      focused === field
        ? "1px solid rgba(139,92,246,0.7)"
        : "1px solid rgba(255,255,255,0.08)",
    boxShadow:
      focused === field
        ? "0 0 0 3px rgba(139,92,246,0.15), 0 0 20px rgba(139,92,246,0.1)"
        : "none",
  });

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        background: "#06060f",
        position: "relative",
        overflow: "hidden",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Particles */}
      <ParticleCanvas />

      {/* Radial glow */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 700px 500px at 50% 45%, rgba(99,102,241,0.1), transparent)",
          zIndex: 1,
        }}
      />
      <div
        style={{
          position: "fixed",
          bottom: "-10%",
          left: "50%",
          transform: "translateX(-50%)",
          width: 500,
          height: 200,
          borderRadius: "50%",
          background: "rgba(139,92,246,0.06)",
          filter: "blur(60px)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          maxWidth: 440,
        }}
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBottom: 28,
          }}
        >
          <LiveBadge />
          <AiOrb />

          {/* Typewriter title */}
          <h1
            style={{
              fontSize: "1.35rem",
              fontWeight: 800,
              textAlign: "center",
              lineHeight: 1.3,
              letterSpacing: "-0.02em",
              background: "linear-gradient(135deg,#e0e7ff 0%,#a78bfa 50%,#818cf8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              minHeight: "2.8rem",
              margin: "0 0 4px",
            }}
          >
            {displayed}
            {!done && (
              <motion.span
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.55, repeat: Infinity }}
                style={{ WebkitTextFillColor: "#a78bfa" }}
              >
                |
              </motion.span>
            )}
          </h1>

          {/* Sub badge */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: done ? 1 : 0 }}
            transition={{ duration: 0.5 }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              marginTop: 6,
            }}
          >
            <Radio size={12} color="#6366f1" />
            <span
              style={{
                fontSize: 12,
                color: "rgba(165,180,252,0.75)",
                fontWeight: 500,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {SUBTITLE}
            </span>
            <Sparkles size={12} color="#8b5cf6" />
          </motion.div>
        </motion.div>

        {/* Glass card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, type: "spring", stiffness: 280, damping: 28 }}
          style={{
            background: "rgba(255,255,255,0.04)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            border: "1px solid rgba(255,255,255,0.09)",
            borderRadius: 22,
            overflow: "hidden",
            boxShadow:
              "0 24px 80px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.06) inset",
          }}
        >
          {/* Top accent line */}
          <div
            style={{
              height: 3,
              background:
                "linear-gradient(90deg,transparent,#6366f1 30%,#8b5cf6 70%,transparent)",
            }}
          />

          {/* Error banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                key="err"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 20px",
                  fontSize: 13,
                  fontWeight: 500,
                  background: "rgba(239,68,68,0.1)",
                  borderBottom: "1px solid rgba(239,68,68,0.2)",
                  color: "#f87171",
                }}
              >
                <AlertCircle size={15} />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ padding: "28px 28px 24px" }}>
            {/* Email */}
            <div style={{ marginBottom: 18 }}>
              <label
                htmlFor="login-email"
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "rgba(165,180,252,0.7)",
                  marginBottom: 8,
                }}
              >
                Email Address
              </label>
              <div style={inputWrap("email")}>
                <Mail
                  size={15}
                  style={{ marginLeft: 14, color: focused === "email" ? "#a78bfa" : "rgba(148,163,184,0.5)", flexShrink: 0, transition: "color 0.2s" }}
                />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocused("email")}
                  onBlur={() => setFocused(null)}
                  autoComplete="off"
                  disabled={loading}
                  placeholder=""
                  style={{
                    flex: 1,
                    padding: "12px 14px",
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    fontSize: 14,
                    color: "#e2e8f0",
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: 24 }}>
              <label
                htmlFor="login-password"
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "rgba(165,180,252,0.7)",
                  marginBottom: 8,
                }}
              >
                Password
              </label>
              <div style={inputWrap("password")}>
                <Lock
                  size={15}
                  style={{ marginLeft: 14, color: focused === "password" ? "#a78bfa" : "rgba(148,163,184,0.5)", flexShrink: 0, transition: "color 0.2s" }}
                />
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused(null)}
                  autoComplete="new-password"
                  disabled={loading}
                  placeholder=""
                  style={{
                    flex: 1,
                    padding: "12px 14px",
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    fontSize: 14,
                    color: "#e2e8f0",
                  }}
                />
              </div>
            </div>

            {/* Submit */}
            <motion.button
              id="login-submit-btn"
              type="submit"
              disabled={loading || !email.trim() || !password.trim()}
              whileHover={
                !loading && email.trim() && password.trim()
                  ? { scale: 1.02, boxShadow: "0 0 28px rgba(99,102,241,0.5)" }
                  : {}
              }
              whileTap={
                !loading && email.trim() && password.trim()
                  ? { scale: 0.98 }
                  : {}
              }
              style={{
                width: "100%",
                padding: "13px",
                borderRadius: 14,
                border: "none",
                cursor:
                  loading || !email.trim() || !password.trim()
                    ? "not-allowed"
                    : "pointer",
                background:
                  loading || !email.trim() || !password.trim()
                    ? "rgba(99,102,241,0.3)"
                    : "linear-gradient(135deg,#6366f1 0%,#8b5cf6 100%)",
                color: "white",
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: "0.04em",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                transition: "background 0.3s",
                boxShadow:
                  !loading && email.trim() && password.trim()
                    ? "0 4px 20px rgba(99,102,241,0.35)"
                    : "none",
              }}
            >
              {loading ? (
                <>
                  <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />
                  Authenticating...
                </>
              ) : (
                <>
                  <LogIn size={16} />
                  Access Portal
                </>
              )}
            </motion.button>
          </form>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          style={{
            textAlign: "center",
            fontSize: 11,
            color: "rgba(148,163,184,0.4)",
            marginTop: 20,
            letterSpacing: "0.04em",
          }}
        >
          Secure · Encrypted · AI-Enhanced &nbsp;|&nbsp; Call Center Management System
        </motion.p>
      </motion.div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
