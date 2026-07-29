// ui.js - Modul Antarmuka Tampilan & Kontrol SCADA

const DOM = {};

document.addEventListener("DOMContentLoaded", () => {
    // Inisialisasi Elemen DOM
    DOM.tankLevel = document.getElementById('tank-level');
    DOM.tankVolText = document.getElementById('tank-vol-text');
    DOM.truckVolText = document.getElementById('truck-vol-text');
    DOM.pgValue = document.getElementById('pg-value');
    DOM.fmValue = document.getElementById('fm-value');
    DOM.prvPressure = document.getElementById('prv-actual-pressure');
    
    DOM.txtValveA = document.getElementById('txt-valve-a');
    DOM.txtStrainerA = document.getElementById('txt-strainer-a');
    DOM.txtPumpASpeed = document.getElementById('txt-pump-a-speed');
    DOM.txtValveB = document.getElementById('txt-valve-b');
    DOM.txtStrainerB = document.getElementById('txt-strainer-b');
    DOM.txtPumpBSpeed = document.getElementById('txt-pump-b-speed');
    DOM.txtV2 = document.getElementById('txt-v2');
    
    DOM.flowLineA = document.getElementById('flow-line-a');
    DOM.flowLineB = document.getElementById('flow-line-b');
    DOM.flowMain = document.getElementById('flow-main');
    DOM.flowMainB = document.getElementById('flow-main-b');
    DOM.prvFlow = document.getElementById('prv-flow');
    DOM.flowTruck = document.getElementById('flow-truck');
    
    DOM.pumpA = document.getElementById('pump-a');
    DOM.pumpB = document.getElementById('pump-b');
    DOM.badgePumpA = document.getElementById('badge-pump-a');
    DOM.badgePumpB = document.getElementById('badge-pump-b');
    
    DOM.prvWarn = document.getElementById('prv-warn');
    DOM.psTripText = document.getElementById('ps-trip-text');
    DOM.ps1Rect = document.getElementById('ps-1');
    DOM.alarmBanner = document.getElementById('alarm-banner');
    DOM.alarmBannerText = document.getElementById('alarm-banner-text');
    DOM.tripControlBox = document.getElementById('trip-control-box');
    DOM.diagText = document.getElementById('diag-text');
    DOM.scadaStateText = document.getElementById('scada-state-text');
    DOM.headerPressText = document.getElementById('header-press-text');
    DOM.headerFlowText = document.getElementById('header-flow-text');
    DOM.truckStatusBadge = document.getElementById('truck-status-badge');
    
    DOM.btnPumpA = document.getElementById('btn-pump-a');
    DOM.btnPumpB = document.getElementById('btn-pump-b');
    DOM.btnAckReset = document.getElementById('btn-ack-reset');
    DOM.btnAckBanner = document.getElementById('btn-ack-banner');
    DOM.btnAudioInit = document.getElementById('btn-audio-init');
    DOM.audioIcon = document.getElementById('audio-icon');
    DOM.audioLabel = document.getElementById('audio-label');

    DOM.aiChatBox = document.getElementById('ai-chat-box');
    DOM.aiChatForm = document.getElementById('ai-chat-form');
    DOM.aiInputText = document.getElementById('ai-input-text');

    // Event Switcher Viewport
    const appContainer = document.getElementById('app-container');
    document.getElementById('view-auto')?.addEventListener('click', (e) => {
        appContainer.className = "flex-grow p-2 sm:p-4 max-w-[1800px] w-full mx-auto flex flex-col lg:flex-row gap-4 transition-all duration-300";
        updateViewButtons(e.target);
    });
    document.getElementById('view-desktop')?.addEventListener('click', (e) => {
        appContainer.className = "flex-grow p-4 max-w-[1800px] w-full mx-auto flex flex-row gap-4 transition-all duration-300";
        updateViewButtons(e.target);
    });
    document.getElementById('view-mobile')?.addEventListener('click', (e) => {
        appContainer.className = "flex-grow p-2 max-w-[500px] w-full mx-auto flex flex-col gap-4 transition-all duration-300";
        updateViewButtons(e.target);
    });

    // Event Sliders
    document.getElementById('ctrl-tank')?.addEventListener('input', (e) => {
        state.tankVol = parseFloat(e.target.value);
        document.getElementById('lbl-tank').innerText = state.tankVol.toLocaleString() + " L";
    });
    document.getElementById('ctrl-valve-a')?.addEventListener('input', (e) => {
        state.lineA.valvePercent = parseInt(e.target.value);
        document.getElementById('lbl-valve-a').innerText = state.lineA.valvePercent + "%";
        DOM.txtValveA.textContent = "BV-A: " + state.lineA.valvePercent + "%";
    });
    document.getElementById('ctrl-strainer-a')?.addEventListener('input', (e) => {
        state.lineA.strainerClean = parseInt(e.target.value);
        document.getElementById('lbl-strainer-a').innerText = state.lineA.strainerClean + "%";
        DOM.txtStrainerA.textContent = "Str-A: " + state.lineA.strainerClean + "%";
    });
    document.getElementById('ctrl-speed-a')?.addEventListener('input', (e) => {
        state.lineA.speedPercent = parseInt(e.target.value);
        document.getElementById('lbl-speed-a').innerText = state.lineA.speedPercent + "%";
        DOM.txtPumpASpeed.textContent = "Ebsray V40 (" + state.lineA.speedPercent + "%)";
    });

    document.getElementById('ctrl-valve-b')?.addEventListener('input', (e) => {
        state.lineB.valvePercent = parseInt(e.target.value);
        document.getElementById('lbl-valve-b').innerText = state.lineB.valvePercent + "%";
        DOM.txtValveB.textContent = "BV-B: " + state.lineB.valvePercent + "%";
    });
    document.getElementById('ctrl-strainer-b')?.addEventListener('input', (e) => {
        state.lineB.strainerClean = parseInt(e.target.value);
        document.getElementById('lbl-strainer-b').innerText = state.lineB.strainerClean + "%";
        DOM.txtStrainerB.textContent = "Str-B: " + state.lineB.strainerClean + "%";
    });
    document.getElementById('ctrl-speed-b')?.addEventListener('input', (e) => {
        state.lineB.speedPercent = parseInt(e.target.value);
        document.getElementById('lbl-speed-b').innerText = state.lineB.speedPercent + "%";
        DOM.txtPumpBSpeed.textContent = "Ebsray V40 (" + state.lineB.speedPercent + "%)";
    });

    document.getElementById('ctrl-v2')?.addEventListener('input', (e) => {
        state.v2Percent = parseInt(e.target.value);
        document.getElementById('lbl-v2').innerText = state.v2Percent + "%";
        DOM.txtV2.textContent = "V-2: " + state.v2Percent + "%";
    });

    // Event Tombol Pompa
    DOM.btnPumpA?.addEventListener('click', () => {
        if (typeof initAudio === 'function') initAudio();
        if (state.psTrip) return;
        state.lineA.pumpOn = !state.lineA.pumpOn;
        updatePumpUI();
    });
    DOM.btnPumpB?.addEventListener('click', () => {
        if (typeof initAudio === 'function') initAudio();
        if (state.psTrip) return;
        state.lineB.pumpOn = !state.lineB.pumpOn;
        updatePumpUI();
    });
    DOM.btnAudioInit?.addEventListener('click', () => { if (typeof initAudio === 'function') initAudio(); });

    DOM.btnAckReset?.addEventListener('click', resetTripInterlock);
    DOM.btnAckBanner?.addEventListener('click', () => {
        state.alarmAcknowledged = true;
        DOM.alarmBanner.classList.add('hidden');
        if (typeof stopAlarmSound === 'function') stopAlarmSound();
    });
    document.getElementById('btn-reset-system')?.addEventListener('click', () => {
        resetTripInterlock();
        state.truckVol = 0;
        state.v2Percent = 0;
        const ctrlV2 = document.getElementById('ctrl-v2');
        if (ctrlV2) ctrlV2.value = 0;
        const lblV2 = document.getElementById('lbl-v2');
        if (lblV2) lblV2.innerText = "0%";
        if (DOM.txtV2) DOM.txtV2.textContent = "V-2: 0%";
    });
    document.getElementById('btn-reset-truck')?.addEventListener('click', () => {
        state.truckVol = 0;
    });

    // Loop Animasi UI (10 Hz)
    setInterval(updateUIAndRunSimulation, 100);
});

