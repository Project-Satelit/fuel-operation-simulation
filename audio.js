// audio.js - Modul Suara & Alarm Industri Tone.js

let synthAlarm = null;
let alarmInterval = null;

function initAudio() {
    if (state.audioEnabled) return;
    if (typeof Tone !== 'undefined') {
        Tone.start();
        synthAlarm = new Tone.Synth({
            oscillator: { type: "sawtooth" },
            envelope: { attack: 0.05, decay: 0.2, sustain: 0.2, release: 0.2 }
        }).toDestination();
        synthAlarm.volume.value = -10;
        state.audioEnabled = true;
        if (DOM.audioIcon) DOM.audioIcon.innerText = "🔊";
        if (DOM.audioLabel) DOM.audioLabel.innerText = "Suara Aktif";
        if (DOM.btnAudioInit) DOM.btnAudioInit.className = "bg-emerald-900/60 text-emerald-300 border border-emerald-700 p-2 rounded-lg text-xs flex items-center gap-1";
    }
}

function playAlarmSound() {
    if (!state.audioEnabled || !synthAlarm) return;
    if (!alarmInterval) {
        alarmInterval = setInterval(() => {
            synthAlarm.triggerAttackRelease("A5", "0.15s");
        }, 400);
    }
}

function stopAlarmSound() {
    if (alarmInterval) {
        clearInterval(alarmInterval);
        alarmInterval = null;
    }
}