import { Loader2, Mic } from 'lucide-react';
import './SquareSTT.css';

export default function SquareSTT({ lastCall }) {
  if (!lastCall) {
    return (
      <div className="stt-square-container">
         <div className="stt-square">
             <div className="stt-square-content centered">
                  <div className="stt-empty-state">
                    <Mic className="w-10 h-10 mb-4 opacity-50 text-[var(--color-brand)]" />
                    <p>No call records found.</p>
                    <span className="text-xs text-muted">Upload a call to see AI Transcription here.</span>
                  </div>
             </div>
         </div>
      </div>
    )
  }

  return (
    <div className="stt-square-container">
      <div className="stt-square">
        <div className="stt-square-content">
          <div className="stt-header">
            {lastCall.status === 'Completed' ? 'Last Call Transcript' : 'Processing Audio...'}
            <span className="text-xs font-normal text-[var(--text-muted)] ml-auto">
              ID: #{lastCall.id}
            </span>
          </div>
          <div className="stt-body">
            {lastCall.status === 'Completed' ? (
              <div className="stt-message active client">
                {lastCall.transcript ? lastCall.transcript : "No transcript available for this call."}
              </div>
            ) : lastCall.status === 'Failed' ? (
               <div className="stt-message active text-danger text-center w-full mt-10">
                 Analysis Failed. No transcript available.
               </div>
            ) : (
               <div className="stt-message active text-warning text-center w-full mt-10 flex flex-col items-center">
                 <Loader2 className="w-6 h-6 animate-spin mb-3"/>
                 AI is generating the transcript...
               </div>
            )}
          </div>
        </div>
      </div>
      <div className="stt-glow" />
    </div>
  );
}