function updateViewButtons(activeBtn) {
    ['view-auto', 'view-desktop', 'view-mobile'].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) btn.className = "px-2 py-1 rounded text-slate-400 hover:text-white transition-all";
    });
    if (activeBtn) activeBtn.className = "px-2 py-1 rounded bg-blue-600 text-white font-medium transition-all";
}

function resetTripInterlock() {
    state.psTrip = false;
    state.alarmAcknowledged = false;
    if (DOM.psTripText) DOM.psTripText.classList.add('hidden');
    if (DOM.ps1Rect) DOM.ps1Rect.setAttribute('fill', '#eab308');
    if (DOM.alarmBanner) DOM.alarmBanner.classList.add('hidden');
    if (DOM.tripControlBox) DOM.tripControlBox.classList.add('hidden');
    if (typeof stopAlarmSound === 'function') stopAlarmSound();
    updatePumpUI();
}

function updatePumpUI() {
    if (DOM.btnPumpA) {
        DOM.btnPumpA.className = state.lineA.pumpOn ? 
            "w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-3 rounded text-xs transition-colors shadow-md" : 
            "w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-2 px-3 rounded text-xs transition-colors border border-slate-700";
    }
    if (DOM.pumpA) DOM.pumpA.setAttribute('fill', state.lineA.pumpOn ? '#22c55e' : '#1e293b');
    if (DOM.badgePumpA) {
        DOM.badgePumpA.innerText = state.lineA.pumpOn ? "RUNNING" : "OFF";
        DOM.badgePumpA.className = state.lineA.pumpOn ? "text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono border border-emerald-800" : "text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono";
    }

    if (DOM.btnPumpB) {
        DOM.btnPumpB.className = state.lineB.pumpOn ? 
            "w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-3 rounded text-xs transition-colors shadow-md" : 
            "w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-2 px-3 rounded text-xs transition-colors border border-slate-700";
    }
    if (DOM.pumpB) DOM.pumpB.setAttribute('fill', state.lineB.pumpOn ? '#22c55e' : '#1e293b');
    if (DOM.badgePumpB) {
        DOM.badgePumpB.innerText = state.lineB.pumpOn ? "RUNNING" : "OFF";
        DOM.badgePumpB.className = state.lineB.pumpOn ? "text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono border border-emerald-800" : "text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono";
    }
}

