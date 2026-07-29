// engine.js - Modul Mesin Fisika & Logika SCADA PT Semut

const state = {
    tankVol: 1500000,
    truckVol: 0,
    truckMax: 5000, // Kapasitas disesuaikan ke 5,000 Liter
    v2Percent: 0,
    pressure: 1.2,
    flowrate: 0,
    
    lineA: {
        pumpOn: false,
        valvePercent: 100,
        strainerClean: 100,
        speedPercent: 100,
        cavitation: false
    },
    lineB: {
        pumpOn: false,
        valvePercent: 100,
        strainerClean: 100,
        speedPercent: 100,
        cavitation: false
    },
    
    psTrip: false,
    prvRelieving: false,
    audioEnabled: false,
    alarmAcknowledged: false
};

let lastTripState = false;

function simulateEngine() {
    let diagnostics = [];
    
    // 1. Suction Restrictions
    let suctionRestA = (state.lineA.valvePercent / 100) * (state.lineA.strainerClean / 100);
    let suctionRestB = (state.lineB.valvePercent / 100) * (state.lineB.strainerClean / 100);
    
    state.lineA.cavitation = state.lineA.pumpOn && (suctionRestA < 0.4);
    state.lineB.cavitation = state.lineB.pumpOn && (suctionRestB < 0.4);

    // 2. Pump Capacity Calculation (L/s)
    let capA = state.lineA.pumpOn ? (state.lineA.cavitation ? 4 : 30 * suctionRestA * (state.lineA.speedPercent / 100)) : 0;
    let capB = state.lineB.pumpOn ? (state.lineB.cavitation ? 4 : 30 * suctionRestB * (state.lineB.speedPercent / 100)) : 0;
    let totalPumpCapacity = capA + capB;

    // 3. Pressure Calculation
    state.prvRelieving = false;
    state.pressure = 1.2;
    let actualDeliveryFlow = 0;

    if (totalPumpCapacity > 0) {
        let effectiveV2 = state.truckVol >= state.truckMax ? 0 : state.v2Percent;
        
        if (effectiveV2 === 0) {
            state.pressure = 9.5; // Deadhead Shutoff
            actualDeliveryFlow = 0;
        } else {
            let frictionLoss = (totalPumpCapacity / 60) * 3.6; 
            let valveRelief = (effectiveV2 / 100) * 1.6;
            state.pressure = 2.4 + frictionLoss - valveRelief;
        }
        
        // Interlock PS-1 pada 4.1 Bar
        if (state.pressure >= 4.1 && totalPumpCapacity > 18) {
            state.psTrip = true;
            state.lineA.pumpOn = false;
            state.lineB.pumpOn = false;
            state.pressure = 1.2;
            totalPumpCapacity = 0;
            actualDeliveryFlow = 0;
            
            if (typeof updatePumpUI === 'function') updatePumpUI();
            
            if (DOM.tripControlBox) DOM.tripControlBox.classList.remove('hidden');
            if (!state.alarmAcknowledged) {
                if (DOM.alarmBanner) DOM.alarmBanner.classList.remove('hidden');
                if (DOM.alarmBannerText) DOM.alarmBannerText.innerText = "TRIP! PRESSURE MELEBIHI 4.1 BAR (INTERLOCK PS-1)";
                if (typeof playAlarmSound === 'function') playAlarmSound();
            }
            diagnostics.push("<span class='text-red-500 font-bold'>CRITICAL INTERLOCK TRIP: PS-1 > 4.1 Bar! Kapasitas PRV 1\" terlampaui.</span>");
        } else if (state.pressure >= 4.0) {
            state.pressure = 4.0;
            state.prvRelieving = true;
            actualDeliveryFlow = totalPumpCapacity * (effectiveV2 / 100) * 0.65;
            diagnostics.push("<span class='text-amber-400 font-semibold'>PRV RELIEVING: Overpressure (4.0 Bar) melakukan bypass ke tangki.</span>");
        } else {
            actualDeliveryFlow = totalPumpCapacity * (effectiveV2 / 100);
        }
    }

    state.flowrate = actualDeliveryFlow;

    // Trigger AI Diagnostic Otomatis saat Terjadi Trip
    if (state.psTrip && !lastTripState) {
        if (typeof triggerAITripDiagnostic === 'function') triggerAITripDiagnostic();
    }
    lastTripState = state.psTrip;

    // 4. Update Volume Tangki & Truk
    if (state.flowrate > 0 && state.tankVol > 0 && state.truckVol < state.truckMax) {
        state.truckVol += state.flowrate / 10;
        state.tankVol -= state.flowrate / 10;
        if (state.truckVol > state.truckMax) state.truckVol = state.truckMax;
    }

    return { capA, capB, totalPumpCapacity, diagnostics };
}