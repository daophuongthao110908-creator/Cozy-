/* ==========================================================================
   Cozy AI Marketing Agent — Brand Data & Initial Demo Dataset
   ========================================================================== */

const COZY_BRAND = {
  name: 'Trà Cozy',
  product: 'Trà Cozy túi lọc',
  variants: [
    'Trà Nhài Cozy túi lọc',
    'Trà Sen Cozy túi lọc',
    'Trà Đào Sả Cozy túi lọc',
    'Trà Xanh Thái Nguyên Cozy túi lọc',
    'Trà Đen Cozy túi lọc'
  ],
  complianceRule:
    'Không tự ý đưa ra các tuyên bố về công dụng sức khỏe hoặc chữa bệnh nếu không có nguồn xác thực.'
};

const CUSTOMER_SEGMENTS = {
  millennials: {
    id: 'millennials',
    label: 'Millennials & Nhân viên văn phòng',
    shortLabel: 'Millennials / Văn phòng',
    needs: 'Sự tiện lợi, pha nhanh trong giờ làm việc, hương vị thanh nhẹ giúp thư giãn và tập trung tinh thần.',
    behaviors: 'Thường tìm kiếm mẹo cân bằng công việc, giải pháp đồ uống thay thế cà phê buổi chiều trên Facebook và TikTok.',
    insight: 'Muốn một tách trà thơm ngon chỉ trong 2 phút tại bàn làm việc mà không cần lích kích ấm chén.',
    toneOfVoice: 'Tinh tế, đồng cảm nhịp sống công sở, gọn gàng, truyền cảm hứng tích cực.'
  },
  genz: {
    id: 'genz',
    label: 'Gen Z đô thị',
    shortLabel: 'Gen Z đô thị',
    needs: 'Trải nghiệm mới mẻ, tính thẩm mỹ cao (aesthetic), dễ biến tấu pha chế tại nhà hoặc mang đi.',
    behaviors: 'Hoạt động mạnh trên TikTok & Facebook, thích video ngắn 20–45s, bắt trend âm nhạc và nội dung giải trí.',
    insight: 'Trà túi lọc không hề "cũ kỹ" nếu được biến tấu thành món trà trái cây mát lạnh chuẩn gu Gen Z.',
    toneOfVoice: 'Trẻ trung, bắt trend tự nhiên, gần gũi, dí dỏm, nhịp điệu nhanh.'
  },
  family: {
    id: 'family',
    label: 'Gia đình & Người tiêu dùng đại chúng',
    shortLabel: 'Gia đình / Đại chúng',
    needs: 'Sản phẩm quen thuộc, an tâm sử dụng hằng ngày, tiện lợi khi pha đãi khách hoặc sum họp gia đình.',
    behaviors: 'Thường xem Facebook, quan tâm các câu chuyện đời sống ấm áp, mẹo nội trợ và tương tác cộng đồng.',
    insight: 'Một hộp Trà Cozy túi lọc luôn sẵn trong bếp giúp cả nhà có ngay tách trà thơm gắn kết mỗi ngày.',
    toneOfVoice: 'Ấm áp, chân thành, gần gũi, dễ hiểu, đề cao sự gắn kết gia đình.'
  }
};

const STATUS_LABELS = {
  pending_approval: 'Chờ phê duyệt',
  approved: 'Đã phê duyệt',
  published: 'Đã đăng',
  rejected: 'Từ chối'
};