function toggleFlow(element, isActive) {
    if (!element) return;
    if (isActive) element.classList.remove('hidden');
    else element.classList.add('hidden');
}

function updateUIAndRunSimulation() {
    if (typeof simulateEngine !== 'function') return;
    
    const { capA, capB, totalPumpCapacity, diagnostics } = simulateEngine();

    // Visual Tank
    let tankY = 90 + (260 * (1 - (state.tankVol / 1500000)));
    if (DOM.tankLevel) {
        DOM.tankLevel.setAttribute('y', tankY);
        DOM.tankLevel.setAttribute('height', 350 - tankY);
    }
    if (DOM.tankVolText) DOM.tankVolText.textContent = Math.round(state.tankVol).toLocaleString() + " L";
    if (DOM.truckVolText) DOM.truckVolText.textContent = Math.round(state.truckVol).toLocaleString() + " / 5,000 L";

    if (DOM.pgValue) DOM.pgValue.textContent = state.pressure.toFixed(1);
    if (DOM.prvPressure) DOM.prvPressure.textContent = state.pressure.toFixed(1) + " Bar";
    if (DOM.fmValue) DOM.fmValue.textContent = state.flowrate.toFixed(1) + " L/s";
    
    if (DOM.headerPressText) DOM.headerPressText.textContent = state.pressure.toFixed(1) + " Bar";
    if (DOM.headerFlowText) DOM.headerFlowText.textContent = state.flowrate.toFixed(1) + " L/s";

    // Animasi Aliran Fluida
    toggleFlow(DOM.flowLineA, state.lineA.pumpOn && capA > 0);
    toggleFlow(DOM.flowLineB, state.lineB.pumpOn && capB > 0);
    toggleFlow(DOM.flowMain, totalPumpCapacity > 0);
    toggleFlow(DOM.flowMainB, state.lineB.pumpOn && capB > 0);
    toggleFlow(DOM.flowTruck, state.flowrate > 0);
    
    if (state.prvRelieving) {
        if (DOM.prvFlow) DOM.prvFlow.classList.remove('hidden');
        if (DOM.prvWarn) DOM.prvWarn.classList.remove('hidden');
    } else {
        if (DOM.prvFlow) DOM.prvFlow.classList.add('hidden');
        if (DOM.prvWarn) DOM.prvWarn.classList.add('hidden');
    }

    if (state.psTrip) {
        if (DOM.psTripText) DOM.psTripText.classList.remove('hidden');
        if (DOM.ps1Rect) DOM.ps1Rect.setAttribute('fill', '#ef4444');
        if (DOM.scadaStateText) {
            DOM.scadaStateText.innerText = "TRIPPED";
            DOM.scadaStateText.className = "text-red-500 font-bold animate-pulse";
        }
    } else {
        if (DOM.scadaStateText) {
            DOM.scadaStateText.innerText = (state.lineA.pumpOn || state.lineB.pumpOn) ? "RUNNING" : "READY";
            DOM.scadaStateText.className = (state.lineA.pumpOn || state.lineB.pumpOn) ? "text-emerald-400 font-bold" : "text-blue-400 font-bold";
        }
    }

    // Efek Kavitasi
    if (state.lineA.cavitation) {
        if (DOM.pumpA) DOM.pumpA.classList.add('cavitation-shake');
        diagnostics.push("<span class='text-pink-400 font-semibold'>KAVITASI P-A: NPSH Rendah! Periksa BV-A/Strainer.</span>");
    } else if (DOM.pumpA) {
        DOM.pumpA.classList.remove('cavitation-shake');
    }
    
    if (state.lineB.cavitation) {
        if (DOM.pumpB) DOM.pumpB.classList.add('cavitation-shake');
        diagnostics.push("<span class='text-pink-400 font-semibold'>KAVITASI P-B: NPSH Rendah! Periksa BV-B/Strainer.</span>");
    } else if (DOM.pumpB) {
        DOM.pumpB.classList.remove('cavitation-shake');
    }

    // Badge Truk
    if (DOM.truckStatusBadge) {
        if (state.truckVol >= state.truckMax) {
            DOM.truckStatusBadge.innerText = "TRUK: PENUH (100%)";
            DOM.truckStatusBadge.className = "px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[11px] border border-emerald-800";
            diagnostics.push("<span class='text-blue-300'>Pengisian Fuel Truck (5,000 L) selesai. Tutup V-2 atau matikan Pompa.</span>");
        } else if (state.truckVol > 0) {
            let pct = Math.round((state.truckVol / state.truckMax) * 100);
            DOM.truckStatusBadge.innerText = `TRUK: PENGISIAN (${pct}%)`;
            DOM.truckStatusBadge.className = "px-2 py-0.5 rounded bg-blue-950 text-blue-300 font-mono text-[11px] border border-blue-800";
        } else {
            DOM.truckStatusBadge.innerText = "TRUK: KOSONG";
            DOM.truckStatusBadge.className = "px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono text-[11px]";
        }
    }

    if (diagnostics.length === 0 && totalPumpCapacity > 0) {
        diagnostics.push("<span class='text-emerald-400 font-mono'>Sistem Beroperasi Normal.</span>");
    } else if (diagnostics.length === 0) {
        diagnostics.push("<span class='text-slate-400 font-mono'>Sistem Standby. Siap untuk urutan start.</span>");
    }

    if (DOM.diagText) DOM.diagText.innerHTML = diagnostics.join(" | ");
}