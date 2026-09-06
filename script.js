/**
 * TRÌNH ĐIỀU KHIỂN CHÍNH - WEB TỎ TÌNH QUÉT MÃ QR (ĐỒNG BỘ VIDEO TIKTOK)
 */

(function () {
  'use strict';

  // 1. Cấu hình mặc định phòng ngừa nếu chưa nạp config.js
  const cfg = window.CONFIG || {
    countdown: [3, 2, 1],
    messages: [
      "Anh muốn tiến xa hơn trong",
      "mối quan hệ này em biết không",
      "Anh biết ơn em thật nhiều",
      "Em đồng ý",
      "Làm bạn gái Anh nhé"
    ],
    messageDelay: 2800,
    proposal: {
      question: "Làm bạn gái Anh nhé ❤️",
      btnYes: "Em đồng ý ❤️",
      btnNo: "Không thèm 😜",
      successTitle: "Yêu em rất nhiều! 🥰",
      successMessage: "Cảm ơn em vì đã đồng ý! Từ hôm nay anh sẽ luôn ở bên, che chở và làm cho em hạnh phúc mỗi ngày."
    },
    musicUrl: "audio/love_song.mp3",
    colors: {
      heartParticle: "#ff4d6d",
      heartGlow: "#ff758f",
      matrixText: "rgba(255, 180, 200, 0.35)",
      accentColor: "#ff477e"
    },
    matrixWords: ["Anh yêu em", "I love you", "Thương em", "Forever", "❤️", "1314", "520", "My girl"]
  };

  // 2. Tham chiếu DOM
  const bgMusic = document.getElementById('bgMusic');
  const startOverlay = document.getElementById('startOverlay');
  const startBtn = document.getElementById('startBtn');
  const musicToggle = document.getElementById('musicToggle');
  const musicIconOn = document.getElementById('musicIconOn');
  const musicIconOff = document.getElementById('musicIconOff');

  const countdownBox = document.getElementById('countdownBox');
  const countdownNumber = document.getElementById('countdownNumber');
  const messageBox = document.getElementById('messageBox');
  const messageText = document.getElementById('messageText');
  const proposalBox = document.getElementById('proposalBox');
  const proposalQuestion = document.getElementById('proposalQuestion');
  const btnYes = document.getElementById('btnYes');
  const btnNo = document.getElementById('btnNo');
  const successCard = document.getElementById('successCard');
  const successTitle = document.getElementById('successTitle');
  const successMessage = document.getElementById('successMessage');

  // Đổ text từ CONFIG vào DOM nếu có
  if (cfg.intro) {
    const badgeEl = document.getElementById('introBadge');
    const headEl = document.getElementById('introHeading');
    const hintEl = document.getElementById('introHint');
    if (badgeEl && cfg.intro.badge) badgeEl.textContent = cfg.intro.badge;
    if (headEl && cfg.intro.heading) headEl.textContent = cfg.intro.heading;
    if (hintEl && cfg.intro.hint) hintEl.textContent = cfg.intro.hint;
  }
  if (cfg.proposal) {
    if (proposalQuestion && cfg.proposal.question) proposalQuestion.textContent = cfg.proposal.question;
    if (btnYes && cfg.proposal.btnYes) btnYes.textContent = cfg.proposal.btnYes;
    if (btnNo && cfg.proposal.btnNo) btnNo.textContent = cfg.proposal.btnNo;
    if (successTitle && cfg.proposal.successTitle) successTitle.textContent = cfg.proposal.successTitle;
    if (successMessage && cfg.proposal.successMessage) successMessage.textContent = cfg.proposal.successMessage;
  }

  // 3. Thiết lập các Canvas
  const matrixCanvas = document.getElementById('matrixCanvas');
  const mCtx = matrixCanvas.getContext('2d');

  const heartCanvas = document.getElementById('heartCanvas');
  const hCtx = heartCanvas.getContext('2d');

  const sparkleCanvas = document.getElementById('sparkleCanvas');
  const sCtx = sparkleCanvas.getContext('2d');

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = window.devicePixelRatio || 1;

  function resizeCanvases() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = window.devicePixelRatio || 1;

    [matrixCanvas, heartCanvas, sparkleCanvas].forEach(c => {
      c.width = width * dpr;
      c.height = height * dpr;
      const ctx = c.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    });

    initMatrixRain();
    initHeartParticles();
  }

  window.addEventListener('resize', resizeCanvases);
  window.addEventListener('orientationchange', resizeCanvases);

  // =========================================================================
  // CANVAS 1: MATRIX DIGITAL RAIN CHỮ TÌNH YÊU
  // =========================================================================
  let matrixColumns = [];
  const matrixFontSize = 14;

  function initMatrixRain() {
    matrixColumns = [];
    const colCount = Math.floor(width / 42);
    for (let i = 0; i < colCount; i++) {
      matrixColumns.push({
        x: i * 42 + Math.random() * 10,
        y: Math.random() * -height,
        speed: 0.8 + Math.random() * 1.6,
        word: cfg.matrixWords[Math.floor(Math.random() * cfg.matrixWords.length)],
        opacity: 0.15 + Math.random() * 0.4,
        size: 11 + Math.random() * 5
      });
    }
  }

  function drawMatrixRain() {
    mCtx.clearRect(0, 0, width, height);
    mCtx.textAlign = 'center';

    matrixColumns.forEach(col => {
      mCtx.font = `${col.size}px 'Montserrat', sans-serif`;
      mCtx.fillStyle = `rgba(255, 140, 175, ${col.opacity})`;
      mCtx.shadowColor = cfg.colors.heartGlow || '#ff758f';
      mCtx.shadowBlur = 4;
      mCtx.fillText(col.word, col.x, col.y);

      col.y += col.speed;
      if (col.y > height + 40) {
        col.y = -30;
        col.word = cfg.matrixWords[Math.floor(Math.random() * cfg.matrixWords.length)];
        col.opacity = 0.15 + Math.random() * 0.45;
      }
    });

    mCtx.shadowBlur = 0;
  }

  // =========================================================================
  // CANVAS 2: TRÁI TIM HẠT ÁNH SÁNG PHÁT SÁNG (PARTICLE HEART)
  // =========================================================================
  let heartParticles = [];
  const TOTAL_HEART_PARTICLES = 480;
  let heartVisible = false;
  let heartScaleTarget = 1;
  let heartScaleCurrent = 0;

  // Công thức toán học tạo hình trái tim (Parametric Heart Equation)
  function getHeartPoint(t) {
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    return { x, y };
  }

  function initHeartParticles() {
    heartParticles = [];
    const baseRadius = Math.min(width, height) / 38; // Tự co giãn theo màn hình

    for (let i = 0; i < TOTAL_HEART_PARTICLES; i++) {
      const t = (i / TOTAL_HEART_PARTICLES) * Math.PI * 2;
      const pt = getHeartPoint(t);
      
      // Tạo một số hạt ở viền chính, một số hạt trôi nhẹ xung quanh tạo độ lấp lánh
      const spread = (Math.random() - 0.5) * 16;
      const innerSpread = Math.random() > 0.7 ? (Math.random() * 0.85) : 1;

      heartParticles.push({
        baseX: pt.x * baseRadius * innerSpread + spread,
        baseY: pt.y * baseRadius * innerSpread + spread,
        x: pt.x * baseRadius * innerSpread + spread,
        y: pt.y * baseRadius * innerSpread + spread,
        size: Math.random() * 2.5 + 1.2,
        alpha: Math.random() * 0.7 + 0.3,
        twinkleSpeed: 0.02 + Math.random() * 0.05,
        twinklePhase: Math.random() * Math.PI * 2,
        driftX: (Math.random() - 0.5) * 0.8,
        driftY: (Math.random() - 0.5) * 0.8,
        color: Math.random() > 0.25 ? (cfg.colors.heartParticle || '#ff4d6d') : '#ffffff'
      });
    }
  }

  let heartBeatTime = 0;

  function drawHeart() {
    hCtx.clearRect(0, 0, width, height);

    if (!heartVisible && heartScaleCurrent <= 0.01) return;

    // Nhẹ nhàng phóng to / thu nhỏ khi bật tắt
    heartScaleCurrent += (heartScaleTarget - heartScaleCurrent) * 0.05;

    heartBeatTime += 0.04;
    // Hiệu ứng nhịp đập tim (nhịp kép đập-đập như tim thật)
    const beat = 1 + 0.08 * Math.sin(heartBeatTime * 3) * Math.pow(Math.abs(Math.sin(heartBeatTime * 1.5)), 3);
    const centerX = width / 2;
    const centerY = height / 2;

    hCtx.save();
    hCtx.translate(centerX, centerY);

    heartParticles.forEach(p => {
      p.twinklePhase += p.twinkleSpeed;
      const currentAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.twinklePhase));

      const px = (p.baseX + Math.sin(p.twinklePhase) * 2) * beat * heartScaleCurrent;
      const py = (p.baseY + Math.cos(p.twinklePhase) * 2) * beat * heartScaleCurrent;

      hCtx.fillStyle = p.color;
      hCtx.shadowColor = cfg.colors.heartGlow || '#ff758f';
      hCtx.shadowBlur = 8;
      hCtx.globalAlpha = Math.max(0, Math.min(1, currentAlpha));

      hCtx.beginPath();
      hCtx.arc(px, py, p.size, 0, Math.PI * 2);
      hCtx.fill();
    });

    hCtx.restore();
    hCtx.shadowBlur = 0;
    hCtx.globalAlpha = 1;
  }

  // =========================================================================
  // CANVAS 3: TƯƠNG TÁC CHẠM & PHÁO HOA LÃNG MẠN (SPARKLES & CONFETTI)
  // =========================================================================
  let sparkles = [];

  function createSparkle(x, y, count = 12, isLoveConfetti = false) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (isLoveConfetti ? 4 : 2) + Math.random() * (isLoveConfetti ? 6 : 3.5);
      sparkles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isLoveConfetti ? 2.5 : 0),
        size: Math.random() * (isLoveConfetti ? 5 : 3.5) + 2,
        color: ['#ff4d6d', '#ff758f', '#ffccd5', '#ffffff', '#ffd166'][Math.floor(Math.random() * 5)],
        alpha: 1,
        decay: Math.random() * 0.02 + 0.015,
        gravity: 0.08,
        isHeart: isLoveConfetti && Math.random() > 0.4
      });
    }
  }

  function drawSparkles() {
    sCtx.clearRect(0, 0, width, height);

    for (let i = sparkles.length - 1; i >= 0; i--) {
      const p = sparkles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.98;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        sparkles.splice(i, 1);
        continue;
      }

      sCtx.save();
      sCtx.globalAlpha = p.alpha;
      sCtx.fillStyle = p.color;
      sCtx.shadowColor = p.color;
      sCtx.shadowBlur = 6;

      if (p.isHeart) {
        // Vẽ tim bay nhỏ
        sCtx.font = `${p.size * 3}px serif`;
        sCtx.fillText('❤️', p.x, p.y);
      } else {
        sCtx.beginPath();
        sCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        sCtx.fill();
      }

      sCtx.restore();
    }
  }

  // Lắng nghe sự kiện chạm/click để bắn bụi sao
  window.addEventListener('pointerdown', (e) => {
    // Không bắn sparkle nếu bấm trực tiếp vào nút chức năng
    if (e.target.tagName === 'BUTTON') return;
    createSparkle(e.clientX, e.clientY, 10);
  });

  // =========================================================================
  // VÒNG LẶP RENDER CHÍNH (60 FPS)
  // =========================================================================
  function renderLoop() {
    drawMatrixRain();
    drawHeart();
    drawSparkles();
    requestAnimationFrame(renderLoop);
  }

  // =========================================================================
  // BỘ PHÁT NHẠC & SYNTHESIZER DỰ PHÒNG (ĐẢM BẢO LUÔN CÓ NHẠC 100%)
  // =========================================================================
  let audioContext = null;
  let isSynthesizedPlaying = false;
  let synthInterval = null;

  function playRomanticMelody() {
    if (isSynthesizedPlaying) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      audioContext = new AudioCtx();

      // Giai điệu nhẹ nhàng piano lofi C Major / A Minor
      const notes = [261.63, 329.63, 392.00, 523.25, 440.00, 392.00, 329.63, 293.66];
      let noteIdx = 0;

      synthInterval = setInterval(() => {
        if (!audioContext || audioContext.state === 'suspended') {
          audioContext && audioContext.resume();
        }
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[noteIdx % notes.length], audioContext.currentTime);

        gain.gain.setValueAtTime(0.001, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.12, audioContext.currentTime + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 1.2);

        osc.connect(gain);
        gain.connect(audioContext.destination);

        osc.start();
        osc.stop(audioContext.currentTime + 1.3);

        noteIdx++;
      }, 550);

      isSynthesizedPlaying = true;
    } catch (err) {
      console.warn('Audio fallback error:', err);
    }
  }

  function startMusic() {
    if (cfg.musicUrl) {
      bgMusic.src = cfg.musicUrl;
      const playPromise = bgMusic.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          musicToggle.classList.remove('hidden');
        }).catch(err => {
          console.log('File nhạc chưa sẵn sàng, kích hoạt giai điệu thay thế:', err);
          playRomanticMelody();
          musicToggle.classList.remove('hidden');
        });
      }
    } else {
      playRomanticMelody();
      musicToggle.classList.remove('hidden');
    }
  }

  musicToggle.addEventListener('click', () => {
    if (bgMusic.paused) {
      bgMusic.play();
      musicIconOn.classList.remove('hidden');
      musicIconOff.classList.add('hidden');
    } else {
      bgMusic.pause();
      musicIconOn.classList.add('hidden');
      musicIconOff.classList.remove('hidden');
    }
  });

  // =========================================================================
  // TIẾN TRÌNH KỊCH BẢN (TIMELINE CONTROLLER)
  // =========================================================================
  const sleep = (ms) => new Promise(res => setTimeout(res, ms));

  async function startExperience() {
    // 1. Ẩn màn hình mở đầu
    startOverlay.classList.add('hidden');
    startMusic();

    // Khởi tạo đồ họa
    resizeCanvases();
    renderLoop();

    await sleep(600);

    // 2. Chạy đếm ngược 3... 2... 1...
    countdownBox.classList.remove('hidden');
    const counts = cfg.countdown || [3, 2, 1];

    for (let i = 0; i < counts.length; i++) {
      countdownNumber.textContent = counts[i];
      // Kích hoạt lại animation CSS
      countdownNumber.style.animation = 'none';
      countdownNumber.offsetHeight; // trigger reflow
      countdownNumber.style.animation = 'countPulse 0.95s cubic-bezier(0.2, 0.8, 0.2, 1) forwards';
      createSparkle(width / 2, height / 2, 8);
      await sleep(1000);
    }

    // Ẩn đếm ngược
    countdownBox.classList.add('hidden');
    await sleep(300);

    // Kích hoạt nhẹ trái tim hạt nền
    heartVisible = true;
    heartScaleTarget = 0.9;

    // 3. Hiển thị từng câu tỏ tình
    messageBox.classList.remove('hidden');
    const msgs = cfg.messages || [];
    const delay = cfg.messageDelay || 2800;

    // Hiển thị các câu tâm sự đầu tiên
    for (let i = 0; i < msgs.length; i++) {
      messageText.textContent = msgs[i];
      // Reset animation
      messageText.style.animation = 'none';
      messageText.offsetHeight; // trigger reflow
      messageText.style.animation = 'textFadeIn 0.8s cubic-bezier(0.25, 1, 0.5, 1) forwards';

      // Nhấp nháy một chút bụi sao ở giữa màn hình
      createSparkle(width / 2, height / 2, 6);

      // Nếu là câu cuối cùng dạng câu hỏi tỏ tình, ta chuẩn bị chuyển sang Proposal Box
      if (i === msgs.length - 1) {
        await sleep(delay);
        break;
      }

      await sleep(delay);
    }

    messageBox.classList.add('hidden');
    await sleep(400);

    // 4. Hiển thị hộp câu hỏi chốt: "Làm bạn gái Anh nhé"
    proposalBox.classList.remove('hidden');
    heartScaleTarget = 1.05;
  }

  // =========================================================================
  // XỬ LÝ NÚT BẤM "KHÔNG THÈM" CHẠY TRỐN (RUNAWAY BUTTON)
  // =========================================================================
  function moveNoButton() {
    const maxX = 130;
    const maxY = 180;
    const randX = (Math.random() - 0.5) * maxX * 2;
    const randY = (Math.random() - 0.5) * maxY * 2;
    btnNo.style.transform = `translate3d(${randX}px, ${randY}px, 0)`;
  }

  btnNo.addEventListener('mouseenter', moveNoButton);
  btnNo.addEventListener('touchstart', (e) => {
    e.preventDefault();
    moveNoButton();
  });
  btnNo.addEventListener('click', (e) => {
    e.preventDefault();
    moveNoButton();
  });

  // =========================================================================
  // XỬ LÝ KHI BẤM "EM ĐỒNG Ý ❤️" (LOVE ACCEPTANCE)
  // =========================================================================
  btnYes.addEventListener('click', () => {
    // Ẩn proposal box
    proposalBox.classList.add('hidden');

    // Hiển thị khung thành công ngọt ngào
    successCard.classList.remove('hidden');

    // Phóng to trái tim hạt rực rỡ
    heartScaleTarget = 1.25;

    // Bắn pháo hoa trái tim liên tục trong 4 giây
    const interval = setInterval(() => {
      createSparkle(
        Math.random() * width,
        Math.random() * (height * 0.7),
        18,
        true
      );
    }, 250);

    setTimeout(() => {
      clearInterval(interval);
    }, 5000);
  });

  // =========================================================================
  // KHỞI ĐỘNG SỰ KIỆN
  // =========================================================================
  startBtn.addEventListener('click', startExperience);
  startOverlay.addEventListener('click', (e) => {
    if (e.target === startOverlay) startExperience();
  });

  // Khởi tạo ban đầu
  resizeCanvases();
})();
