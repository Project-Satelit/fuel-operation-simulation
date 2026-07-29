// ai.js - Modul Integrasi Asisten Teknik AI Gemini SCADA (Terkoreksi)

// 🔑 MASUKKAN API KEY GEMINI ANDA DI SINI:
const apiKey = import os
from google import genai

client = genai.Client(
    api_key=os.environ.get("GEMINI_API_KEY"),
)

tools = [
    {
        'type': 'google_search',
    },
]

generation_config = {
    'temperature': 1,
    'max_output_tokens': 65536,
    'top_p': 0.95,
    'thinking_level': 'high',
}

interaction = client.interactions.create(
    model='models/gemini-3-flash-preview',
    input='',
    tools=tools,
    generation_config=generation_config,
)

print(interaction.steps[-1])


; 

async function fetchGeminiAPI(promptText) {
    // Pengecekan awal jika API Key belum diisi
    if (!apiKey || apiKey === "MASUKKAN_API_KEY_ANDA_DI_SINI") {
        return "⚠️ API Key Gemini belum dikonfigurasi. Silakan masukkan API Key Google AI Studio Anda di dalam file ai.js agar asisten AI dapat merespons.";
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const systemInstruction = `Anda adalah Asisten Teknik Pakar SCADA dan Perpipaan Fuel PT Semut. Berikan jawaban yang sangat singkat (maksimal 3 kalimat), praktis, dan berfokus pada analisis teknis perpipaan fluida (Ebsray V40, PRV 4 Bar, PS-1 Trip 4.1 Bar, Truk 5000L). Gunakan Bahasa Indonesia.`;

    const payload = {
        contents: [{ parts: [{ text: promptText }] }],
        systemInstruction: { parts: [{ text: systemInstruction }] }
    };

    const delays = [1000, 2000, 4000];
    for (let i = 0; i < delays.length; i++) {
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (response.ok) {
                const data = await response.json();
                return data.candidates?.[0]?.content?.parts?.[0]?.text || "Maaf, tidak dapat memproses analisis AI.";
            } else {
                const errData = await response.json();
                console.error("API Error:", errData);
            }
        } catch (err) {
            console.error("Network Error:", err);
        }
        await new Promise(r => setTimeout(r, delays[i]));
    }
    return "Koneksi ke server AI gagal. Periksa kembali API Key Anda atau koneksi internet.";
}

function appendChatMessage(sender, text, isAi = false) {
    if (!DOM.aiChatBox) return;
    const msgDiv = document.createElement('div');
    msgDiv.className = isAi 
        ? "p-2 bg-purple-950/40 border border-purple-800/40 rounded text-slate-300" 
        : "p-2 bg-slate-800 border border-slate-700 rounded text-slate-200 text-right";
    msgDiv.innerHTML = `<strong>${sender}:</strong> ${text}`;
    DOM.aiChatBox.appendChild(msgDiv);
    DOM.aiChatBox.scrollTop = DOM.aiChatBox.scrollHeight;
}

async function triggerAITripDiagnostic() {
    appendChatMessage("Gemini Diagnostic", "⚠️ Memproses analisis trip otomatis...", true);
    const prompt = `ALARM TRIP TERJADI! Telemetri Sistem PT Semut:
    - Pressure Switch PS-1: TRIPPED (>4.1 Bar)
    - Tekanan Gauge: ${state.pressure.toFixed(1)} Bar
    - Bukaan Control Valve V-2: ${state.v2Percent}%
    - Speed Pompa A: ${state.lineA.speedPercent}%, Speed Pompa B: ${state.lineB.speedPercent}%
    Jelaskan secara ringkas mengapa trip ini terjadi dan langkah penyelesaiannya di SCADA.`;
    
    const aiReply = await fetchGeminiAPI(prompt);
    appendChatMessage("Gemini", aiReply, true);
}

document.addEventListener("DOMContentLoaded", () => {
    DOM.aiChatForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const userText = DOM.aiInputText.value.trim();
        if (!userText) return;

        appendChatMessage("Anda", userText, false);
        DOM.aiInputText.value = "";

        const statusPrompt = `Pertanyaan Pengguna: "${userText}"
        Status Sistem SCADA PT Semut Saat Ini:
        - Status: ${state.psTrip ? "TRIPPED" : "NORMAL"}
        - Pressure: ${state.pressure.toFixed(1)} Bar
        - Flowrate: ${state.flowrate.toFixed(1)} L/s
        - Bukaan V-2: ${state.v2Percent}%
        - Status Pompa A: ${state.lineA.pumpOn ? "ON" : "OFF"}, Speed: ${state.lineA.speedPercent}%, Suction BV-A: ${state.lineA.valvePercent}%
        - Status Pompa B: ${state.lineB.pumpOn ? "ON" : "OFF"}, Speed: ${state.lineB.speedPercent}%, Suction BV-B: ${state.lineB.valvePercent}%
        - Volume Tangki: ${Math.round(state.tankVol)} L, Volume Truk: ${Math.round(state.truckVol)} / 5000 L.
        Jawab pertanyaan pengguna secara akurat dan singkat berdasarkan status di atas.`;

        const aiReply = await fetchGeminiAPI(statusPrompt);
        appendChatMessage("Gemini", aiReply, true);
    });
});
