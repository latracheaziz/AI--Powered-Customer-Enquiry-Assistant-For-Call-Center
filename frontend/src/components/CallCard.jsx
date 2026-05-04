import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, 
  MessageSquare, 
  ChevronDown, 
  ChevronUp, 
  Brain,
  Lightbulb,
  Clock,
  PlayCircle,
  ThumbsUp,
  AlertTriangle
} from "lucide-react";
import StarRating from "./StarRating";

export default function CallCard({ call }) {
  const [expanded, setExpanded] = useState(false);

  // Derived visually
  const aiScore = call.rating * 20;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass-card overflow-hidden hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300"
      style={{
        border: "1px solid var(--glass-border)",
        background: "var(--surface)",
      }}
    >
      {/* ─── Header Summary ─── */}
      <div 
        className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-brand-500/10 flex items-center justify-center flex-shrink-0">
             <MessageSquare className="w-5 h-5 text-brand-500" />
          </div>
          <div>
            <div className="flex items-center gap-3 mb-1">
               <h3 className="font-bold text-[15px]" style={{ color: "var(--text-primary)" }}>
                 Call with {call.visitor_name || "Customer"}
               </h3>
               <span className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded bg-surface-200" style={{ color: "var(--text-secondary)" }}>
                 <Clock className="w-3 h-3" /> {call.duration || "N/A"}
               </span>
            </div>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {new Date(call.created_at).toLocaleString()} • ID: {call.id}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-6 md:w-auto w-full mt-2 md:mt-0">
          {/* AI Score Badge */}
          <div className="flex flex-col items-center">
             <span className="text-[10px] uppercase font-bold tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>AI Score</span>
             <div className="flex items-baseline gap-1">
               <span className="text-lg font-black" style={{ color: aiScore >= 80 ? "#10b981" : aiScore >= 50 ? "#f59e0b" : "#ef4444" }}>
                 {aiScore}
               </span>
               <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>/100</span>
             </div>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <StarRating rating={call.rating} size={15} />
            <button className="text-brand-500 hover:text-brand-600 transition-colors">
               {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* ─── Expanded Details ─── */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden border-t"
            style={{ borderColor: "var(--glass-border)", background: "var(--surface-50)" }}
          >
            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
               
               {/* Left: Transcript & Audio */}
               <div className="space-y-4">
                  <div className="flex items-center justify-between">
                     <h4 className="flex items-center gap-2 font-semibold text-sm uppercase tracking-wide" style={{ color: "var(--text-secondary)" }}>
                        <FileText className="w-4 h-4" /> Clean Transcript
                     </h4>
                     {call.audio_path && (
                       <button className="flex items-center gap-1.5 text-xs font-medium text-brand-500 bg-brand-500/10 px-3 py-1.5 rounded-full hover:bg-brand-500/20 transition-colors">
                           <PlayCircle className="w-3.5 h-3.5" /> Listen
                       </button>
                     )}
                  </div>
                  
                  <div className="bg-black/5 dark:bg-white/5 p-4 rounded-xl max-h-[400px] overflow-y-auto text-sm leading-relaxed whitespace-pre-wrap !text-black" style={{ border: "1px solid var(--border-subtle)" }}>
                     {call.transcript}
                  </div>
               </div>

               {/* Right: AI Insights */}
               <div className="space-y-6">
                  {/* AI Explanation */}
                  <div className="space-y-3">
                     <h4 className="flex items-center gap-2 font-semibold text-sm uppercase tracking-wide text-brand-600">
                        <Brain className="w-4 h-4" /> Why this rating?
                     </h4>
                     <p className="text-sm leading-relaxed p-4 rounded-xl bg-brand-500/5 !text-black" style={{ border: "1px solid rgba(99,102,241,0.15)" }}>
                        {call.explanation}
                     </p>
                  </div>

                  {/* Strengths & Weaknesses */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div className="space-y-3">
                        <h4 className="flex items-center gap-2 font-semibold text-xs uppercase tracking-wide text-green-500">
                           <ThumbsUp className="w-3.5 h-3.5" /> Strengths
                        </h4>
                        <ul className="space-y-1.5">
                           {call.strengths?.length > 0 ? (
                             call.strengths.map((str, idx) => (
                               <li key={idx} className="flex flex-col text-xs bg-green-500/5 p-2 rounded-md !text-black" style={{ border: "1px solid rgba(34,197,94,0.15)" }}>
                                  {str}
                               </li>
                             ))
                           ) : <span className="text-xs" style={{ color: "var(--text-muted)" }}>None detected.</span>}
                        </ul>
                     </div>
                     <div className="space-y-3">
                        <h4 className="flex items-center gap-2 font-semibold text-xs uppercase tracking-wide text-red-500">
                           <AlertTriangle className="w-3.5 h-3.5" /> Weaknesses
                        </h4>
                        <ul className="space-y-1.5">
                           {call.weaknesses?.length > 0 ? (
                             call.weaknesses.map((weak, idx) => (
                               <li key={idx} className="flex flex-col text-xs bg-red-500/5 p-2 rounded-md !text-black" style={{ border: "1px solid rgba(239,68,68,0.15)" }}>
                                  {weak}
                               </li>
                             ))
                           ) : <span className="text-xs" style={{ color: "var(--text-muted)" }}>None detected.</span>}
                        </ul>
                     </div>
                  </div>

                  {/* AI Suggestions */}
                  <div className="space-y-3">
                     <h4 className="flex items-center gap-2 font-semibold text-sm uppercase tracking-wide text-amber-500">
                        <Lightbulb className="w-4 h-4" /> Suggested Improvements
                     </h4>
                     <ul className="space-y-2">
                        {call.suggestions?.length > 0 ? (
                          call.suggestions.map((sug, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm bg-amber-500/5 p-3 rounded-lg !text-black" style={{ border: "1px solid rgba(245,158,11,0.15)" }}>
                               <span className="text-amber-500 font-bold mt-0.5">•</span>
                               {sug}
                            </li>
                          ))
                        ) : <span className="text-xs" style={{ color: "var(--text-muted)" }}>No suggestions available.</span>}
                     </ul>
                  </div>
               </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
