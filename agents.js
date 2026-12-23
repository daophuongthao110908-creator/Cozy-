/* ==========================================================================
   Cozy AI Marketing Agent — 5-Agent Agentic Pipeline
   Supports OpenAI API (when API Key is provided) & Smart Demo Mode
   ========================================================================== */

const HEALTH_CLAIM_PATTERNS = [
  { regex: /chữa\s*bệnh|trị\s*bệnh|điều\s*trị/i, label: 'tuyên bố chữa/điều trị bệnh' },
  { regex: /giảm\s*cân|đốt\s*mỡ|tiêu\s*mỡ/i, label: 'tuyên bố giảm cân' },
  { regex: /thanh\s*lọc\s*cơ\s*thể|thải\s*độc|detox/i, label: 'tuyên bố thanh lọc/thải độc cơ thể' },
  { regex: /trị\s*mất\s*ngủ|chữa\s*mất\s*ngủ/i, label: 'tuyên bố trị mất ngủ' },
  { regex: /ngăn\s*ngừa\s*ung\s*thư|kháng\s*viêm|hạ\s*huyết\s*áp/i, label: 'tuyên bố y tế chưa xác thực' }
];

const SPELLING_TYPOS = ['dươc', 'khuân', 'nghỉa', 'thưỡng', 'túi lộc', 'côzy'];

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function detectVariantFromTopic(topic) {
  const lower = topic.toLowerCase();
  if (lower.includes('đào sả') || lower.includes('đào')) return 'Trà Đào Sả Cozy túi lọc';
  if (lower.includes('nhài')) return 'Trà Nhài Cozy túi lọc';
  if (lower.includes('sen')) return 'Trà Sen Cozy túi lọc';
  if (lower.includes('xanh') || lower.includes('thái nguyên')) return 'Trà Xanh Thái Nguyên Cozy túi lọc';
  if (lower.includes('đen')) return 'Trà Đen Cozy túi lọc';
  return 'Trà Cozy túi lọc';
}

function inferSegmentFromTopic(topic) {
  const lower = topic.toLowerCase();
  if (lower.includes('gen z') || lower.includes('trend') || lower.includes('biến hình') || lower.includes('sinh viên') || lower.includes('chill')) {
    return 'genz';
  }
  if (lower.includes('gia đình') || lower.includes('bố mẹ') || lower.includes('cả nhà') || lower.includes('ông bà') || lower.includes('cuối tuần')) {
    return 'family';
  }
  return 'millennials';
}

async function callOpenAIJson(systemPrompt, userPrompt, settings) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.apiKey}`
    },
    body: JSON.stringify({
      model: settings.model || 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      temperature: 0.7,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API lỗi (${response.status}): ${errText.slice(0, 140)}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  return JSON.parse(content);
}

/* --------------------------------------------------------------------------
   Agent 1: Customer Insight Agent
   -------------------------------------------------------------------------- */
const CustomerInsightAgent = {
  async run({ topic, preferredSegment }, settings) {
    if (settings?.apiKey) {
      try {
        const sys = `Bạn là Agent 1 - Customer Insight Agent cho thương hiệu Trà Cozy (sản phẩm: Trà Cozy túi lọc).
