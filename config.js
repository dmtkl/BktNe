// =========================================================================
// FILE CẤU HÌNH NỘI DUNG TỎ TÌNH (BẠN CÓ THỂ TỰ DO SỬA THEO Ý THÍCH TẠI ĐÂY)
// =========================================================================

const CONFIG = {
  // 1. Tiêu đề hiển thị trên thanh trình duyệt & màn hình bắt đầu
  pageTitle: "Gửi người anh thương ❤️",
  
  // 2. Màn hình mở đầu (Chạm vào để bắt đầu mở quà và phát nhạc)
  intro: {
    badge: "Bất ngờ dành cho em ✨",
    heading: "Chạm vào màn hình để mở",
    hint: "Bật âm lượng lên một chút nha 🎧"
  },

  // 3. Đếm ngược trước khi hiện lời nhắn
  countdown: [3, 2, 1],

  // 4. Danh sách các câu tỏ tình hiển thị lần lượt (y hệt video)
  // Bạn có thể thêm, bớt hoặc đổi câu chữ tùy thích
  messages: [
    "Anh muốn tiến xa hơn trong",
    "mối quan hệ này em biết không",
    "Anh biết ơn em thật nhiều",
    "Em đồng ý",
    "Làm bạn gái Anh nhé"
  ],

  // Thời gian hiển thị mỗi câu (mili-giây, 2800 = 2.8 giây)
  messageDelay: 2800,

  // 5. Câu hỏi chốt và các nút bấm
  proposal: {
    question: "Làm bạn gái Anh nhé ❤️",
    btnYes: "Em đồng ý ❤️",
    btnNo: "Không thèm 😜",
    // Lời nhắn ngọt ngào hiện ra sau khi bạn nữ bấm "Em đồng ý"
    successTitle: "Yêu em rất nhiều! 🥰",
    successMessage: "Cảm ơn em vì đã đồng ý! Từ hôm nay anh sẽ luôn ở bên, che chở và làm cho em hạnh phúc mỗi ngày."
  },

  // 6. Nhạc nền
  // Bạn có thể chép file nhạc của bạn vào thư mục audio/ đặt tên là love_song.mp3
  // Hoặc điền link nhạc trực tiếp (.mp3) vào bên dưới
  musicUrl: "audio/love_song.mp3",

  // 7. Màu sắc hiệu ứng (Màu hạt trái tim)
  colors: {
    heartParticle: "#ff4d6d",      // Màu hồng ngọt ngào của hạt trái tim
    heartGlow: "#ff758f",          // Ánh hào quang phát sáng
    matrixText: "rgba(255, 180, 200, 0.35)", // Màu chữ ma trận mờ phía sau
    accentColor: "#ff477e"
  },

  // 8. Từ ngữ bay trong nền ma trận (Romantic Matrix Rain)
  matrixWords: [
    "Anh yêu em", "I love you", "Em à", "My girl", "Thương em", 
    "Forever", "Cùng nhau", "Hạnh phúc", "❤️", "Bên em", 
    "Yêu em", "Gặp em", "Định mệnh", "Sweetheart", "Ánh mắt ấy",
    "1314", "520", "Nụ cười của em", "Chỉ mình em"
  ]
};
