
export const playBeep = () => {
    // Check if window is defined and AudioContext is supported
    if (typeof window === 'undefined' || (!window.AudioContext && !(window as any).webkitAudioContext)) {
        console.warn("Web Audio API is not supported in this browser.");
        return;
    }

    try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

        const playNote = (frequency: number, startTime: number, duration: number) => {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.type = 'sine'; // Sine wave is a clean tone
            oscillator.frequency.setValueAtTime(frequency, startTime);
            
            // Gain envelope to prevent clicking
            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(0.7, startTime + 0.01); // Quick fade in
            gainNode.gain.setValueAtTime(0.7, startTime + duration - 0.05);
            gainNode.gain.linearRampToValueAtTime(0, startTime + duration); // Quick fade out

            oscillator.start(startTime);
            oscillator.stop(startTime + duration);
        };

        const G4 = 392.00;
        const Eb4 = 311.13;
        
        const now = audioContext.currentTime;
        const shortNoteDuration = 0.12;
        const longNoteDuration = 0.4;
        const noteGap = 0.05;

        // Schedule the four notes of the motif
        let scheduledTime = now;

        // Ta-
        playNote(G4, scheduledTime, shortNoteDuration);
        scheduledTime += shortNoteDuration + noteGap;

        // ta-
        playNote(G4, scheduledTime, shortNoteDuration);
        scheduledTime += shortNoteDuration + noteGap;

        // ta-
        playNote(G4, scheduledTime, shortNoteDuration);
        scheduledTime += shortNoteDuration + noteGap;

        // taaaa
        playNote(Eb4, scheduledTime, longNoteDuration);

    } catch (e) {
        console.error("Error playing beep sound with Web Audio API:", e);
    }
};

/**
 * Plays a dissonant chord inspired by the opening of the 4th movement of Beethoven's 9th Symphony.
 * This is used to signal an error or failure in an operation.
 */
export const playErrorBeep = () => {
    if (typeof window === 'undefined' || (!window.AudioContext && !(window as any).webkitAudioContext)) {
        console.warn("Web Audio API is not supported in this browser.");
        return;
    }

    try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

        // Notes for the dissonant "Schreckensfanfare" chord (D minor / B-flat major)
        // B♭3, D4, F4, A4
        const frequencies = [233.08, 293.66, 349.23, 440.00];
        const duration = 0.6; // A short, sharp blast
        const startTime = audioContext.currentTime;

        const mainGainNode = audioContext.createGain();
        mainGainNode.connect(audioContext.destination);

        // A sharp attack and quick decay to make it jarring
        mainGainNode.gain.setValueAtTime(0, startTime);
        mainGainNode.gain.linearRampToValueAtTime(0.6, startTime + 0.02); // Very fast attack
        mainGainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);


        frequencies.forEach(frequency => {
            const oscillator = audioContext.createOscillator();
            oscillator.connect(mainGainNode);

            // Sawtooth wave is harsh and brass-like, fitting for the "Fanfare of Terror"
            oscillator.type = 'sawtooth'; 
            oscillator.frequency.setValueAtTime(frequency, startTime);
            
            oscillator.start(startTime);
            oscillator.stop(startTime + duration);
        });

    } catch (e) {
        console.error("Error playing error beep sound with Web Audio API:", e);
    }
};
