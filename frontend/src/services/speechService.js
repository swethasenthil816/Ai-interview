let recognition = null;

if (typeof window !== 'undefined' && !window.SpeechRecognition && !window.webkitSpeechRecognition) {
  alert("Speech Recognition not supported");
}

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported() {
  if (typeof window === 'undefined') return false;
  return 'speechSynthesis' in window;
}

export function startListening(onResult, onEnd, onInterim, onError) {
  if (!isSpeechRecognitionSupported()) {
    console.error('Speech recognition is not supported in this browser.');
    onEnd?.();
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();

  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = 'en-US';
  recognition.maxAlternatives = 1;

  let finalTranscript = '';

  recognition.onstart = () => {
    console.log("Listening Started");
  };

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript;
      } else {
        interim += transcript;
      }
    }

    if (interim) {
      onInterim?.(finalTranscript + interim);
    }

    if (finalTranscript) {
      console.log("Transcript:", finalTranscript.trim());
      onResult?.(finalTranscript.trim());
    }
  };

  recognition.onerror = (event) => {
    console.log("Recognition Error:", event.error);
    if (onError) {
      onError(event.error);
    }
    if (event.error !== 'no-speech') {
      onEnd?.();
    }
  };

  recognition.onend = () => {
    console.log("Recognition Ended");
    if (finalTranscript) {
      console.log("Transcript:", finalTranscript.trim());
      onResult?.(finalTranscript.trim());
    }
    onEnd?.();
  };

  try {
    recognition.start();
  } catch (err) {
    console.error('Failed to start speech recognition:', err);
    if (onError) {
      onError('unknown');
    }
    onEnd?.();
  }
}

/**
 * Stop speech recognition.
 */
export function stopListening() {
  if (recognition) {
    try {
      recognition.stop();
    } catch (err) {
      // Ignore — may already be stopped
    }
    recognition = null;
  }
}

// Track the current audio element for cancellation
let currentAudio = null;

/**
 * Speak text aloud using the backend Edge TTS neural voices.
 * Falls back to browser speechSynthesis if backend fails.
 * @param {string} text - The text to speak
 * @param {Function} [onPlayStart] - Triggered when audio playback begins
 * @returns {Promise<void>} Resolves when speech finishes
 */
export async function speakText(text, onPlayStart) {
  // Cancel any ongoing speech
  cancelSpeech();

  try {
    // Setup a strict timeout of 5 seconds to abort backend fetch and instantly fall back to local voices
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch('/api/interview/speak', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`TTS API error: ${response.status}`);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    currentAudio = audio;

    return new Promise((resolve) => {
      // Safety timeout for backend TTS playback (max 15 seconds)
      const safetyTimeout = setTimeout(() => {
        if (currentAudio) {
          currentAudio.pause();
          currentAudio = null;
        }
        resolve();
      }, 15000);

      audio.onplay = () => {
        if (onPlayStart) onPlayStart();
      };
      audio.onended = () => {
        clearTimeout(safetyTimeout);
        URL.revokeObjectURL(url);
        currentAudio = null;
        resolve();
      };
      audio.onerror = (err) => {
        clearTimeout(safetyTimeout);
        console.error('Audio playback error:', err);
        URL.revokeObjectURL(url);
        currentAudio = null;
        resolve(); // Resolve anyway to not break the flow
      };
      audio.play().catch((err) => {
        clearTimeout(safetyTimeout);
        console.error('Audio play failed:', err);
        currentAudio = null;
        resolve();
      });
    });
  } catch (err) {
    console.error('Backend TTS failed, falling back to browser:', err);
    // Fallback to browser speech synthesis
    return speakWithBrowser(text, onPlayStart);
  }
}

/**
 * Fallback: Speak using browser's built-in speechSynthesis.
 */
function speakWithBrowser(text, onPlayStart) {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve();
      return;
    }

    // Workaround for Windows Chrome bug: speech synthesis can hang and never fire events
    const safetyTimeout = setTimeout(() => {
      window.speechSynthesis.cancel();
      resolve();
    }, 15000); // 15s max for TTS

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    utterance.lang = 'en-US';

    utterance.onstart = () => {
      if (onPlayStart) onPlayStart();
    };

    const voices = window.speechSynthesis.getVoices();
    const preferred = ['Google US English', 'Microsoft Zira', 'Samantha'];
    let voice = null;
    for (const name of preferred) {
      voice = voices.find((v) => v.name.includes(name));
      if (voice) break;
    }
    if (!voice) voice = voices.find((v) => v.lang.startsWith('en'));
    if (voice) utterance.voice = voice;

    utterance.onend = () => {
      clearTimeout(safetyTimeout);
      resolve();
    };
    utterance.onerror = () => {
      clearTimeout(safetyTimeout);
      resolve();
    };
    
    window.speechSynthesis.speak(utterance);
  });
}

/**
 * Cancel any ongoing speech.
 */
export function cancelSpeech() {
  // Cancel backend audio
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  // Cancel browser speech too
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