Phân loại yêu cầu vào đúng 1 trong 3 nhóm: "millennials" (Millennials & nhân viên văn phòng), "genz" (Gen Z đô thị), "family" (Gia đình & người tiêu dùng đại chúng).
Trả về JSON với các khóa: segmentId, segmentName, needs, behaviors, insight, direction.`;
        const usr = `Chủ đề: "${topic}". Nhóm gợi ý: "${preferredSegment}".`;
        const res = await callOpenAIJson(sys, usr, settings);
        if (res.segmentId && CUSTOMER_SEGMENTS[res.segmentId]) return res;
      } catch (e) {
        console.warn('Agent 1 fallback to Demo Mode:', e.message);
      }
    }

    await delay(550);
    const segId = preferredSegment && preferredSegment !== 'auto'
      ? preferredSegment
      : inferSegmentFromTopic(topic);
    const seg = CUSTOMER_SEGMENTS[segId];

    return {
      segmentId: seg.id,
      segmentName: seg.label,
      needs: seg.needs,
      behaviors: seg.behaviors,
      insight: `Với chủ đề "${topic.slice(0, 65)}${topic.length > 65 ? '...' : ''}", ${seg.insight}`,
      direction:
        seg.id === 'genz'
          ? 'Tập trung nhịp điệu nhanh, hình ảnh bắt mắt, yếu tố sáng tạo & bắt trend.'
          : seg.id === 'family'
          ? 'Khai thác sự quen thuộc, ấm áp, dễ pha chế cho sinh hoạt hằng ngày tại nhà.'
          : 'Nhấn mạnh sự tiện lợi 2 phút tại văn phòng, tinh tế và tiết kiệm thời gian.'
    };
  }
};

/* --------------------------------------------------------------------------
   Agent 2: Content Strategy Agent
   -------------------------------------------------------------------------- */
const ContentStrategyAgent = {
  async run({ topic, platform, format, scheduleDate, insightOutput }, settings) {
    if (settings?.apiKey) {
      try {
        const sys = `Bạn là Agent 2 - Content Strategy Agent cho Trà Cozy túi lọc.
Nhận insight từ Agent 1 và đề xuất chiến lược nội dung.
Trả về JSON với các khóa: theme, pillar, platform, format, scheduleDate, rationale.`;
        const usr = `Chủ đề: "${topic}". Nền tảng: "${platform}". Định dạng: "${format}". Ngày dự kiến: "${scheduleDate}". Insight Agent 1: ${JSON.stringify(insightOutput)}`;
        const res = await callOpenAIJson(sys, usr, settings);
        if (res.theme && res.pillar) return res;
      } catch (e) {
        console.warn('Agent 2 fallback to Demo Mode:', e.message);
      }
    }

    await delay(550);
    const pillarMap = {
      'Video ngắn TikTok (20-45s)': 'Tiện lợi & Trải nghiệm nhanh',
      'Storytelling thưởng trà': 'Storytelling & Gắn kết',
      'Giải trí & Bắt trend': 'Giải trí & Bắt trend',
      'Giới thiệu sản phẩm': 'Giới thiệu Trà Cozy túi lọc',
      'Tương tác cộng đồng': 'Cộng đồng yêu trà'
    };

    const variant = detectVariantFromTopic(topic);
    return {
      theme: `${variant}: ${topic.slice(0, 60)}${topic.length > 60 ? '...' : ''}`,
      pillar: pillarMap[format] || 'Tiện lợi mỗi ngày',
      platform,
      format,
      scheduleDate,
      rationale: `Tối ưu cho nhóm ${insightOutput.segmentName} trên ${platform} bằng định dạng ${format}.`
    };
  }
};

/* --------------------------------------------------------------------------
   Agent 3: AI Content Creator Agent
   -------------------------------------------------------------------------- */
const AIContentCreatorAgent = {
  async run({ topic, insightOutput, strategyOutput, rejectReason = '' }, settings) {
    const seg = CUSTOMER_SEGMENTS[insightOutput.segmentId] || CUSTOMER_SEGMENTS.millennials;
    const variant = detectVariantFromTopic(topic);

    if (settings?.apiKey) {
      try {
        const sys = `Bạn là Agent 3 - AI Content Creator Agent cho Trà Cozy túi lọc.
