    fichierMusique: "musique.mp3",
    fichierVideo: "video2.mp4"
};

document.addEventListener("DOMContentLoaded", () => {
    initRomanticBackground();
    initAudioAndVideo();
    initNavigation();
    initVerifications();
});

function initRomanticBackground() {
    const petalsContainer = document.getElementById("petals-container");
    const sparklesContainer = document.getElementById("sparkles-container");

    const petalColors = ["#C2185B", "#E91E63", "#D81B60", "#F06292"];
    for (let i = 0; i < 18; i++) {
        const petal = document.createElement("div");
        petal.classList.add("petal");
        const size = Math.random() * 12 + 10;
        petal.style.width = `${size}px`;
        petal.style.height = `${size * 0.8}px`;
        petal.style.left = `${Math.random() * 100}%`;
        petal.style.backgroundColor = petalColors[Math.floor(Math.random() * petalColors.length)];
        petal.style.animationDuration = `${Math.random() * 6 + 7}s`;
        petal.style.animationDelay = `${Math.random() * 5}s`;
        petalsContainer.appendChild(petal);
    }
    for (let i = 0; i < 22; i++) {
        const sparkle = document.createElement("div");
        sparkle.classList.add("sparkle");
        const size = Math.random() * 4 + 2;
        sparkle.style.width = `${size}px`;
        sparkle.style.height = `${size}px`;
        sparkle.style.left = `${Math.random() * 100}%`;
        sparkle.style.top = `${Math.random() * 100}%`;
        sparkle.style.animationDuration = `${Math.random() * 3 + 2}s`;
        sparkle.style.animationDelay = `${Math.random() * 3}s`;
        sparklesContainer.appendChild(sparkle);
    }
}

const bgMusic = document.getElementById("bg-music");
const musicToggle = document.getElementById("music-toggle");
const localVideo = document.getElementById("local-video");
let isMusicPlaying = false;

function initAudioAndVideo() {
    bgMusic.src = CONFIG.fichierMusique;
    bgMusic.volume = 0.45;

    musicToggle.addEventListener("click", () => {
        if (isMusicPlaying) {
            bgMusic.pause();
            musicToggle.textContent = "🔇";
            isMusicPlaying = false;
        } else {
            bgMusic.play().then(() => {
                musicToggle.textContent = "🎵";
                isMusicPlaying = true;
            }).catch(() => {});
        }
    });

    localVideo.src = CONFIG.fichierVideo;

    localVideo.addEventListener("play", () => {
        if (isMusicPlaying) bgMusic.pause();
    });
    localVideo.addEventListener("pause", () => {
        if (isMusicPlaying) bgMusic.play().catch(() => {});
    });
    localVideo.addEventListener("ended", () => {
        if (isMusicPlaying) bgMusic.play().catch(() => {});
    });
}

function startBackgroundMusic() {
    if (isMusicPlaying) return;
    bgMusic.play().then(() => {
        isMusicPlaying = true;
        musicToggle.classList.remove("hidden");
        musicToggle.textContent = "🎵";
    }).catch(() => {});
}

function showScreen(screenId) {
    if (screenId !== "step-fireworks") {
        stopFireworks();
    }
    if (screenId !== "step-video" && !localVideo.paused) {
        localVideo.pause();
    }

    document.querySelectorAll(".screen").forEach((sec) => {
        sec.classList.add("hidden");
    });

    const target = document.getElementById(screenId);
    if (target) {
        target.classList.remove("hidden");
        window.scrollTo({ top: 0, behavior: "smooth" });

        if (screenId === "step-fireworks") {
            launchFireworksSequence();
        } else if (screenId === "step-letter") {
            animateLetterParagraphs();
        }
    }
}