const INITIAL_SOCIAL_TRENDS = [
  {
    id: 'trend-fb-1',
    platform: 'Facebook',
    title: 'Storytelling Gia đình & Khoảnh khắc đời thường',
    description: 'Bài viết kể chuyện ấm áp, gần gũi về sinh hoạt gia đình và bữa trà cuối tuần đang có tỷ lệ chia sẻ cao trên Facebook.',
    keywords: ['gia đình', 'sum họp', 'cuối tuần', 'cả nhà', 'storytelling', 'trà sen'],
    trendScore: 91,
    growth: '+28%',
    peakTime: '19:30 – 21:00'
  },
  {
    id: 'trend-fb-2',
    platform: 'Facebook',
    title: 'Mini-game Trắc nghiệm & Bình chọn cộng đồng',
    description: 'Nội dung hỏi đáp, chọn tính cách theo hương vị (1-4) giúp tăng mạnh bình luận tự nhiên và kéo reach trên Facebook.',
    keywords: ['minigame', 'trắc nghiệm', 'bình chọn', 'cộng đồng', 'tính cách', 'team'],
    trendScore: 89,
    growth: '+34%',
    peakTime: '11:30 – 13:00'
  },
  {
    id: 'trend-fb-3',
    platform: 'Facebook',
    title: 'Setup Góc làm việc tối giản & Trà chiều văn phòng',
    description: 'Ảnh chụp góc bàn làm việc gọn gàng kết hợp đồ uống tiện lợi thu hút nhóm Millennials & nhân viên văn phòng.',
    keywords: ['văn phòng', 'bàn làm việc', 'tối giản', 'buổi sáng', 'công sở', 'tiện lợi'],
    trendScore: 84,
    growth: '+19%',
    peakTime: '08:30 – 09:30'
  },
  {
    id: 'trend-tt-1',
    platform: 'TikTok',
    title: 'Home-Cafe DIY 30s & Biến tấu trà trái cây',
    description: 'Video tự pha chế nhanh tại nhà với âm thanh đá lạnh, transition biến hình đang viral mạnh trong cộng đồng Gen Z.',
    keywords: ['home-cafe', 'biến tấu', 'đào sả', 'chill', 'gen z', 'trái cây', 'diy'],
    trendScore: 96,
    growth: '+45%',
    peakTime: '18:00 – 20:30'
  },
  {
    id: 'trend-tt-2',
    platform: 'TikTok',
    title: 'POV Công sở & ASMR Pha trà 2 phút',
    description: 'Video POV góc nhìn thứ nhất kèm âm thanh rót nước thư giãn lúc 14h chiều đạt tỷ lệ xem hết video (Retention) cao.',
    keywords: ['pov', 'asmr', '2 phút', '14h', 'buồn ngủ', 'deadline', 'trà nhài'],
    trendScore: 92,
    growth: '+31%',
    peakTime: '13:30 – 15:00'
  },
  {
    id: 'trend-tt-3',
    platform: 'TikTok',
    title: 'Review chân thực & Thói quen sống gọn',
    description: 'Người xem TikTok ưu tiên nội dung thực tế, minh bạch thành phần, không phóng đại công dụng sản phẩm.',
    keywords: ['chân thực', 'túi lọc', 'mộc mạc', 'tiện lợi', 'hằng ngày'],
    trendScore: 82,
    growth: '+16%',
    peakTime: '20:00 – 22:00'
  }
];