QUY TẮC BẮT BUỘC: Không tự ý đưa ra tuyên bố công dụng sức khỏe/chữa bệnh nếu không có nguồn xác thực.
Giọng văn mục tiêu: ${seg.toneOfVoice}.
Nếu định dạng là Video TikTok, viết kịch bản 20-45 giây chia rõ mốc thời gian (0-3s, 4-15s, 16-30s, 31-42s) dạng mảng chuỗi.
Trả về JSON với các khóa: title, hook, caption, script (mảng string), cta, hashtags, tone.`;
        const usr = `Chủ đề: "${topic}". Chiến lược: ${JSON.stringify(strategyOutput)}. ${rejectReason ? `Lý do bị từ chối trước đó (cần khắc phục): ${rejectReason}` : ''}`;
        const res = await callOpenAIJson(sys, usr, settings);
        if (res.title && res.caption) {
          res.script = Array.isArray(res.script) ? res.script : [String(res.script || '')];
          return res;
        }
      } catch (e) {
        console.warn('Agent 3 fallback to Demo Mode:', e.message);
      }
    }

    await delay(700);
    const isVideo = strategyOutput.platform === 'TikTok' || strategyOutput.format.includes('Video');
    const cleanTopic = rejectReason
      ? topic.replace(/thanh lọc cơ thể|giảm cân|chữa bệnh|trị mất ngủ/gi, 'thưởng thức hương vị thanh mát')
      : topic;

    let hook = '';
    let caption = '';
    let title = '';
    let cta = '';

    if (seg.id === 'genz') {
      title = `${variant} — Bắt nhịp chill cực cuốn trong 30 giây!`;
      hook = `Khoan lướt! Thử ngay cách pha ${variant} chuẩn gu Gen Z chỉ tốn 2 phút tại nhà!`;
      caption = `${cleanTopic}\n\nChỉ với 1 gói ${variant}, thêm chút đá lạnh hoặc biến tấu nhẹ là có ngay ly trà thơm mát, lên hình cực xinh. Không cần ra quán vẫn có đồ uống chuẩn vị mỗi ngày!`;
      cta = 'Thả tim, lưu ngay công thức và tag hội bạn thân vào thử liền nhé!';
    } else if (seg.id === 'family') {
      title = `Ấm áp khoảnh khắc gia đình cùng ${variant}`;
      hook = `Đôi khi niềm vui cả nhà chỉ gói gọn trong tách ${variant} thơm dịu mỗi ngày...`;
      caption = `${cleanTopic}\n\n${variant} mang đến hương vị quen thuộc, dễ pha và tiện lợi cho mọi thành viên trong gia đình. Chỉ vài phút hãm trà là cả nhà đã có ngay những tách trà ấm áp để cùng trò chuyện.`;
      cta = 'Gia đình bạn thường thưởng trà vào lúc nào trong ngày? Chia sẻ cùng Cozy nhé!';
    } else {
      title = `Giải pháp thưởng trà 2 phút tại văn phòng với ${variant}`;
      hook = `Bận rộn deadline nhưng vẫn muốn có tách trà thơm? Đây là mẹo 2 phút với ${variant}!`;
      caption = `${cleanTopic}\n\nĐược thiết kế dạng túi lọc tiện lợi, ${variant} giúp nhân viên văn phòng dễ dàng pha ngay tại bàn làm việc mà không cần dụng cụ cầu kỳ. Hương trà dịu nhẹ giúp bạn thư giãn và giữ nhịp làm việc hiệu quả.`;
      cta = 'Lưu lại ngay để áp dụng cho buổi trà chiều tại văn phòng hôm nay!';
    }

    const script = isVideo
      ? [
          `0-3s (Hook): Cận cảnh xé gói ${variant} và tiếng nước sôi rót vào ly. Text nổi bật: "${hook.slice(0, 58)}..."`,
          `4-15s (Bối cảnh): Tái hiện tình huống thực tế của ${seg.shortLabel} — bận rộn nhưng muốn thưởng thức đồ uống ngon.`,
          `16-32s (Sản phẩm Trà Cozy): Nhúng túi lọc ${variant}, màu trà vàng óng đẹp mắt, hương thơm lan tỏa tự nhiên.`,
          `33-42s (CTA): Nụ cười hài lòng khi nhấp ngụm trà. Text: "${variant} — Tiện lợi mọi lúc, trọn vị mỗi ngày!"`
        ]
      : [
          `Bố cục bài viết ${strategyOutput.platform} (${strategyOutput.format}):`,
          `Ảnh/Slide 1: Hình ảnh tách ${variant} đặt trong bối cảnh ${seg.shortLabel} với ánh sáng tự nhiên.`,
          `Ảnh/Slide 2: Cận cảnh hộp & túi lọc ${variant} nhấn mạnh sự tiện lợi, dễ sử dụng.`
        ];

    return {
      title,
      hook,
      caption,
      script,
      cta,
      hashtags: `#TraCozy #TraCozyTuiLoc #${seg.id === 'genz' ? 'GenZChill' : seg.id === 'family' ? 'TraGiaDinh' : 'TraVanPhong'} #ThuongTraMoiNgay`,
      tone: seg.toneOfVoice
    };
  }
};