function initNavigation() {
    document.getElementById("btn-start").addEventListener("click", () => {
        startBackgroundMusic();
        showScreen("step-verify-1");
    });

    document.getElementById("btn-to-video").addEventListener("click", () => {
        showScreen("step-video");
    });

    document.getElementById("btn-to-letter").addEventListener("click", () => {
        showScreen("step-letter");
    });

    document.getElementById("btn-to-final").addEventListener("click", () => {
        showScreen("step-final");
    });

    document.querySelectorAll(".btn-back").forEach((btn) => {
        btn.addEventListener("click", () => {
            const targetScreen = btn.getAttribute("data-target");
            if (targetScreen) showScreen(targetScreen);
        });
    });
}
function initVerifications() {
    const choicesBox = document.getElementById("verify-1-choices");
    const errorBox1 = document.getElementById("verify-1-error");

    document.getElementById("btn-yes").addEventListener("click", () => {
        errorBox1.classList.add("hidden");
        showScreen("step-verify-2");
    });

    document.getElementById("btn-no").addEventListener("click", () => {
        choicesBox.classList.add("hidden");
        errorBox1.classList.remove("hidden");
    });

    document.getElementById("btn-retry-1").addEventListener("click", () => {
        errorBox1.classList.add("hidden");
        choicesBox.classList.remove("hidden");
    });

    const dobInput = document.getElementById("dob-input");
    dobInput.addEventListener("input", (e) => {
        let val = e.target.value.replace(/\D/g, "");
        if (val.length >= 3 && val.length <= 4) {
            val = val.slice(0, 2) + "/" + val.slice(2);
        } else if (val.length >= 5) {
            val = val.slice(0, 2) + "/" + val.slice(2, 4) + "/" + val.slice(4, 8);
        }
        e.target.value = val;
    });

    const dobForm = document.getElementById("dob-form");
    const errorBox2 = document.getElementById("verify-2-error");

    dobForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const enteredDate = dobInput.value.trim();

        if (enteredDate === CONFIG.dateNaissanceAttendue) {
            errorBox2.classList.add("hidden");
            dobInput.value = "";
            showScreen("step-fireworks");
        } else {
            dobForm.classList.add("hidden");
            errorBox2.classList.remove("hidden");
        }
    });

    document.getElementById("btn-retry-2").addEventListener("click", () => {
        errorBox2.classList.add("hidden");
        dobForm.classList.remove("hidden");
        dobInput.value = "";
        dobInput.focus();
    });
}

const canvas = document.getElementById("fireworks-canvas");
const ctx = canvas.getContext("2d");
let fireworksAnimId = null;
let rockets = new Array();
let particles = new Array();
let isFireworksRunning = false;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);

class Rocket {
    constructor() {
        this.x = Math.random() * (canvas.width * 0.8) + canvas.width * 0.1;
        this.y = canvas.height;
        this.targetY = Math.random() * (canvas.height * 0.4) + canvas.height * 0.12;
        this.speed = Math.random() * 3 + 5.5;
        this.color = this.randomColor();
    }

    randomColor() {
        const colors = ["#FFD700", "#FF1493", "#FFFFFF", "#FF69B4", "#FFA500", "#FF4081"];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        this.y -= this.speed;
        if (this.y <= this.targetY) {
            this.explode();
            return false;
        }
        return true;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
    }

    explode() {
        const particleCount = 45;
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle(this.x, this.y, this.color));
        }
    }
}

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 4.5 + 1.5;
        this.vx = Math.cos(angle) * velocity;
        this.vy = Math.sin(angle) * velocity;
        this.alpha = 1;
        this.decay = Math.random() * 0.018 + 0.014;
        this.gravity = 0.06;
    }

    update() {
        this.vx *= 0.98;
        this.vy *= 0.98;
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
        return this.alpha > 0;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.restore();
    }
}

function animateFireworks() {
    if (!isFireworksRunning) return;

    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "lighter";

    if (Math.random() < 0.08 && rockets.length < 5) {
        rockets.push(new Rocket());
    }

    rockets = rockets.filter((rocket) => {
        rocket.draw();
        return rocket.update();
    });

    particles = particles.filter((particle) => {
        particle.draw();
        return particle.update();
    });

    fireworksAnimId = requestAnimationFrame(animateFireworks);
}

function launchFireworksSequence() {
    resizeCanvas();
    canvas.classList.add("active");
    isFireworksRunning = true;
    rockets = [new Rocket(), new Rocket()];
    particles = new Array();
    animateFireworks();

    const text1 = document.getElementById("fw-text-1");
    const text2 = document.getElementById("fw-text-2");
    const btnNext = document.getElementById("btn-to-video");

    text1.className = "fw-title hidden-text";
    text2.className = "fw-subtitle hidden-text";
    btnNext.className = "btn-gold hidden-btn";

    setTimeout(() => {
        text1.classList.remove("hidden-text");
        text1.classList.add("show-text");
    }, 600);

    setTimeout(() => {
        text2.classList.remove("hidden-text");
        text2.classList.add("show-text");
    }, 1800);

    setTimeout(() => {
        btnNext.classList.remove("hidden-btn");
        btnNext.classList.add("show-btn");
    }, 3400);
}

function stopFireworks() {
    isFireworksRunning = false;
    canvas.classList.remove("active");
    if (fireworksAnimId) {
        cancelAnimationFrame(fireworksAnimId);
        fireworksAnimId = null;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function animateLetterParagraphs() {
    const paragraphs = document.querySelectorAll(".letter-para");
    paragraphs.forEach((p, index) => {
        p.classList.remove("visible");
        setTimeout(() => {
            p.classList.add("visible");
        }, index * 450 + 200);
    });
}
