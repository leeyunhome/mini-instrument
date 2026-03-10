import * as Tone from 'tone';

// 1. 악기 설정
const kick = new Tone.MembraneSynth({
    pitchDecay: 0.05,
    octaves: 10,
    oscillator: { type: "sine" }
}).toDestination();

const snare = new Tone.NoiseSynth({
    noise: { type: "white" },
    envelope: { attack: 0.001, decay: 0.2, sustain: 0 }
}).toDestination();

const hihat = new Tone.MetalSynth({
    envelope: { attack: 0.001, decay: 0.1, release: 0.01 },
    harmonicity: 5.1,
    modulationIndex: 32,
    resonance: 4000,
    octaves: 1.5
}).toDestination();

const bell = new Tone.AMSynth({
    harmonicity: 3,
    detune: 0,
    oscillator: { type: "sine" },
    envelope: { attack: 0.01, decay: 1, sustain: 1, release: 0.5 },
    modulation: { type: "square" },
    modulationEnvelope: { attack: 0.5, decay: 0, sustain: 1, release: 0.5 }
}).toDestination();

const shaker = new Tone.NoiseSynth({
    noise: { type: "pink" },
    envelope: { attack: 0.01, decay: 0.05, sustain: 0 }
}).toDestination();

// 2. 이벤트 바인딩
const setupPads = () => {
    document.getElementById('pad-kick')?.addEventListener('pointerdown', () => {
        kick.triggerAttackRelease("C1", "8n");
    });
    document.getElementById('pad-snare')?.addEventListener('pointerdown', () => {
        snare.triggerAttackRelease("16n", Tone.now());
    });
    document.getElementById('pad-hihat')?.addEventListener('pointerdown', () => {
        hihat.triggerAttackRelease("32n", Tone.now());
    });
    document.getElementById('pad-bell')?.addEventListener('pointerdown', () => {
        bell.triggerAttackRelease("C6", "16n");
    });
};

// 3. 가속도 센서 (쉐이커)
let lastX = 0, lastY = 0, lastZ = 0;
const SHAKE_THRESHOLD = 25;

const handleMotion = (event: DeviceMotionEvent) => {
    const acc = event.accelerationIncludingGravity || event.acceleration;
    if (!acc) return;

    const x = acc.x || 0;
    const y = acc.y || 0;
    const z = acc.z || 0;

    const delta = Math.abs(x + y + z - lastX - lastY - lastZ);
    
    // 디버그 정보 강화
    const debug = document.getElementById('debug');
    if (debug) debug.innerText = `X: ${x.toFixed(1)}, Y: ${y.toFixed(1)}, Z: ${z.toFixed(1)}`;

    if (delta > SHAKE_THRESHOLD) {
        shaker.triggerAttackRelease("32n", Tone.now());
        if (debug) debug.style.color = "#38bdf8";
        setTimeout(() => { if (debug) debug.style.color = "white"; }, 100);
    }

    lastX = x; lastY = y; lastZ = z;
};

// 4. 시작 로직
const startBtn = document.getElementById('btn-start');
const permBtn = document.getElementById('btn-perm');
const startScreen = document.getElementById('start-screen');

const requestPermission = async () => {
    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        try {
            const permission = await (DeviceMotionEvent as any).requestPermission();
            if (permission === 'granted') {
                window.addEventListener('devicemotion', handleMotion);
                if (startScreen) startScreen.style.display = 'none';
            } else {
                alert("센서 권한이 필요합니다.");
            }
        } catch (e) {
            console.error("Sensor permission error:", e);
        }
    } else {
        window.addEventListener('devicemotion', handleMotion);
        if (startScreen) startScreen.style.display = 'none';
    }
};

startBtn?.addEventListener('click', async () => {
    await Tone.start();
    setupPads();
    
    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        if (permBtn) permBtn.style.display = 'block';
        if (startBtn) startBtn.style.display = 'none';
    } else {
        window.addEventListener('devicemotion', handleMotion);
        if (startScreen) startScreen.style.display = 'none';
    }
});

permBtn?.addEventListener('click', requestPermission);
