import { useState, useEffect, useRef, useCallback } from 'react';

export function useSafetyAPIs() {
  const [isEmergency, setIsEmergency] = useState(false);
  const [locationObj, setLocationObj] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);

  // 1. Geolocation tracking
  useEffect(() => {
    let watchId;
    if (isEmergency) {
      if ('geolocation' in navigator) {
        watchId = navigator.geolocation.watchPosition(
          (pos) => {
            setLocationObj({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              acc: pos.coords.accuracy,
            });
            // In a real app: send location to backend immediately
            console.log('Emergency Location Update:', pos.coords.latitude, pos.coords.longitude);
          },
          (err) => setLocationError(err.message),
          { enableHighAccuracy: true, maximumAge: 0 }
        );
      } else {
        setLocationError('Geolocation not supported by browser.');
      }
    }
    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [isEmergency]);

  // 2. Continuous Voice Activation (Wake Word)
  const initSpeechRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Speech Recognition API not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false); // Can be restarted
    recognition.onerror = (e) => console.error("Speech Recognition Error", e);

    recognition.onresult = (event) => {
      const current = event.resultIndex;
      const transcript = event.results[current][0].transcript.trim().toLowerCase();
      
      console.log('Voice recognized:', transcript);
      if (transcript.includes('help me') || transcript.includes('emergency')) {
        console.log('WAKE WORD DETECTED!');
        triggerEmergency();
      }
    };

    recognitionRef.current = recognition;
  }, []);

  const startListening = () => recognitionRef.current?.start();
  const stopListening = () => recognitionRef.current?.stop();

  useEffect(() => {
    initSpeechRecognition();
    return () => {
      stopListening();
    };
  }, [initSpeechRecognition]);

  // 3. Evidence Recording (Audio/Video via MediaRecorder)
  const startRecording = async () => {
    try {
      if (!streamRef.current) {
        streamRef.current = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      }
      mediaRecorderRef.current = new MediaRecorder(streamRef.current);
      
      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
          // In a real app: Stream chunks to backend securely
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const fullBlob = new Blob(chunksRef.current, { type: 'video/webm' });
        // Can be downloaded or sent.
        console.log('Emergency Recording saved:', fullBlob.size, 'bytes');
        setIsRecording(false);
      };

      chunksRef.current = [];
      mediaRecorderRef.current.start(1000); // chunk every 1 sec
      setIsRecording(true);
    } catch (err) {
      console.error("Failed to start evidence recording:", err);
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  // State Triggers
  const triggerEmergency = () => {
    if (isEmergency) return;
    setIsEmergency(true);
    startRecording();
    // Dispatch automated communications / backend updates here.
  };

  const cancelEmergency = () => {
    setIsEmergency(false);
    stopRecording();
    setLocationObj(null);
  };

  return {
    isEmergency,
    triggerEmergency,
    cancelEmergency,
    locationObj,
    locationError,
    isListening,
    startListening,
    stopListening,
    isRecording,
  };
}