/* --------------------------------------------------------------------------
   Agent 4: Content Quality Control Agent
   -------------------------------------------------------------------------- */
const ContentQualityControlAgent = {
  evaluateDeterministic({ creatorOutput, insightOutput }) {
    const combinedText = [
      creatorOutput.title,
      creatorOutput.hook,
      creatorOutput.caption,
      (creatorOutput.script || []).join(' '),
      creatorOutput.cta
    ].join(' ');

    const healthViolations = [];
    for (const rule of HEALTH_CLAIM_PATTERNS) {
      if (rule.regex.test(combinedText)) {
        healthViolations.push(rule.label);
      }
    }

    const spellingIssues = SPELLING_TYPOS.filter((w) => combinedText.toLowerCase().includes(w));
    const mentionsCozy = /cozy/i.test(combinedText);

    let score = 96;
    const suggestions = [];

    if (healthViolations.length > 0) {
      score -= 32;
      suggestions.push(
        `Loại bỏ các cụm từ ${healthViolations.join(', ')} vì chưa có nguồn xác thực. Thay bằng mô tả hương vị và sự tiện lợi.`
      );
    }
    if (spellingIssues.length > 0) {
      score -= 12;
      suggestions.push(`Kiểm tra lại chính tả ở các từ: ${spellingIssues.join(', ')}.`);
    }
    if (!mentionsCozy) {
      score -= 10;
      suggestions.push('Nên nhắc rõ tên sản phẩm "Trà Cozy túi lọc" để tăng nhận diện thương hiệu.');
    }

    if (suggestions.length === 0) {
      suggestions.push('Nội dung đạt chuẩn thương hiệu Trà Cozy, sẵn sàng trình quản trị viên phê duyệt.');
    }

    const passed = healthViolations.length === 0 && spellingIssues.length === 0 && mentionsCozy;

    return {
      passed,
      score: Math.max(40, score),
      spellingCheck:
        spellingIssues.length === 0
          ? 'Đạt — Không phát hiện lỗi chính tả.'
          : `Cần sửa — Phát hiện từ nghi ngờ sai chính tả: ${spellingIssues.join(', ')}.`,
      brandAlignment: mentionsCozy
        ? 'Đạt — Phù hợp định vị Trà Cozy túi lọc (tiện lợi, gần gũi, chân thực).'
        : 'Thiếu — Chưa nhấn mạnh rõ thương hiệu Trà Cozy.',
      healthClaimCheck:
        healthViolations.length === 0
          ? 'An toàn — Không có tuyên bố công dụng sức khỏe thiếu căn cứ.'
          : `CẢNH BÁO: Phát hiện ${healthViolations.join(', ')}! Vi phạm quy tắc nội dung Trà Cozy.`,
      audienceFit: `${passed ? 95 : 78}% phù hợp với nhóm ${insightOutput.segmentName}.`,
      suggestions
    };
  },

  async run({ creatorOutput, insightOutput, strategyOutput }, settings) {
    // Always run deterministic compliance rules first so health claims are never missed
    const deterministic = this.evaluateDeterministic({ creatorOutput, insightOutput });

    if (settings?.apiKey && deterministic.passed) {
      try {
        const sys = `Bạn là Agent 4 - Content Quality Control Agent cho Trà Cozy.
Kiểm tra: chính tả, định vị thương hiệu, tuyên bố sức khỏe không căn cứ, mức độ phù hợp khách hàng mục tiêu.
Trả về JSON: passed (boolean), score (0-100), spellingCheck, brandAlignment, healthClaimCheck, audienceFit, suggestions (mảng string).`;
        const usr = `Nội dung cần duyệt: ${JSON.stringify(creatorOutput)}. Đối tượng: ${insightOutput.segmentName}. Chiến lược: ${JSON.stringify(strategyOutput)}`;
        const res = await callOpenAIJson(sys, usr, settings);
        if (typeof res.score === 'number' && Array.isArray(res.suggestions)) {
          return res;
        }
      } catch (e) {
        console.warn('Agent 4 fallback to deterministic QC:', e.message);
      }
    }

    await delay(500);
    return deterministic;
  }
};

