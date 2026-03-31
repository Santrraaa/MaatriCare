import React, { useState } from 'react';
import { Activity, AlertOctagon, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

export default function RiskDetector() {
  const [symptoms, setSymptoms] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const assessRisk = async () => {
    if(!symptoms.trim()) return;
    setLoading(true);
    
    try {
      const res = await fetch('http://localhost:5000/api/assess-risk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptoms })
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      console.error(e);
      // Fallback mock
      setResult({
        risk_level: 'MEDIUM',
        risk_score: 5,
        detected_symptoms: ['mocked symptom'],
        recommendations: 'Unable to connect to AI engine. Please consult a doctor.'
      });
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level) => {
    if (level === 'CRITICAL') return 'text-danger';
    if (level === 'HIGH') return 'text-danger';
    if (level === 'MEDIUM') return 'text-warning';
    return 'text-success';
  };

  const getRiskBg = (level) => {
    if (level === 'CRITICAL' || level === 'HIGH') return 'var(--danger-light)';
    if (level === 'MEDIUM') return '#fef3c7'; // warming light
    return 'var(--secondary)'; // success/low light
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">ASHA Copilot</h1>
        <p className="page-subtitle">AI-supported symptom analysis and risk detection</p>
      </div>

      <div className="card mb-6">
        <label className="font-bold text-sm mb-2 block">
          Describe the patient's symptoms
        </label>
        <textarea 
          rows="4"
          placeholder="e.g., The patient has a severe headache, blurred vision, and some swelling in the hands."
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          className="mb-4"
        ></textarea>
        
        <button 
          className="btn btn-primary w-full"
          onClick={assessRisk}
          disabled={loading || !symptoms.trim()}
        >
          {loading ? 'Analyzing...' : <>Analyze Symptoms <ArrowRight size={18} /></>}
        </button>
      </div>

      {result && (
        <div className="card glass animate-fade-in" style={{ backgroundColor: getRiskBg(result.risk_level), borderLeft: `6px solid` }}>
          <div className="flex items-center gap-3 mb-4">
            {result.risk_level === 'LOW' && <CheckCircle2 size={32} className="text-success" />}
            {result.risk_level === 'MEDIUM' && <AlertTriangle size={32} className="text-warning" />}
            {(result.risk_level === 'HIGH' || result.risk_level === 'CRITICAL') && <AlertOctagon size={32} className="text-danger animate-pulse" />}
            
            <div>
              <h3 className="font-bold text-xl uppercase" style={{ color: getRiskColor(result.risk_level) }}>
                {result.risk_level} RISK
              </h3>
              <p className="text-sm opacity-80">Risk Score: {result.risk_score}/10</p>
            </div>
          </div>

          {result.detected_symptoms.length > 0 && (
            <div className="mb-4">
              <p className="font-bold text-sm mb-1">Detected Flags:</p>
              <div className="flex gap-2 flex-wrap">
                {result.detected_symptoms.map((s, i) => (
                  <span key={i} className="bg-white px-2 py-1 rounded text-xs font-bold capitalize border">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div>
             <p className="font-bold text-sm mb-1">Guidance & Next Steps:</p>
             <div className="text-sm" dangerouslySetInnerHTML={{__html: result.recommendations.replace(/\n\n/g, '<br/><br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}}></div>
          </div>
        </div>
      )}
    </div>
  );
}