const INITIAL_CONTENTS = [
  {
    id: 'cozy-101',
    createdAt: '2026-12-15T09:30:00Z',
    scheduleDate: '2026-12-16',
    status: 'published',
    topic: '2 phút nạp năng lượng buổi chiều tại văn phòng với Trà Nhài Cozy túi lọc',
    segmentId: 'millennials',
    platform: 'TikTok',
    format: 'Video ngắn TikTok (20-45s)',
    agent1: {
      segmentId: 'millennials',
      segmentName: 'Millennials & Nhân viên văn phòng',
      needs: 'Pha trà nhanh gọn tại bàn làm việc, tránh cảm giác uể oải lúc 14h.',
      behaviors: 'Lướt TikTok giờ nghỉ trưa, thích video thực tế ngắn gọn.',
      insight: 'Dân văn phòng cần một nghi thức "reset" 2 phút giữa deadline mà không tốn thời gian pha cầu kỳ.',
      direction: 'Video POV bàn làm việc kết hợp âm thanh rót nước thư giãn (ASMR).'
    },
    agent2: {
      theme: 'Nghi thức 2 phút reset giữa giờ làm việc',
      pillar: 'Tiện lợi mỗi ngày',
      platform: 'TikTok',
      format: 'Video ngắn TikTok (20-45s)',
      scheduleDate: '2026-12-16',
      rationale: 'Đánh trúng khung giờ 14h00 buồn ngủ của nhân viên văn phòng.'
    },
    agent3: {
      title: '14h chiều buồn ngủ? Thử ngay "nghi thức 2 phút" cùng Trà Nhài Cozy!',
      hook: 'Đừng vội gọi ly trà sữa 50k nữa, thử cách dân văn phòng tỉnh táo chỉ với 2 phút này xem!',
      caption: 'Deadline dí tới nơi nhưng mắt cứ díp lại? Chỉ cần 1 gói Trà Nhài Cozy túi lọc + nước nóng 2 phút là có ngay tách trà thơm dịu, nhẹ nhàng lấy lại nhịp làm việc. Tiện lợi gọn gàng ngay tại bàn làm việc!',
      script: [
        '0-3s (Hook): Cận cảnh nhân viên văn phòng ngáp dài trước màn hình laptop lúc 14:00. Text: "14h chiều buồn ngủ?"',
        '4-15s (Bối cảnh): Bàn làm việc bừa bộn giấy tờ, không có thời gian đi mua nước. Tay rút 1 gói Trà Nhài Cozy túi lọc từ hộp để bàn.',
        '16-30s (Giải pháp): Rót nước nóng vào cốc thủy tinh, nhúng túi lọc Trà Nhài Cozy, hương nhài thoang thoảng (ASMR tiếng nước rót). Nhấp một ngụm mỉm cười.',
        '31-40s (CTA): Quay lại gõ phím đầy năng lượng. Text: "Trà Cozy túi lọc - Tiện lợi chuẩn gu văn phòng. Thử ngay hôm nay!"'
      ],
      cta: 'Lưu ngay mẹo trà chiều này và tag đồng nghiệp hay buồn ngủ lúc 14h nhé!',
      hashtags: '#TraCozy #TraCozyTuiLoc #TraChieuVanPhong #DanVanPhong #TraNhaiCozy',
      tone: 'Tinh tế, đồng cảm nhịp sống công sở'
    },
    agent4: {
      passed: true,
      score: 96,
      spellingCheck: 'Đạt — Không phát hiện lỗi chính tả.',
      brandAlignment: 'Đạt — Nhấn mạnh đúng sự tiện lợi và hương vị Trà Cozy túi lọc.',
      healthClaimCheck: 'An toàn — Không có tuyên bố chữa bệnh hay công dụng sức khỏe thiếu căn cứ.',
      audienceFit: '96% phù hợp với Millennials & Nhân viên văn phòng.',
      suggestions: ['Có thể thêm cảnh zoom nhẹ vào bao bì Trà Nhài Cozy ở giây 22 để tăng nhận diện.']
    },
    metrics: { views: 48500, reach: 39200, engagement: 3420, ctr: 4.8 }
  },
  {
    id: 'cozy-102',
    createdAt: '2026-12-17T10:00:00Z',
    scheduleDate: '2026-12-18',
    status: 'published',
    topic: 'Biến tấu Trà Đào Sả Cozy túi lọc thành món đồ uống chuẩn quán tại nhà',
    segmentId: 'genz',
    platform: 'TikTok',
    format: 'Giải trí & Bắt trend',
    agent1: {
      segmentId: 'genz',
      segmentName: 'Gen Z đô thị',
      needs: 'Đồ uống đẹp mắt, tự pha theo trend tiết kiệm chi phí nhưng vẫn sang xịn.',
      behaviors: 'Thích video transition nhanh, nhạc trending, công thức DIY 30 giây.',
      insight: 'Gen Z thích tự tay pha món "signature" tại phòng trọ/căn hộ để quay story check-in.',
      direction: 'Video DIY biến hình nhanh trên nền nhạc beat bắt tai.'
    },
    agent2: {
      theme: 'Home-Cafe 30 giây cùng Trà Đào Sả Cozy',
      pillar: 'Trải nghiệm & Thẩm mỹ',
      platform: 'TikTok',
      format: 'Video ngắn TikTok (20-45s)',
      scheduleDate: '2026-12-18',
      rationale: 'Tối ưu lượt lưu (Save) và chia sẻ nhờ công thức pha chế dễ làm.'
    },
    agent3: {
      title: 'Tự làm Trà Đào Sả chuẩn quán chỉ với 1 gói Trà Cozy túi lọc',
      hook: 'Ai bảo ở nhà không uống được trà đào cam sả xịn như ngoài tiệm?',
      caption: 'Chỉ mất chưa tới 3 phút với 1 gói Trà Đào Sả Cozy túi lọc, thêm vài viên đá lạnh và lát cam tươi là có ngay ly trà chill hết nấc. Vừa đẹp ảnh story vừa cực kỳ tiết kiệm!',
      script: [
        '0-3s (Hook): Cầm ly trà thành phẩm lắc nhẹ với đá viên kêu leng keng. Text: "Home-cafe chỉ tốn 5k?"',
        '4-15s (Chuẩn bị): Xé gói Trà Đào Sả Cozy túi lọc, ủ với 80ml nước nóng trong 2 phút.',
        '16-30s (Biến hình): Transition búng tay — đổ trà vào ly đầy đá, thêm lát cam và nhánh sả.',
        '31-42s (CTA): Uống thử và gật gù cực thích. Text: "Comment công thức bạn thích nhất với Trà Cozy nhé!"'
      ],
      cta: 'Thả tim và lưu lại công thức Home-Cafe cuối tuần này liền tay!',
      hashtags: '#TraCozy #TraDaoSaCozy #HomeCafe #GenZChill #TikTokFood',
      tone: 'Trẻ trung, bắt trend, năng lượng tích cực'
    },
    agent4: {
      passed: true,
      score: 98,
      spellingCheck: 'Đạt — Chính tả chuẩn xác.',
      brandAlignment: 'Đạt — Nổi bật tính thẩm mỹ và sự sáng tạo với Trà Cozy túi lọc.',
      healthClaimCheck: 'An toàn — Nội dung thuần trải nghiệm pha chế và thưởng thức.',
      audienceFit: '98% phù hợp với Gen Z đô thị.',
      suggestions: ['Giữ nguyên nhịp chuyển cảnh nhanh ở giây 16 để tối ưu tỷ lệ xem hết video.']
    },
    metrics: { views: 84200, reach: 69500, engagement: 6890, ctr: 5.9 }
  },
  {
    id: 'cozy-103',
    createdAt: '2026-12-18T14:20:00Z',
    scheduleDate: '2026-12-19',
    status: 'published',
    topic: 'Câu chuyện ấm trà Sen Cozy sum họp cuối tuần của gia đình Việt',
    segmentId: 'family',
    platform: 'Facebook',
    format: 'Storytelling thưởng trà',
    agent1: {
      segmentId: 'family',
      segmentName: 'Gia đình & Người tiêu dùng đại chúng',
      needs: 'Sản phẩm quen thuộc, dễ pha cho ông bà bố mẹ cùng thưởng thức khi sum vầy.',
      behaviors: 'Đọc bài chia sẻ cảm xúc trên Facebook, bình luận kể chuyện gia đình.',
      insight: 'Tách trà thơm là cái cớ để cả nhà ngồi lại trò chuyện lâu hơn sau bữa cơm.',
      direction: 'Bài viết Storytelling ấm áp kèm hình ảnh gia đình quây quần.'
    },
    agent2: {
      theme: 'Vị trà quen thuộc gắn kết bữa trà gia đình',
      pillar: 'Kết nối gia đình',
      platform: 'Facebook',
      format: 'Storytelling thưởng trà',
      scheduleDate: '2026-12-19',
      rationale: 'Facebook có tỷ lệ tương tác cao với nội dung gia đình vào cuối tuần.'
    },
    agent3: {
      title: 'Chẳng cần dịp đặc biệt, chỉ cần ấm Trà Sen Cozy là cả nhà có chuyện để kể',
      hook: 'Có những buổi tối cuối tuần, niềm vui chỉ giản dị nằm trong mùi hương sen thoang thoảng nơi phòng khách...',
      caption: 'Sau một tuần ai cũng bận rộn với công việc và học tập, khoảnh khắc cả nhà quây quần bên bàn trà luôn thật đáng quý.\n\nChỉ cần vài phút pha ấm Trà Sen Cozy túi lọc, hương sen dịu nhẹ lan tỏa, chẳng cần cầu kỳ nhưng ai cũng thấy ấm lòng. Quen thuộc, tiện lợi và trọn vẹn hương vị cho mọi thế hệ trong gia đình.',
      script: [
        'Định dạng Facebook Post (Ảnh + Storytelling):',
        'Ảnh 1: Bố mẹ và con cái trò chuyện bên bàn trà ấm áp, hộp Trà Sen Cozy đặt gọn trên khay.',
        'Ảnh 2: Cận cảnh tách trà vàng óng nghi ngút khói cùng túi lọc Trà Sen Cozy.'
      ],
      cta: 'Cuối tuần này nhà bạn thường uống vị trà nào? Chia sẻ cùng Cozy ở phần bình luận nhé!',
      hashtags: '#TraCozy #TraSenCozy #AmTraGiaDinh #KhoanhKhacSumVay #TraTuiLoc',
      tone: 'Ấm áp, chân thành, gần gũi'
    },
    agent4: {
      passed: true,
      score: 95,
      spellingCheck: 'Đạt — Câu chữ mượt mà, không lỗi chính tả.',
      brandAlignment: 'Đạt — Truyền tải trọn vẹn tinh thần gần gũi của Trà Cozy.',
      healthClaimCheck: 'An toàn — Không chứa tuyên bố sức khỏe thiếu căn cứ.',
      audienceFit: '95% phù hợp với Gia đình & Người tiêu dùng đại chúng.',
      suggestions: ['Khuyến khích dùng ánh sáng vàng ấm cho bộ ảnh minh họa.']
    },
    metrics: { views: 31400, reach: 26800, engagement: 2540, ctr: 3.9 }
  },
  {
    id: 'cozy-104',
    createdAt: '2026-12-20T08:45:00Z',
    scheduleDate: '2026-12-23',
    status: 'approved',
    topic: 'Minigame: Chọn vị Trà Cozy túi lọc đại diện cho tính cách của bạn',
    segmentId: 'genz',
    platform: 'Facebook',
    format: 'Tương tác cộng đồng',
    agent1: {
      segmentId: 'genz',
      segmentName: 'Gen Z đô thị',
      needs: 'Nội dung vui nhộn, mang tính cá nhân hóa để khoe với bạn bè.',
      behaviors: 'Thích bình luận chọn đáp án, tag bạn bè vào các bài trắc nghiệm nhanh.',
      insight: 'Gen Z thích gắn tính cách của mình với hương vị đồ uống yêu thích.',
      direction: 'Bài viết tương tác bình chọn theo 4 hương vị Trà Cozy túi lọc.'
    },
    agent2: {
      theme: 'Trắc nghiệm vui: Vị Trà Cozy nào là "chân ái" của bạn?',
      pillar: 'Cộng đồng yêu trà',
      platform: 'Facebook',
      format: 'Tương tác cộng đồng',
      scheduleDate: '2026-12-23',
      rationale: 'Tăng lượng bình luận tự nhiên và độ phủ thương hiệu.'
    },
    agent3: {
      title: 'Chọn 1 vị Trà Cozy túi lọc — Đoán ngay gu thưởng trà của bạn!',
      hook: 'Team Trà Đào Sả năng động hay Team Trà Nhài nhẹ nhàng? Comment số của bạn ngay bên dưới!',
      caption: 'Mỗi hương vị Trà Cozy túi lọc đều mang một sắc thái riêng:\n1️⃣ Trà Đào Sả: Tươi mới, luôn tràn đầy năng lượng bắt trend.\n2️⃣ Trà Nhài: Thanh tao, thích góc quán yên tĩnh và deadline gọn gàng.\n3️⃣ Trà Sen: Ấm áp, coi trọng những cuộc trò chuyện chân thành.\n4️⃣ Trà Xanh Thái Nguyên: Đậm đà, rõ ràng và quyết đoán.\n\nBạn thuộc team nào? Comment con số và tag đứa bạn thân vào kiểm chứng nhé!',
      script: [
        'Định dạng Facebook Interactive Carousel:',
        'Slide 1: Bìa câu hỏi "Vị Trà Cozy nào là bạn?" với 4 hộp trà nổi bật.',
        'Slide 2-5: Mô tả từng tính cách gắn với 4 vị trà túi lọc.'
      ],
      cta: 'Bình luận số từ 1–4 và tag ngay 1 người bạn hợp cạ thưởng trà!',
      hashtags: '#TraCozy #TraCozyTuiLoc #TeamTraCozy #CongDongYeuTra',
      tone: 'Vui vẻ, tương tác cao, trẻ trung'
    },
    agent4: {
      passed: true,
      score: 94,
      spellingCheck: 'Đạt — Không có lỗi chính tả.',
      brandAlignment: 'Đạt — Giới thiệu tự nhiên 4 dòng sản phẩm Trà Cozy túi lọc.',
      healthClaimCheck: 'An toàn — Không có tuyên bố y tế/sức khỏe.',
      audienceFit: '94% phù hợp với Gen Z đô thị.',
      suggestions: ['Đã sẵn sàng đưa vào lịch đăng tải ngày 23/12.']
    },
    metrics: null
  },
  {
    id: 'cozy-105',
    createdAt: '2026-12-21T15:10:00Z',
    scheduleDate: '2026-12-24',
    status: 'pending_approval',
    topic: 'Góc bàn làm việc tối giản cùng hộp Trà Đen Cozy túi lọc buổi sáng',
    segmentId: 'millennials',
    platform: 'Facebook',
    format: 'Giới thiệu sản phẩm',
    agent1: {
      segmentId: 'millennials',
      segmentName: 'Millennials & Nhân viên văn phòng',
      needs: 'Khởi đầu ngày làm việc gọn gàng, tỉnh táo nhẹ nhàng với hương vị trà đậm vừa phải.',
      behaviors: 'Yêu thích setup bàn làm việc gọn gàng, đọc review ngắn trên Facebook.',
      insight: 'Hộp Trà Đen Cozy túi lọc nhỏ gọn giúp tiết kiệm không gian bàn làm việc.',
      direction: 'Bài giới thiệu sản phẩm kết hợp góc làm việc tối giản.'
    },
    agent2: {
      theme: 'Setup bàn làm việc tinh gọn với Trà Đen Cozy túi lọc',
      pillar: 'Tiện lợi mỗi ngày',
      platform: 'Facebook',
      format: 'Giới thiệu sản phẩm',
      scheduleDate: '2026-12-24',
      rationale: 'Phù hợp đọc vào buổi sáng trước giờ làm.'
    },
    agent3: {
      title: 'Bí quyết khởi đầu buổi sáng 8h30 nhẹ nhàng của dân công sở',
      hook: 'Chỉ cần một góc bàn gọn gàng và một tách Trà Đen Cozy túi lọc thơm đậm là đủ hứng khởi cho cả buổi sáng!',
      caption: 'Không cần phải xếp hàng chờ mua nước mỗi sáng. Với hộp Trà Đen Cozy túi lọc đặt ngay góc bàn, bạn chỉ mất 2 phút để có một tách trà nóng thơm đậm đà, dễ uống cùng sữa tươi hoặc thưởng thức nguyên bản.\n\nTiện lợi, gọn nhẹ và tiết kiệm thời gian cho mọi ngày đi làm bận rộn.',
      script: [
        'Định dạng Facebook Single Post / Album 3 ảnh:',
        'Ảnh 1: Bàn làm việc tối giản với laptop, sổ tay và tách Trà Đen Cozy.',
        'Ảnh 2: Gói trà túi lọc tiện lợi, sạch sẽ.',
        'Ảnh 3: Pha biến tấu trà đen sữa nhanh gọn tại văn phòng.'
      ],
      cta: 'Bạn thường uống trà nguyên bản hay pha thêm sữa buổi sáng? Bình luận bên dưới nhé!',
      hashtags: '#TraCozy #TraDenCozy #VanPhongToiGian #TraTuiLocTienLoi',
      tone: 'Tinh tế, thực tế, chuyên nghiệp'
    },
    agent4: {
      passed: true,
      score: 95,
      spellingCheck: 'Đạt — Không phát hiện lỗi chính tả.',
      brandAlignment: 'Đạt — Đúng định vị tiện lợi, quen thuộc của Trà Cozy.',
      healthClaimCheck: 'An toàn — Không có tuyên bố sức khỏe thiếu căn cứ.',
      audienceFit: '95% phù hợp với Millennials & Nhân viên văn phòng.',
      suggestions: ['Nội dung đạt chuẩn, sẵn sàng trình quản trị viên phê duyệt.']
    },
    metrics: null
  },
  {
    id: 'cozy-106',
    createdAt: '2026-12-22T09:15:00Z',
    scheduleDate: '2026-12-25',
    status: 'pending_approval',
    topic: 'Trà Xanh Cozy túi lọc giúp thanh lọc cơ thể và giảm cân nhanh chóng',
    segmentId: 'family',
    platform: 'TikTok',
    format: 'Giới thiệu sản phẩm',
    agent1: {
      segmentId: 'family',
      segmentName: 'Gia đình & Người tiêu dùng đại chúng',
      needs: 'Đồ uống hằng ngày dễ uống, phù hợp thói quen sinh hoạt tại nhà.',
      behaviors: 'Quan tâm đến sự an toàn và thông tin minh bạch của sản phẩm.',
      insight: 'Người tiêu dùng gia đình cần thông tin chân thật, tránh phóng đại công dụng.',
      direction: 'Giới thiệu hương vị trà xanh tự nhiên, dễ pha cho cả nhà.'
    },
    agent2: {
      theme: 'Trà Xanh Cozy túi lọc — Hương vị mộc mạc cho bữa trà hằng ngày',
      pillar: 'Giới thiệu sản phẩm',
      platform: 'TikTok',
      format: 'Video ngắn TikTok (20-45s)',
      scheduleDate: '2026-12-25',
      rationale: 'Cần truyền tải đúng hương vị và sự tiện lợi, tránh cam kết y tế.'
    },
    agent3: {
      title: 'Thưởng thức Trà Xanh Cozy túi lọc mỗi ngày cho cảm giác nhẹ nhàng',
      hook: 'Muốn thanh lọc cơ thể và giảm cân nhanh chóng? Hãy thử ngay tách Trà Xanh Cozy mỗi sáng!',
      caption: 'Trà Xanh Thái Nguyên Cozy túi lọc mang đến hương vị trà xanh quen thuộc, giúp bạn thư giãn sau bữa ăn và hỗ trợ thanh lọc cơ thể, giảm cân tự nhiên mỗi ngày. Pha nhanh chỉ trong 2 phút ngay tại nhà!',
      script: [
        '0-3s (Hook): Cảnh pha tách trà xanh nóng. Text: "Thanh lọc cơ thể, giảm cân mỗi ngày?"',
        '4-15s: Giới thiệu hộp Trà Xanh Cozy túi lọc trong gian bếp gia đình.',
        '16-30s: Nhúng túi lọc, nước trà xanh trong đẹp mắt.',
        '31-40s (CTA): Cả nhà cùng thưởng thức trà sau bữa cơm.'
      ],
      cta: 'Đặt ngay hộp Trà Xanh Cozy túi lọc cho gian bếp gia đình bạn!',
      hashtags: '#TraCozy #TraXanhCozy #TraGiaDinh #TraTuiLoc',
      tone: 'Gần gũi, gia đình'
    },
    agent4: {
      passed: false,
      score: 62,
      spellingCheck: 'Đạt — Không có lỗi chính tả.',
      brandAlignment: 'Cần điều chỉnh — Có yếu tố phóng đại công dụng chưa được xác thực.',
      healthClaimCheck: 'CẢNH BÁO: Phát hiện cụm từ tuyên bố công dụng sức khỏe chưa có nguồn xác thực ("thanh lọc cơ thể", "giảm cân"). Vi phạm quy tắc thương hiệu Trà Cozy!',
      audienceFit: '75% phù hợp gia đình nhưng cần sửa thông điệp cho an toàn và chân thực.',
      suggestions: [
        'Thay thế "thanh lọc cơ thể, giảm cân nhanh chóng" bằng "hương vị trà xanh thanh mát, dễ chịu sau bữa ăn".',
        'Bấm nút Edit để chỉnh sửa hoặc Reject để AI viết lại đúng chuẩn thương hiệu.'
      ]
    },
    metrics: null
  }
];