/* --------------------------------------------------------------------------
   Agent 5: Forecast & Marketing Performance Agent
   Evaluates approved & published content against Facebook & Social trends
   -------------------------------------------------------------------------- */
const MarketingPerformanceAgent = {
  forecastContent(item, trends) {
    const platformTrends = trends.filter((t) => t.platform === item.platform);
    const candidateTrends = platformTrends.length > 0 ? platformTrends : trends;

    const text = [
      item.topic,
      item.format,
      item.agent2?.pillar,
      item.agent3?.title,
      item.agent3?.hook,
      item.agent3?.caption
    ]
      .join(' ')
      .toLowerCase();

    let bestTrend = candidateTrends[0];
    let bestHits = -1;

    candidateTrends.forEach((trend) => {
      const hits = (trend.keywords || []).filter((kw) => text.includes(kw.toLowerCase())).length;
      if (hits > bestHits) {
        bestHits = hits;
        bestTrend = trend;
      }
    });

    const qcScore = item.agent4?.score || 85;
    const trendScore = bestTrend ? bestTrend.trendScore : 82;
    const hitBonus = Math.min(10, Math.max(0, bestHits) * 4);
    const trendFitScore = Math.min(99, Math.round(trendScore * 0.65 + qcScore * 0.28 + hitBonus));

    const baseReach = item.platform === 'TikTok' ? 32000 : 18500;
    const segMultiplier = item.segmentId === 'genz' ? 1.35 : item.segmentId === 'millennials' ? 1.15 : 1.05;
    const fitMultiplier = trendFitScore / 80;

    const predictedReach = Math.round((baseReach * segMultiplier * fitMultiplier) / 100) * 100;
    const engRate = item.platform === 'TikTok' ? 0.088 : 0.074;
    const predictedEngagement = Math.round((predictedReach * engRate * (trendFitScore / 88)) / 10) * 10;
    const predictedCtr = Number((3.1 + (trendFitScore - 70) * 0.095).toFixed(1));

    const potentialLevel =
      trendFitScore >= 88 ? 'Tiềm năng cao' : trendFitScore >= 76 ? 'Khả quan' : 'Cần tối ưu thêm';

    return {
      trendFitScore,
      predictedReach,
      predictedEngagement,
      predictedCtr,
      potentialLevel,
      matchedTrend: bestTrend ? bestTrend.title : 'Xu hướng chung mạng xã hội',
      peakTime: bestTrend ? bestTrend.peakTime : '19:00 – 21:00'
    };
  },

  refreshTrends(currentTrends) {
    return currentTrends.map((t) => {
      const delta = Math.floor(Math.random() * 7) - 3; // -3 to +3
      const nextScore = Math.min(99, Math.max(75, t.trendScore + delta));
      const growthNum = Math.max(10, parseInt(t.growth.replace(/\D/g, ''), 10) + delta);
      return {
        ...t,
        trendScore: nextScore,
        growth: `+${growthNum}%`
      };
    });
  },

  run({ contents, trends = INITIAL_SOCIAL_TRENDS }) {
    const eligible = contents.filter((c) => c.status === 'approved' || c.status === 'published');

    if (eligible.length === 0) {
      return {
        summary: 'Chưa có bài viết nào được phê duyệt (Approved) để dự báo khả năng tiếp cận & tương tác.',
        highlights: ['Hãy vào Approval Center để phê duyệt ít nhất 1 bài viết, Agent 5 sẽ tự động đối chiếu với xu hướng Facebook & TikTok.'],
        recommendations: ['Ưu tiên sản xuất nội dung bám sát các xu hướng đang tăng trưởng trên Facebook & TikTok.']
      };
    }

    const enriched = eligible.map((item) => ({
      item,
      forecast: this.forecastContent(item, trends)
    }));

    const totalPredReach = enriched.reduce((s, e) => s + e.forecast.predictedReach, 0);
    const totalPredEng = enriched.reduce((s, e) => s + e.forecast.predictedEngagement, 0);
    const avgCtr = (enriched.reduce((s, e) => s + e.forecast.predictedCtr, 0) / enriched.length).toFixed(1);

    const topPost = [...enriched].sort((a, b) => b.forecast.trendFitScore - a.forecast.trendFitScore)[0];
    const fbTrends = trends.filter((t) => t.platform === 'Facebook').sort((a, b) => b.trendScore - a.trendScore);
    const topFbTrend = fbTrends[0];

    const approvedOnly = enriched.filter((e) => e.item.status === 'approved');

    return {
      summary: `Đã đánh giá ${eligible.length} bài viết đã duyệt (${approvedOnly.length} bài chờ đăng, ${eligible.length - approvedOnly.length} bài đã đăng) dựa trên ${trends.length} tín hiệu xu hướng Facebook & TikTok. Tổng tiếp cận dự báo đạt ${totalPredReach.toLocaleString('vi-VN')} và ${totalPredEng.toLocaleString('vi-VN')} tương tác (CTR dự kiến ${avgCtr}%).`,
      highlights: [
        `Bài có điểm khớp xu hướng cao nhất: "${topPost.item.agent3.title}" (${topPost.forecast.trendFitScore}% — khớp trend "${topPost.forecast.matchedTrend}").`,
        topFbTrend
          ? `Xu hướng Facebook nổi bật nhất hiện tại: "${topFbTrend.title}" (Điểm nóng ${topFbTrend.trendScore}/100, tăng trưởng ${topFbTrend.growth}).`
          : 'Đang theo dõi tín hiệu Facebook.',
        `Khung giờ vàng đề xuất cho bài dẫn đầu: ${topPost.forecast.peakTime}.`
      ],
      recommendations: [
        approvedOnly.length > 0
          ? `Bài "${approvedOnly[0].item.agent3.title}" dự báo đạt ${approvedOnly[0].forecast.predictedReach.toLocaleString('vi-VN')} tiếp cận — nên lên lịch đăng vào khung ${approvedOnly[0].forecast.peakTime}.`
          : 'Hãy tạo và phê duyệt thêm nội dung mới để liên tục dự báo hiệu quả trước khi đăng.',
        'Trên Facebook, ưu tiên bài tương tác bình chọn (1-4) và Storytelling gia đình để tận dụng đà tăng trưởng reach tự nhiên.',
        'Sau khi bài đã đăng có số liệu thực tế, cập nhật lại để đối chiếu sai số giữa Dự báo và Thực tế.'
      ]
    };
  }
};
