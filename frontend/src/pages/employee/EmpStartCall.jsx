import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Play, Square, Pause, Mic, Loader2, CheckCircle, PhoneCall, Upload, AlertCircle
} from 'lucide-react';
import { callsAPI } from '../../services/api';
import { useToast } from '../../components/Toast';
import { useAuth } from '../../context/AuthContext';
import UICard from '../../components/ui/UICard';

export default function EmpStartCall() {
  const [status, setStatus] = useState('IDLE'); // IDLE, RECORDING, PAUSED, UPLOADING, SUCCESS
  const [timer, setTimer] = useState(0); // in seconds
  const [callRecord, setCallRecord] = useState(null);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerIntervalRef = useRef(null);
  const fileInputRef = useRef(null);
  const timerRef = useRef(0); // mirrors `timer` state — avoids stale closure in setTimeout
  
  const { user } = useAuth();
  const { addToast } = useToast();

  const startTimer = () => {
    timerIntervalRef.current = setInterval(() => {
      timerRef.current += 1;
      setTimer(timerRef.current);
    }, 1000);
  };
  
  const stopTimer = () => {
    clearInterval(timerIntervalRef.current);
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    return () => stopTimer();
  }, []);

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      // onstop fires AFTER all ondataavailable events — safe to build the blob here
      mediaRecorder.onstop = () => {
        const finalDuration = formatTime(timerRef.current);
        uploadCall(null, finalDuration);
      };

      mediaRecorder.start(200); // collect chunks every 200ms
      setStatus('RECORDING');
      startTimer();
      
    } catch (err) {
      console.error(err);
      addToast("Microphone access denied or unavailable", "danger");
    }
  };

  const handlePauseRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.pause();
      setStatus('PAUSED');
      stopTimer();
    }
  };

  const handleResumeRecording = () => {
    if (mediaRecorderRef.current?.state === 'paused') {
      mediaRecorderRef.current.resume();
      setStatus('RECORDING');
      startTimer();
    }
  };

  const handleEndRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      stopTimer();
      setStatus('UPLOADING');
      // .stop() triggers onstop after all chunks are flushed
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const uploadCall = async (fileBlob = null, overrideDuration = null) => {
    try {
      const audioBlob = fileBlob || new Blob(audioChunksRef.current, { type: 'audio/webm' });
      const formData = new FormData();
      formData.append('file', audioBlob, fileBlob ? fileBlob.name : 'call_recording.webm');
      formData.append('duration', overrideDuration || formatTime(timer));
      // Link call to this employee
      formData.append('employee_id', user?.id || ""); 

      // Send to server
      const { data } = await callsAPI.analyzeAudio(formData);
      setCallRecord(data);
      setStatus('SUCCESS');
      addToast("File uploaded & AI analysis started!", "success");
    } catch (err) {
      console.error("Upload error:", err);
      const serverMsg = err?.response?.data?.detail || err?.message || "Unknown error";
      addToast(`Upload failed: ${serverMsg}`, "danger");
      setStatus('IDLE');
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Accept any audio MIME type OR common audio/video extensions
    const audioExtensions = ['.mp3', '.wav', '.m4a', '.ogg', '.flac', '.webm', '.aac', '.wma', '.mp4', '.mkv', '.avi'];
    const hasAudioMime = file.type.startsWith('audio/') || file.type.startsWith('video/');
    const hasAudioExt = audioExtensions.some(ext => file.name.toLowerCase().endsWith(ext));

    if (!hasAudioMime && !hasAudioExt) {
      addToast("Please upload a valid audio file (.mp3, .wav, .m4a, .ogg, .webm, etc.)", "warning");
      return;
    }

    setStatus('UPLOADING');
    // For uploaded files, we don't know duration exactly
    uploadCall(file, "Uploaded");
  };

  const resetCall = () => {
    setStatus('IDLE');
    setTimer(0);
    timerRef.current = 0;
    setCallRecord(null);
    audioChunksRef.current = [];
  };

  // ─── Polling for AI Results ──────────────────────────────
  useEffect(() => {
    let pollInterval;
    if (status === 'SUCCESS' && callRecord?.id && callRecord?.status === 'Pending') {
      pollInterval = setInterval(async () => {
        try {
          const { data } = await callsAPI.getCallById(callRecord.id);
          if (data.status === 'Completed' || data.status === 'Failed') {
            setCallRecord(data);
            clearInterval(pollInterval);
          }
        } catch (err) {
          console.error("Polling error", err);
        }
      }, 3000);
    }
    return () => clearInterval(pollInterval);
  }, [status, callRecord]);

  // ─── Render Components ────────────────────────────────────
  return (
    <div className="flex-1 px-8 py-6 w-full">
      <div className="page-header animate-fade-in mb-8">
        <div>
          <h1>Live Call Interface</h1>
          <p>Record your customer interactions. AI will automatically evaluate them upon completion.</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto">
        <UICard padding={true}>
          <div className="flex flex-col items-center py-10">
            {/* Status Indicator */}
            <div className="mb-6 h-8 flex items-center justify-center">
              {status === 'IDLE' && <span className="text-[var(--text-muted)] font-medium">Ready when you are...</span>}
              {status === 'RECORDING' && <span className="text-danger font-bold flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-danger animate-pulse" /> Recording Live</span>}
              {status === 'PAUSED' && <span className="text-warning font-bold">Paused</span>}
              {status === 'UPLOADING' && <span className="text-brand-500 font-bold flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin"/> Processing & Uploading...</span>}
              {status === 'SUCCESS' && (
                <span className={`font-bold flex items-center gap-2 ${
                  callRecord?.status === 'Completed' ? 'text-success' : 
                  callRecord?.status === 'Failed' ? 'text-danger' : 'text-warning'}`}>
                  {callRecord?.status === 'Completed' ? <CheckCircle className="w-5 h-5"/> : 
                   callRecord?.status === 'Failed' ? <AlertCircle className="w-5 h-5"/> : 
                   <Loader2 className="w-4 h-4 animate-spin"/>}
                  {callRecord?.status === 'Completed' ? 'Analysis Complete' : 
                   callRecord?.status === 'Failed' ? 'Analysis Failed' : 'AI Processing...'}
                </span>
              )}
            </div>

            {/* Visualizer / Timer Circle */}
            <motion.div 
              animate={{ 
                scale: status === 'RECORDING' ? [1, 1.05, 1] : 1,
                boxShadow: status === 'RECORDING' 
                  ? '0 0 40px rgba(239, 68, 68, 0.4)' 
                  : (status === 'PAUSED' ? '0 0 20px rgba(245, 158, 11, 0.2)' : '0 0 0px transparent')
              }}
              transition={{ repeat: status === 'RECORDING' ? Infinity : 0, duration: 1.5 }}
              className="w-48 h-48 rounded-full border-4 flex flex-col items-center justify-center mb-10 transition-colors duration-500 relative"
              style={{
                borderColor: status === 'RECORDING' ? 'var(--color-danger)' : 
                             status === 'PAUSED' ? 'var(--color-warning)' : 
                             status === 'SUCCESS' ? (callRecord?.status === 'Completed' ? 'var(--color-success)' : callRecord?.status === 'Failed' ? 'var(--color-danger)' : 'var(--color-warning)') : 'var(--border-color)',
                background: 'var(--glass-bg)'
              }}
            >
              {status === 'SUCCESS' ? (
                 <PhoneCall className={`w-12 h-12 opacity-80 ${callRecord?.status === 'Completed' ? 'text-success' : callRecord?.status === 'Failed' ? 'text-danger' : 'text-warning'}`} />
              ) : (
                <>
                  <Mic className={`w-10 h-10 mb-2 ${status === 'RECORDING' ? 'text-danger' : 'text-[var(--text-tertiary)]'}`} />
                  <div className="text-3xl font-mono tracking-wider font-bold text-[var(--text-primary)]">
                    {formatTime(timer)}
                  </div>
                </>
              )}
            </motion.div>

            {/* Controls & Results */}
            <div className="w-full max-w-md">
              {status === 'IDLE' && (
                <div className="flex gap-4 justify-center">
                  <button onClick={handleStartRecording} className="btn-primary px-8 rounded-full shadow-[var(--glow-primary)]">
                    <Play className="w-5 h-5" /> Start New Call
                  </button>
                  <button onClick={() => fileInputRef.current?.click()} className="btn-secondary px-8 rounded-full border-[var(--border-subtle)]">
                    <Upload className="w-5 h-5" /> Upload Audio
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="audio/*,video/*,.mp3,.wav,.m4a,.ogg,.flac,.webm,.aac,.wma,.mp4"
                    onChange={handleFileChange}
                  />
                </div>
              )}

              {(status === 'RECORDING' || status === 'PAUSED') && (
                <div className="flex gap-4 justify-center">
                  {status === 'RECORDING' ? (
                    <button onClick={handlePauseRecording} className="btn-secondary px-6 rounded-full border-[var(--color-warning)] text-warning hover:bg-[var(--color-warning-light)]">
                      <Pause className="w-5 h-5" /> Pause
                    </button>
                  ) : (
                    <button onClick={handleResumeRecording} className="btn-primary shadow-[var(--glow-primary)] px-6 rounded-full">
                      <Play className="w-5 h-5" /> Resume
                    </button>
                  )}
                  <button onClick={handleEndRecording} className="btn-primary bg-danger hover:bg-red-600 shadow-[var(--glow-danger)] px-8 rounded-full">
                    <Square className="w-5 h-5" /> End Call
                  </button>
                </div>
              )}

              {status === 'UPLOADING' && (
                <div className="flex justify-center">
                  <button disabled className="btn-secondary px-8 rounded-full opacity-60 cursor-not-allowed">
                    <Loader2 className="w-5 h-5 animate-spin" /> Finalizing...
                  </button>
                </div>
              )}

              {status === 'SUCCESS' && (
                <div className="flex flex-col items-center gap-6 w-full animate-fade-in">
                  <div className={`w-full rounded-2xl p-5 border ${
                    callRecord?.status === 'Completed' 
                      ? 'bg-[var(--color-success-light)] border-[var(--color-success)]' 
                      : callRecord?.status === 'Failed'
                      ? 'bg-red-500/5 border-red-500/20'
                      : 'bg-brand-500/5 border-brand-500/20'
                  }`}>
                    {callRecord?.status === 'Completed' ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">AI Rating</span>
                          <span className="text-lg font-bold text-success">{callRecord.rating}/5 Stars</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[var(--text-primary)] leading-relaxed">
                            {callRecord.explanation}
                          </p>
                        </div>
                        {callRecord.strengths && callRecord.strengths.length > 0 && (
                          <div className="pt-2">
                             <span className="text-[10px] font-bold text-brand-500 uppercase">Key Strengths</span>
                             <ul className="mt-1 space-y-1">
                                {callRecord.strengths.map((s, i) => (
                                  <li key={i} className="text-xs text-[var(--text-secondary)] flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-success mt-1.5" /> {s}
                                  </li>
                                ))}
                             </ul>
                          </div>
                        )}
                      </div>
                    ) : callRecord?.status === 'Failed' ? (
                      <div className="text-center py-4">
                        <p className="text-sm font-semibold text-danger mb-1">
                          Failed to Analyze Audio
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          There was an error processing the transcript or the audio was unclear.
                        </p>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-sm font-semibold text-[var(--text-primary)] mb-1">
                          Analyzing Audio...
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          Our AI is reading your call to find insights.
                        </p>
                      </div>
                    )}
                  </div>
                  <button onClick={resetCall} className="btn-primary px-8 rounded-full shadow-[var(--glow-primary)]">
                    <Play className="w-5 h-5" /> Start Another Call
                  </button>
                </div>
              )}
            </div>
          </div>
        </UICard>
      </div>
    </div>
  );
}
