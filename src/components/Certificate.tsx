import React, { useRef, useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { toast } from 'sonner';
import { courseIndex } from '@/lib/course-index';


const COLOR_PROPS = [
  'color', 'backgroundColor', 'textDecorationColor', 'webkitTextStrokeColor',
  'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor',
] as const;

// html2canvas cannot parse the lab()/oklch() colors Tailwind v4 emits and throws on them,
// so rewrite every color in the cloned certificate as rgba() by painting it on a pixel.
function toRgbColors(doc: Document, root: HTMLElement) {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const toRgba = (color: string) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return `rgba(${r}, ${g}, ${b}, ${a / 255})`;
  };
  for (const el of [doc.documentElement, doc.body, root, ...root.querySelectorAll<HTMLElement>('*')]) {
    const computed = doc.defaultView!.getComputedStyle(el);
    for (const prop of COLOR_PROPS) el.style[prop] = toRgba(computed[prop]);
    el.style.boxShadow = 'none';
  }
}

export function CertificateModal({ isOpen, onClose, courseId, userName: initialName }: { isOpen: boolean, onClose: () => void, courseId: string, userName?: string }) {
  const certificateRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [userName, setUserName] = useState(initialName || '');

  const courseName = courseIndex[courseId]?.title ?? 'Course Completion';

  useEffect(() => {
    if (initialName) setUserName(initialName);
  }, [initialName, isOpen]);

  if (!isOpen) return null;

  const handleDownload = async () => {
    if (!certificateRef.current || !userName) {
      alert("Please enter your name to download the certificate.");
      return;
    }
    setIsDownloading(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);
      const canvas = await html2canvas(certificateRef.current, { scale: 2, onclone: toRgbColors });
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });
      pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width, canvas.height);
      pdf.save(`${userName.replace(/\s+/g, '_')}_Certificate.pdf`);
    } catch (err) {
      console.error("Failed to download PDF", err);
      toast.error("Could not create the PDF. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-background w-full max-w-4xl rounded-2xl border border-border shadow-2xl p-6 relative flex flex-col items-center">
        <button onClick={onClose} className="absolute right-4 top-4 text-muted-foreground hover:text-foreground bg-secondary/50 p-2 rounded-full z-10">
          <X className="size-5" />
        </button>
        
        <div className="mb-6 w-full max-w-md space-y-4">
          <h2 className="text-2xl font-bold font-display text-center">Your Certificate is Ready!</h2>
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Print Name on Certificate:</label>
            <input 
              type="text" 
              value={userName} 
              onChange={e => setUserName(e.target.value)} 
              className="w-full p-3 rounded-lg bg-secondary/50 border border-border" 
              placeholder="Enter your full name" 
            />
          </div>
        </div>

        {/* Certificate Container - Landscape Aspect Ratio */}
        <div className="w-full overflow-x-auto pb-4 flex justify-center">
          <div 
            ref={certificateRef}
            className="w-[800px] h-[565px] bg-white text-slate-900 relative p-10 shrink-0 border border-slate-200 shadow-sm"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            {/* Minimalist Border */}
            <div className="absolute inset-4 border-2 border-slate-800 pointer-events-none" />
            <div className="absolute inset-5 border border-slate-300 pointer-events-none" />
            
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 relative z-10">
              
              <div className="flex flex-col items-center gap-2">
                {/* JNTU GV Logo Placeholder or image */}
                <img 
                  src="/jntugvcev.b33bb43b07b2037ab043.svg" 
                  alt="JNTU GV Logo" 
                  className="w-20 h-20 object-contain"
                  onError={(e) => {
                    // Fallback if logo doesn't exist yet
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement!.innerHTML += '<div class="w-24 h-24 rounded-full border-2 border-slate-800 flex items-center justify-center text-xs font-bold">JNTU-GV</div>';
                  }}
                />
                <h1 className="text-xl font-bold tracking-wider uppercase text-slate-800">
                  Jawaharlal Nehru Technological University<br/>Gurajada, Vizianagaram
                </h1>
              </div>

              <div className="w-16 h-[2px] bg-cyan/50" />

              <h2 className="text-4xl font-serif text-slate-900 tracking-widest uppercase">
                Certificate of Completion
              </h2>

              <p className="text-slate-600 text-base uppercase tracking-widest">
                This is to certify that
              </p>

              <div className="w-full max-w-lg border-b border-slate-400 pb-4">
                <span className="block text-4xl leading-none font-serif font-semibold text-slate-900" style={{ fontFamily: "Georgia, serif" }}>
                  {userName || "[ Your Name Here ]"}
                </span>
              </div>

              <p className="text-slate-600 text-lg max-w-2xl leading-relaxed">
                has successfully completed the Virtual Lab requirements for<br/>
                <span className="font-bold text-slate-800">{courseName}</span>
              </p>

              <div className="mt-6 flex items-start justify-between w-full px-16">
                <div className="flex flex-col items-center">
                  <div className="w-40 border-b border-slate-400 mb-2"></div>
                  <span className="text-xs text-slate-500 uppercase tracking-widest">Date</span>
                  <span className="text-sm font-medium mt-1">{new Date().toLocaleDateString()}</span>
                </div>
                
                {/* Optional signature or seal area */}
                <div className="flex flex-col items-center">
                  <div className="w-40 border-b border-slate-400 mb-2"></div>
                  <span className="text-xs text-slate-500 uppercase tracking-widest">Course Instructor</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button 
          onClick={handleDownload}
          disabled={isDownloading || !userName}
          className="mt-8 flex items-center gap-2 px-8 py-3 rounded-xl bg-cyan text-cyan-foreground font-semibold hover:bg-cyan/90 transition-colors disabled:opacity-50"
        >
          <Download className="size-5" />
          {isDownloading ? 'Generating PDF...' : 'Download Certificate'}
        </button>
      </div>
    </div>
  );
}
