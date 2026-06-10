const stage = document.getElementById("stage");
const flipBtn = document.getElementById("flipBtn");

const videoLayer = document.getElementById("videoLayer");
const introVideo = document.getElementById("introVideo");

const gameCoin = document.getElementById("gameCoin");
const coinSymbol = document.getElementById("coinSymbol");

let running = false;

flipBtn.addEventListener("click", async function () {
    if (running) return;

    running = true;
    flipBtn.disabled = true;
    flipBtn.innerText = "命运启动中...";

    resetScene();

    const isHeads = Math.random() < 0.5;

    await playIntroVideo();
    startCoinDrop(isHeads);
});

function resetScene() {
    stage.classList.remove("reveal");

    gameCoin.classList.remove("drop-heads", "drop-tails");
    gameCoin.classList.remove("result-heads", "result-tails");

    coinSymbol.innerText = "?";

    videoLayer.classList.remove("fade-out");
    videoLayer.classList.remove("show");
    videoLayer.classList.remove("loading");

    introVideo.pause();
    introVideo.currentTime = 0;

    // 强制刷新动画状态
    void stage.offsetWidth;
}

function playIntroVideo() {
    return new Promise((resolve) => {
        videoLayer.classList.add("show");
        videoLayer.classList.add("loading");

        introVideo.currentTime = 0;

        const canPlayHandler = () => {
            videoLayer.classList.remove("loading");
        };

        const endedHandler = () => {
            introVideo.removeEventListener("canplay", canPlayHandler);
            introVideo.removeEventListener("ended", endedHandler);

            videoLayer.classList.add("fade-out");

            setTimeout(() => {
                videoLayer.classList.remove("show");
                videoLayer.classList.remove("fade-out");
                resolve();
            }, 500);
        };

        introVideo.addEventListener("canplay", canPlayHandler);
        introVideo.addEventListener("ended", endedHandler);

        const playPromise = introVideo.play();

        if (playPromise !== undefined) {
            playPromise.catch(() => {
                videoLayer.classList.remove("loading");
                introVideo.controls = true;
            });
        }
    });
}

function startCoinDrop(isHeads) {
    stage.classList.add("reveal");

    // 只控制掉落动画，不再用 3D 背面显示结果
    if (isHeads) {
        gameCoin.classList.add("drop-heads");
    } else {
        gameCoin.classList.add("drop-tails");
    }

    playLandingSoundLater();

    // 硬币快落地时显示真正结果
    setTimeout(() => {
        if (isHeads) {
            coinSymbol.innerText = "正";
            gameCoin.classList.add("result-heads");
        } else {
            coinSymbol.innerText = "反";
            gameCoin.classList.add("result-tails");
        }
    }, 1750);

    setTimeout(() => {
        flipBtn.disabled = false;
        flipBtn.innerText = "再抛一次";
        running = false;
    }, 2300);
}

// 简单的落地音效：不用额外音频文件
function playLandingSoundLater() {
    setTimeout(() => {
        playCoinLandingSound();
    }, 1320);
}

function playCoinLandingSound() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const audioCtx = new AudioContext();

    const notes = [
        { freq: 920, delay: 0, duration: 0.11, volume: 0.16 },
        { freq: 620, delay: 0.055, duration: 0.13, volume: 0.12 },
        { freq: 390, delay: 0.11, duration: 0.16, volume: 0.09 }
    ];

    notes.forEach((note) => {
        const oscillator = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        oscillator.type = "triangle";
        oscillator.frequency.setValueAtTime(note.freq, audioCtx.currentTime + note.delay);

        gain.gain.setValueAtTime(note.volume, audioCtx.currentTime + note.delay);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioCtx.currentTime + note.delay + note.duration
        );

        oscillator.connect(gain);
        gain.connect(audioCtx.destination);

        oscillator.start(audioCtx.currentTime + note.delay);
        oscillator.stop(audioCtx.currentTime + note.delay + note.duration);
    });
}