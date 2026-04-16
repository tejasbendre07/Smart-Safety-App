import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, ShieldAlert, XCircle, Mic, MicOff, MapPin, Video, EyeOff } from 'lucide-react';

export default function SOSInterface({ safetyState }) {
  const {
    isEmergency,
    triggerEmergency,
    cancelEmergency,
    locationObj,
    isListening,
    startListening,
    stopListening,
    isRecording,
  } = safetyState;

  const handleCall = () => {
    window.location.href = 'tel:911'; // Can be customized per region or contact
  };

  return (
    <div className={`panel ${isEmergency ? 'danger-panel pulse' : ''}`}>
      <motion.div layout>
        {isEmergency ? (
          <h2 style={{ color: 'var(--danger-color)' }}>EMERGENCY ACTIVE</h2>
        ) : (
          <h2>Safety Dashboard</h2>
        )}
      </motion.div>

      <div className="status-grid">
        <div className="status-card">
          {isEmergency ? (
            <MapPin className="status-icon icon-danger" />
          ) : (
            <MapPin className={`status-icon ${locationObj ? 'icon-success' : 'icon-neutral'}`} />
          )}
          <span className="status-text">
            {locationObj ? `${locationObj.lat.toFixed(4)}, ${locationObj.lng.toFixed(4)}` : 'GPS Ready'}
          </span>
        </div>

        <div className="status-card" onClick={isListening ? stopListening : startListening} style={{ cursor: 'pointer' }}>
          {isListening ? (
             <Mic className="status-icon icon-success" />
          ) : (
             <MicOff className="status-icon icon-neutral" />
          )}
          <span className="status-text">
            {isListening ? 'Voice Active ("Help Me")' : 'Tap to Enable Mic'}
          </span>
        </div>

        {isRecording && (
          <div className="status-card" style={{ gridColumn: 'span 2', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <Video className="status-icon icon-danger " />
               <span className="status-text" style={{ color: 'var(--danger-color)' }}>
                 Evidential Recording Active
               </span>
            </div>
            <p style={{ fontSize: '0.75rem', marginTop: '4px', opacity: 0.7 }}>
              Securely uploading camera & mic feeds...
            </p>
          </div>
        )}
      </div>

      <AnimatePresence mode="popLayout">
        {!isEmergency ? (
          <motion.div
            key="safe"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="sos-button-container"
          >
            <button className="sos-button" onClick={triggerEmergency}>
              SOS
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="emergency"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="sos-button-container"
            style={{ flexDirection: 'column', gap: '1rem' }}
          >
            <button
               className="sos-button active"
               onClick={handleCall}
            >
              <Phone size={48} color="#ef4444" />
            </button>
            <p style={{ fontSize: '0.9rem', color: '#f8fafc', fontWeight: 600 }}>Tap to Call 911</p>
            
            <button 
              onClick={cancelEmergency}
              style={{
                background: 'transparent',
                border: '1px solid currentColor',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '1rem'
              }}
            >
              <XCircle size={18} /> Cancel Emergency
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ textAlign: 'center', opacity: 0.5, fontSize: '0.75rem', marginTop: '1rem' }}>
        {isListening ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
            <EyeOff size={14} /> Panic Keyword: "Help Me" / "Emergency"
          </div>
        ) : 'Voice activation currently disabled.'}
      </div>
    </div>
  );
}
