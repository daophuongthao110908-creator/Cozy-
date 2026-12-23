/* ==========================================================================
   Cozy AI Marketing Agent — Main Application Controller
   ========================================================================== */

(function () {
  const VIEW_META = {
    dashboard: {
      title: 'Dashboard Tổng Quan',
      subtitle: 'Giám sát hệ thống 5 AI Agent sản xuất & quản trị nội dung Trà Cozy túi lọc'
    },
    generator: {
      title: 'AI Content Generator',
      subtitle: 'Khởi chạy luồng 4 Agent tự động: Insight → Strategy → Creator → Quality Control'
    },
    calendar: {
      title: 'Content Calendar',
      subtitle: 'Quản lý lịch đăng tải các nội dung Trà Cozy đã được phê duyệt'
    },
    approval: {
      title: 'Approval Center',
      subtitle: 'Kiểm duyệt bởi con người: Xem trước, Chỉnh sửa, Phê duyệt hoặc Yêu cầu AI tạo lại'
    },
    analytics: {
      title: 'Reach & Engagement Forecast',
      subtitle: 'Dự báo khả năng tiếp cận & tương tác bài viết đã duyệt dựa trên xu hướng Facebook và mạng xã hội'
    }
  };

  let state = {
    contents: [],
    trends: [],
    settings: { apiKey: '', model: 'gpt-4o-mini' },
    activeView: 'dashboard',
    selectedApprovalId: null,
    isEditingApproval: false,
    lastGeneratedId: null
  };

  // DOM helpers
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(message) {
    const container = $('#toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }

  function getDefaultScheduleDate() {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  }

  // Initialization
  function init() {
    state.contents = StorageService.loadContents();
    state.trends = StorageService.loadTrends();
    state.settings = StorageService.loadSettings();

    const dateInput = $('#scheduleDateInput');
    if (dateInput && !dateInput.value) {
      dateInput.value = getDefaultScheduleDate();
    }

    bindEvents();
    updateAiModeUI();
    renderAll();
  }

  function bindEvents() {
    // Sidebar navigation
    $$('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView(btn.dataset.view);
        $('#sidebar').classList.remove('open');
      });
    });

    // Quick navigation buttons
    $$('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.goto));
    });

    // Mobile menu
    $('#mobileMenuBtn').addEventListener('click', () => {
      $('#sidebar').classList.toggle('open');
    });

    // Quick prompt chips
    $$('.chip-btn[data-prompt]').forEach((chip) => {
      chip.addEventListener('click', () => {
        $('#topicInput').value = chip.dataset.prompt;
        $('#topicInput').focus();
      });
    });

    // Generator form
    $('#generatorForm').addEventListener('submit', handleGeneratePipeline);
    $('#btnGoToApproval').addEventListener('click', () => {
      if (state.lastGeneratedId) {
        state.selectedApprovalId = state.lastGeneratedId;
        state.isEditingApproval = false;
      }
      $('#approvalFilter').value = 'pending_approval';
      switchView('approval');
    });
    $('#btnResetPipeline').addEventListener('click', resetPipelineUI);

    // Calendar filters
    $('#calendarFilterStatus').addEventListener('change', renderCalendar);
    $('#calendarFilterPlatform').addEventListener('change', renderCalendar);

    // Approval filter
    $('#approvalFilter').addEventListener('change', () => {
      state.selectedApprovalId = null;
      state.isEditingApproval = false;
      renderApprovalCenter();
    });

    // Agent 5 re-run & Trend refresh
    $('#btnRunAgent5').addEventListener('click', () => {
      const report = MarketingPerformanceAgent.run({ contents: state.contents, trends: state.trends });
      StorageService.saveAgent5Report(report);
      renderAgent5Report(report);
      showToast('Agent 5 đã cập nhật dự báo tiếp cận & tương tác mới nhất!');
    });

    $('#btnRefreshTrends').addEventListener('click', () => {
      state.trends = MarketingPerformanceAgent.refreshTrends(state.trends);
      StorageService.saveTrends(state.trends);
      const report = MarketingPerformanceAgent.run({ contents: state.contents, trends: state.trends });
      StorageService.saveAgent5Report(report);
      renderAnalytics();
      showToast('Đã thu thập dữ liệu xu hướng Facebook & TikTok mới nhất!');
    });

    // Settings modal
    $('#btnOpenSettings').addEventListener('click', () => {
      $('#apiKeyInput').value = state.settings.apiKey || '';
      $('#modelSelect').value = state.settings.model || 'gpt-4o-mini';
      $('#settingsModal').classList.remove('hidden');
    });
    $('#btnCloseSettings').addEventListener('click', () => $('#settingsModal').classList.add('hidden'));
    $('#btnSaveSettings').addEventListener('click', () => {
      state.settings = {
        apiKey: $('#apiKeyInput').value.trim(),
        model: $('#modelSelect').value
      };
      StorageService.saveSettings(state.settings);
      updateAiModeUI();
      $('#settingsModal').classList.add('hidden');
      showToast(state.settings.apiKey ? 'Đã lưu OpenAI API Key!' : 'Đã chuyển sang Chế độ Demo.');
    });
    $('#btnClearApiKey').addEventListener('click', () => {
      $('#apiKeyInput').value = '';
      state.settings = { apiKey: '', model: $('#modelSelect').value };
      StorageService.saveSettings(state.settings);
      updateAiModeUI();
      $('#settingsModal').classList.add('hidden');
      showToast('Đã xóa API Key — hệ thống đang chạy Chế độ Demo.');
    });

    // Metrics modal
    $('#btnCloseMetrics').addEventListener('click', () => $('#metricsModal').classList.add('hidden'));
    $('#btnCancelMetrics').addEventListener('click', () => $('#metricsModal').classList.add('hidden'));
    $('#metricsForm').addEventListener('submit', handleSaveMetrics);

    // Reset demo data
    $('#btnResetDemo').addEventListener('click', () => {
      if (confirm('Khôi phục toàn bộ dữ liệu mẫu Trà Cozy ban đầu? Các nội dung bạn tạo thêm sẽ bị thay thế.')) {
        state.contents = StorageService.resetDemoData();
        state.trends = StorageService.loadTrends();
        state.selectedApprovalId = null;
        state.isEditingApproval = false;
        renderAll();
        showToast('Đã khôi phục dữ liệu mẫu Trà Cozy!');
      }
    });
  }

  function updateAiModeUI() {
    const dot = $('#aiModePill .status-dot');
    const text = $('#aiModeText');
    if (state.settings.apiKey) {
      dot.className = 'status-dot live';
      text.textContent = `OpenAI API (${state.settings.model})`;
    } else {
      dot.className = 'status-dot demo';
      text.textContent = 'Chế độ Demo (Mô phỏng AI)';
    }
  }

  function switchView(viewId) {
    state.activeView = viewId;
    $$('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.view === viewId));
    $$('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${viewId}`));
    const meta = VIEW_META[viewId] || VIEW_META.dashboard;
    $('#pageTitle').textContent = meta.title;
    $('#pageSubtitle').textContent = meta.subtitle;
    renderAll();
  }

  function renderAll() {
    updatePendingBadge();
    renderDashboard();
    renderCalendar();
    renderApprovalCenter();
    renderAnalytics();
  }

  function updatePendingBadge() {
    const count = state.contents.filter((c) => c.status === 'pending_approval').length;
    $('#pendingBadge').textContent = count;
  }

  /* --------------------------------------------------------------------------
     1. DASHBOARD VIEW
     -------------------------------------------------------------------------- */
  function renderDashboard() {
    const total = state.contents.length;
    const pending = state.contents.filter((c) => c.status === 'pending_approval').length;
    const approved = state.contents.filter((c) => c.status === 'approved').length;
    const publishedItems = state.contents.filter((c) => c.status === 'published');
    const published = publishedItems.length;
    const totalEng = publishedItems.reduce((s, c) => s + (c.metrics?.engagement || 0), 0);
    const avgCtr = publishedItems.length
      ? (publishedItems.reduce((s, c) => s + (c.metrics?.ctr || 0), 0) / publishedItems.length).toFixed(1)
      : '0.0';

    $('#dashboardKpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Tổng nội dung đã tạo</div>
        <div class="kpi-value">${total}</div>
        <div class="kpi-sub">Trà Cozy túi lọc</div>
      </div>
      <div class="kpi-card gold">
        <div class="kpi-label">Chờ phê duyệt</div>
        <div class="kpi-value">${pending}</div>
        <div class="kpi-sub">Cần quản trị viên duyệt</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Đã phê duyệt</div>
        <div class="kpi-value">${approved}</div>
        <div class="kpi-sub">Sẵn sàng trên lịch đăng</div>
      </div>
      <div class="kpi-card deep">
        <div class="kpi-label">Nội dung đã đăng</div>
        <div class="kpi-value">${published}</div>
        <div class="kpi-sub">Đang theo dõi hiệu quả</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Hiệu quả tương tác</div>
        <div class="kpi-value">${totalEng.toLocaleString('vi-VN')}</div>
        <div class="kpi-sub">CTR trung bình: ${avgCtr}%</div>
      </div>
    `;

    CozyCharts.renderSegmentComparison($('#dashboardSegmentChart'), state.contents);

    const recent = [...state.contents]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    $('#dashboardRecentList').innerHTML = recent
      .map(
        (item) => `
        <div class="recent-item">
          <div>
            <div class="recent-item-title">${escapeHtml(item.agent3.title)}</div>
            <div class="recent-item-meta">${escapeHtml(item.platform)} · ${escapeHtml(CUSTOMER_SEGMENTS[item.segmentId]?.shortLabel || '')} · Lịch: ${escapeHtml(item.scheduleDate)}</div>
          </div>
          <span class="badge badge-${item.status}">${STATUS_LABELS[item.status]}</span>
        </div>
      `
      )
      .join('');
  }

  /* --------------------------------------------------------------------------
     2. AI CONTENT GENERATOR (5-AGENT PIPELINE)
     -------------------------------------------------------------------------- */
  function setStepVisual(stepNum, mode, stateText, bodyHtml) {
    const el = $(`.pipeline-step[data-step="${stepNum}"]`);
    el.classList.remove('running', 'done');
    if (mode) el.classList.add(mode);
    $(`#stepState${stepNum}`).textContent = stateText;
    if (bodyHtml !== undefined) {
      $(`#stepBody${stepNum}`).innerHTML = bodyHtml;
    }
  }

  function resetPipelineUI() {
    $('#pipelineResultActions').classList.add('hidden');
    $('#pipelineStatusText').textContent = 'Nhập chủ đề bên trái và bấm Generate Content để bắt đầu';
    setStepVisual(1, '', 'Chờ', '<p class="muted">Phân loại 3 nhóm khách hàng, xác định nhu cầu, hành vi & insight cốt lõi.</p>');
    setStepVisual(2, '', 'Chờ', '<p class="muted">Xây dựng chủ đề, Content Pillar, nền tảng & định dạng tối ưu.</p>');
    setStepVisual(3, '', 'Chờ', '<p class="muted">Sáng tác Hook, Caption, Kịch bản TikTok 20–45s, CTA & Hashtag.</p>');
    setStepVisual(4, '', 'Chờ', '<p class="muted">Kiểm duyệt chính tả, định vị Cozy, tuyên bố sức khỏe & đẩy sang Chờ phê duyệt.</p>');
  }

  async function handleGeneratePipeline(e) {
    e.preventDefault();
    const topic = $('#topicInput').value.trim();
    if (!topic) return;

    const preferredSegment = $('#segmentSelect').value;
    const platform = $('#platformSelect').value;
    const format = $('#formatSelect').value;
    const scheduleDate = $('#scheduleDateInput').value || getDefaultScheduleDate();

    const btn = $('#btnGenerate');
    btn.disabled = true;
    btn.textContent = '⏳ Đang chạy chuỗi 4 AI Agents...';
    $('#pipelineResultActions').classList.add('hidden');

    try {
      // Step 2: Agent 1
      $('#pipelineStatusText').textContent = 'Agent 1 (Customer Insight) đang phân tích nhóm khách hàng...';
      setStepVisual(1, 'running', 'Đang chạy...', '<p class="muted">Đang phân tích nhu cầu, hành vi và insight khách hàng Trà Cozy...</p>');
      const agent1 = await CustomerInsightAgent.run({ topic, preferredSegment }, state.settings);
      setStepVisual(
        1,
        'done',
        'Hoàn tất ✓',
        `<div class="agent-kv">
          <div class="agent-kv-label">Nhóm KH:</div><div><strong>${escapeHtml(agent1.segmentName)}</strong></div>
          <div class="agent-kv-label">Nhu cầu:</div><div>${escapeHtml(agent1.needs)}</div>
          <div class="agent-kv-label">Insight:</div><div>${escapeHtml(agent1.insight)}</div>
          <div class="agent-kv-label">Đề xuất hướng:</div><div>${escapeHtml(agent1.direction)}</div>
        </div>`
      );

      // Step 3: Agent 2
      $('#pipelineStatusText').textContent = 'Agent 2 (Content Strategy) đang xây dựng chiến lược...';
      setStepVisual(2, 'running', 'Đang chạy...', '<p class="muted">Đang xác định Content Pillar, định dạng và lịch đăng...</p>');
      const agent2 = await ContentStrategyAgent.run({ topic, platform, format, scheduleDate, insightOutput: agent1 }, state.settings);
      setStepVisual(
        2,
        'done',
        'Hoàn tất ✓',
        `<div class="agent-kv">
          <div class="agent-kv-label">Chủ đề:</div><div><strong>${escapeHtml(agent2.theme)}</strong></div>
          <div class="agent-kv-label">Content Pillar:</div><div>${escapeHtml(agent2.pillar)}</div>
          <div class="agent-kv-label">Nền tảng / Định dạng:</div><div>${escapeHtml(agent2.platform)} · ${escapeHtml(agent2.format)}</div>
          <div class="agent-kv-label">Ngày dự kiến:</div><div>${escapeHtml(agent2.scheduleDate)}</div>
        </div>`
      );

      // Step 4: Agent 3
      $('#pipelineStatusText').textContent = 'Agent 3 (AI Content Creator) đang sáng tác nội dung...';
      setStepVisual(3, 'running', 'Đang chạy...', '<p class="muted">Đang viết Hook, Caption, Kịch bản TikTok 20–45s, CTA & Hashtag...</p>');
      const agent3 = await AIContentCreatorAgent.run({ topic, insightOutput: agent1, strategyOutput: agent2 }, state.settings);
      setStepVisual(
        3,
        'done',
        'Hoàn tất ✓',
        `<div class="agent-kv">
          <div class="agent-kv-label">Tiêu đề:</div><div><strong>${escapeHtml(agent3.title)}</strong></div>
          <div class="agent-kv-label">Hook:</div><div>"${escapeHtml(agent3.hook)}"</div>
          <div class="agent-kv-label">Giọng văn:</div><div>${escapeHtml(agent3.tone)}</div>
          <div class="agent-kv-label">Hashtag:</div><div>${escapeHtml(agent3.hashtags)}</div>
        </div>`
      );

      // Step 5: Agent 4
      $('#pipelineStatusText').textContent = 'Agent 4 (Quality Control) đang kiểm duyệt nội dung...';
      setStepVisual(4, 'running', 'Đang kiểm duyệt...', '<p class="muted">Đang kiểm tra chính tả, định vị Trà Cozy và tuyên bố sức khỏe...</p>');
      const agent4 = await ContentQualityControlAgent.run({ creatorOutput: agent3, insightOutput: agent1, strategyOutput: agent2 }, state.settings);
      setStepVisual(
        4,
        'done',
        agent4.passed ? `Đạt (${agent4.score}/100) ✓` : `Cảnh báo (${agent4.score}/100) ⚠️`,
        `<div class="agent-kv">
          <div class="agent-kv-label">Chính tả:</div><div>${escapeHtml(agent4.spellingCheck)}</div>
          <div class="agent-kv-label">Định vị Cozy:</div><div>${escapeHtml(agent4.brandAlignment)}</div>
          <div class="agent-kv-label">Tuyên bố sức khỏe:</div><div><strong>${escapeHtml(agent4.healthClaimCheck)}</strong></div>
          <div class="agent-kv-label">Đề xuất:</div><div>${escapeHtml(agent4.suggestions.join(' '))}</div>
        </div>`
      );

      // Step 6: Save as pending_approval
      const newContent = {
        id: 'cozy-' + Date.now(),
        createdAt: new Date().toISOString(),
        scheduleDate: agent2.scheduleDate || scheduleDate,
        status: 'pending_approval',
        topic,
        segmentId: agent1.segmentId,
        platform: agent2.platform,
        format: agent2.format,
        agent1,
        agent2,
        agent3,
        agent4,
        metrics: null
      };

      state.contents.unshift(newContent);
      StorageService.saveContents(state.contents);
      state.lastGeneratedId = newContent.id;

      $('#pipelineStatusText').textContent = 'Hoàn tất Bước 2–6: Nội dung đã chuyển sang trạng thái Chờ phê duyệt!';
      $('#pipelineResultActions').classList.remove('hidden');
      renderAll();
      showToast('Đã tạo nội dung mới và chuyển vào Approval Center!');
    } catch (err) {
      console.error(err);
      showToast('Có lỗi xảy ra khi chạy pipeline AI.');
    } finally {
      btn.disabled = false;
      btn.textContent = '✨ Generate Content (Chạy 4 AI Agents)';
    }
  }

  /* --------------------------------------------------------------------------
     3. CONTENT CALENDAR
     -------------------------------------------------------------------------- */
  function renderCalendar() {
    const statusFilter = $('#calendarFilterStatus').value;
    const platformFilter = $('#calendarFilterPlatform').value;

    const filtered = state.contents
      .filter((c) => (statusFilter === 'all' ? true : c.status === statusFilter))
      .filter((c) => (platformFilter === 'all' ? true : c.platform === platformFilter))
      .sort((a, b) => a.scheduleDate.localeCompare(b.scheduleDate));

    const tbody = $('#calendarTableBody');
    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:28px;">Không có nội dung nào phù hợp bộ lọc.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered
      .map((item) => {
        const segLabel = CUSTOMER_SEGMENTS[item.segmentId]?.shortLabel || item.segmentId;
        const canPublish = item.status === 'approved';
        return `
          <tr>
            <td>
              <input type="date" class="input-sm calendar-date-input" data-id="${item.id}" value="${escapeHtml(item.scheduleDate)}" ${item.status === 'published' ? 'disabled' : ''} />
            </td>
            <td>
              <div style="font-weight:600; color:var(--tea-dark);">${escapeHtml(item.agent3.title)}</div>
              <div style="font-size:0.76rem; color:var(--text-muted);">${escapeHtml(item.agent2.pillar)}</div>
            </td>
            <td>${escapeHtml(segLabel)}</td>
            <td>
              <span class="badge badge-platform">${escapeHtml(item.platform)}</span>
              <div style="font-size:0.75rem; color:var(--text-muted); margin-top:3px;">${escapeHtml(item.format)}</div>
            </td>
            <td><span class="badge badge-${item.status}">${STATUS_LABELS[item.status]}</span></td>
            <td>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button class="btn btn-outline btn-sm btn-view-in-approval" data-id="${item.id}">Xem</button>
                ${
                  canPublish
                    ? `<button class="btn btn-primary btn-sm btn-publish-now" data-id="${item.id}">Đăng tải</button>`
                    : ''
                }
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    $$('.calendar-date-input').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const item = state.contents.find((c) => c.id === e.target.dataset.id);
        if (item) {
          item.scheduleDate = e.target.value;
          item.agent2.scheduleDate = e.target.value;
          StorageService.saveContents(state.contents);
          showToast(`Đã cập nhật ngày đăng dự kiến: ${e.target.value}`);
        }
      });
    });

    $$('.btn-view-in-approval').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedApprovalId = btn.dataset.id;
        state.isEditingApproval = false;
        $('#approvalFilter').value = 'all';
        switchView('approval');
      });
    });

    $$('.btn-publish-now').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.contents.find((c) => c.id === btn.dataset.id);
        if (item && item.status === 'approved') {
          item.status = 'published';
          item.metrics = item.metrics || {
            views: Math.floor(18000 + Math.random() * 25000),
            reach: Math.floor(14000 + Math.random() * 20000),
            engagement: Math.floor(1200 + Math.random() * 2200),
            ctr: Number((3.2 + Math.random() * 2.4).toFixed(1))
          };
          StorageService.saveContents(state.contents);
          renderAll();
          showToast('Bài viết đã chuyển sang trạng thái "Đã đăng" và ghi nhận số liệu ban đầu!');
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     4. APPROVAL CENTER
     -------------------------------------------------------------------------- */
  function renderApprovalCenter() {
    const filter = $('#approvalFilter').value;
    const list = state.contents.filter((c) => (filter === 'all' ? true : c.status === filter));
    const listEl = $('#approvalList');

    if (list.length === 0) {
      listEl.innerHTML = '<div style="padding:20px; text-align:center; color:var(--text-muted); font-size:0.85rem;">Không có nội dung nào trong mục này.</div>';
      $('#approvalDetailCard').innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🍃</div>
          <h3>Không có nội dung để hiển thị</h3>
          <p>Hãy chuyển bộ lọc sang "Tất cả" hoặc tạo nội dung mới trong AI Content Generator.</p>
        </div>`;
      return;
    }

    if (!state.selectedApprovalId || !list.some((c) => c.id === state.selectedApprovalId)) {
      state.selectedApprovalId = list[0].id;
    }

    listEl.innerHTML = list
      .map(
        (item) => `
        <div class="approval-item ${item.id === state.selectedApprovalId ? 'selected' : ''}" data-id="${item.id}">
          <div class="approval-item-top">
            <span class="badge badge-${item.status}">${STATUS_LABELS[item.status]}</span>
            <span style="font-size:0.74rem; color:var(--text-muted);">${escapeHtml(item.platform)}</span>
          </div>
          <div class="approval-item-title">${escapeHtml(item.agent3.title)}</div>
          <div class="approval-item-meta">
            ${escapeHtml(CUSTOMER_SEGMENTS[item.segmentId]?.shortLabel || '')} · QC: ${item.agent4.score}/100 ${item.agent4.passed ? '✓' : '⚠️'}
          </div>
        </div>
      `
      )
      .join('');

    $$('.approval-item').forEach((el) => {
      el.addEventListener('click', () => {
        state.selectedApprovalId = el.dataset.id;
        state.isEditingApproval = false;
        renderApprovalCenter();
      });
    });

    const selected = state.contents.find((c) => c.id === state.selectedApprovalId);
    if (selected) renderApprovalDetail(selected);
  }

  function renderApprovalDetail(item) {
    const card = $('#approvalDetailCard');

    if (state.isEditingApproval) {
      card.innerHTML = `
        <div class="card-header">
          <div>
            <h2 class="card-title">✏️ Chỉnh sửa nội dung</h2>
            <p class="card-desc">Sau khi lưu, Agent 4 sẽ tự động kiểm duyệt lại nội dung mới</p>
          </div>
          <button class="btn btn-ghost btn-sm" id="btnCancelEdit">Hủy</button>
        </div>
        <form id="editContentForm" class="form-stack">
          <div class="form-group">
            <label>Tiêu đề</label>
            <input type="text" id="editTitle" value="${escapeHtml(item.agent3.title)}" required />
          </div>
          <div class="form-group">
            <label>Câu Hook (3 giây đầu)</label>
            <input type="text" id="editHook" value="${escapeHtml(item.agent3.hook)}" required />
          </div>
          <div class="form-group">
            <label>Caption</label>
            <textarea id="editCaption" rows="4" required>${escapeHtml(item.agent3.caption)}</textarea>
          </div>
          <div class="form-group">
            <label>Kịch bản / Bố cục (mỗi dòng 1 phân cảnh)</label>
            <textarea id="editScript" rows="5">${escapeHtml((item.agent3.script || []).join('\n'))}</textarea>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label>CTA</label>
              <input type="text" id="editCta" value="${escapeHtml(item.agent3.cta)}" />
            </div>
            <div class="form-group">
              <label>Hashtags</label>
              <input type="text" id="editHashtags" value="${escapeHtml(item.agent3.hashtags)}" />
            </div>
          </div>
          <div class="action-row">
            <button type="submit" class="btn btn-primary">💾 Save &amp; Kiểm duyệt lại (Agent 4)</button>
          </div>
        </form>
      `;

      $('#btnCancelEdit').addEventListener('click', () => {
        state.isEditingApproval = false;
        renderApprovalDetail(item);
      });

      $('#editContentForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        item.agent3.title = $('#editTitle').value.trim();
        item.agent3.hook = $('#editHook').value.trim();
        item.agent3.caption = $('#editCaption').value.trim();
        item.agent3.script = $('#editScript').value
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
        item.agent3.cta = $('#editCta').value.trim();
        item.agent3.hashtags = $('#editHashtags').value.trim();

        item.agent4 = await ContentQualityControlAgent.run(
          { creatorOutput: item.agent3, insightOutput: item.agent1, strategyOutput: item.agent2 },
          state.settings
        );
        if (item.status === 'rejected') item.status = 'pending_approval';
        StorageService.saveContents(state.contents);
        state.isEditingApproval = false;
        renderAll();
        showToast('Đã lưu chỉnh sửa và chạy lại kiểm duyệt Agent 4!');
      });
      return;
    }

    const qcClass = item.agent4.passed ? 'qc-box' : 'qc-box has-warning';
    card.innerHTML = `
      <div class="card-header">
        <div>
          <span class="badge badge-${item.status}" style="margin-bottom:6px;">${STATUS_LABELS[item.status]}</span>
          <h2 class="card-title">${escapeHtml(item.agent3.title)}</h2>
          <p class="card-desc">${escapeHtml(item.platform)} · ${escapeHtml(item.format)} · Nhóm: ${escapeHtml(item.agent1.segmentName)} · Lịch: ${escapeHtml(item.scheduleDate)}</p>
        </div>
      </div>

      <div class="detail-section">
        <h4>🔍 Báo cáo kiểm duyệt — Agent 4 (Điểm: ${item.agent4.score}/100)</h4>
        <div class="${qcClass}">
          <div><strong>Chính tả:</strong> ${escapeHtml(item.agent4.spellingCheck)}</div>
          <div><strong>Định vị thương hiệu:</strong> ${escapeHtml(item.agent4.brandAlignment)}</div>
          <div><strong>Kiểm tra công dụng sức khỏe:</strong> ${escapeHtml(item.agent4.healthClaimCheck)}</div>
          <div><strong>Độ phù hợp KH:</strong> ${escapeHtml(item.agent4.audienceFit)}</div>
          <ul class="qc-issue-list">
            ${(item.agent4.suggestions || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ul>
        </div>
      </div>

      <div class="detail-section">
        <h4>✍️ Nội dung sáng tác — Agent 3 (Giọng văn: ${escapeHtml(item.agent3.tone)})</h4>
        <div class="content-preview-box"><strong>Hook:</strong> ${escapeHtml(item.agent3.hook)}

<strong>Caption:</strong>
${escapeHtml(item.agent3.caption)}

<strong>Kịch bản / Bố cục:</strong>
${(item.agent3.script || []).map((line) => `• ${escapeHtml(line)}`).join('\n')}

<strong>CTA:</strong> ${escapeHtml(item.agent3.cta)}
<strong>Hashtag:</strong> ${escapeHtml(item.agent3.hashtags)}</div>
      </div>

      <div class="detail-section">
        <h4>🧠 Insight &amp; Chiến lược bàn giao (Agent 1 &amp; Agent 2)</h4>
        <div style="font-size:0.83rem; color:var(--text-main); display:flex; flex-direction:column; gap:4px;">
          <div><strong>Insight (Agent 1):</strong> ${escapeHtml(item.agent1.insight)}</div>
          <div><strong>Content Pillar (Agent 2):</strong> ${escapeHtml(item.agent2.pillar)} — ${escapeHtml(item.agent2.rationale)}</div>
        </div>
      </div>

      <div class="action-row">
        <button class="btn btn-primary" id="btnApproveItem" ${item.status === 'published' ? 'disabled' : ''}>
          ✅ Approve (Phê duyệt vào lịch)
        </button>
        <button class="btn btn-gold" id="btnEditItem" ${item.status === 'published' ? 'disabled' : ''}>
          ✏️ Edit (Chỉnh sửa)
        </button>
        <button class="btn btn-danger" id="btnRejectItem" ${item.status === 'published' ? 'disabled' : ''}>
          ✖ Reject &amp; Tạo lại bằng AI
        </button>
        ${
          item.status === 'approved' || item.status === 'published'
            ? `<button class="btn btn-docs" id="btnExportDoc">📄 Xuất file Docs (.doc)</button>`
            : ''
        }
      </div>
    `;

    const exportBtn = $('#btnExportDoc');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => exportContentToDoc(item));
    }

    $('#btnApproveItem').addEventListener('click', () => {
      item.status = 'approved';
      StorageService.saveContents(state.contents);
      renderAll();
      showToast('Đã phê duyệt! Nội dung đã được đưa vào Content Calendar.');
    });

    $('#btnEditItem').addEventListener('click', () => {
      state.isEditingApproval = true;
      renderApprovalDetail(item);
    });

    $('#btnRejectItem').addEventListener('click', async () => {
      const reason = prompt(
        'Nhập lý do từ chối để AI Content Creator viết lại (VD: Bỏ cụm từ giảm cân, làm giọng văn trẻ trung hơn):',
        item.agent4.passed ? 'Cần làm câu hook thu hút hơn' : 'Loại bỏ tuyên bố sức khỏe chưa xác thực, tập trung vào hương vị và sự tiện lợi'
      );
      if (reason === null) return;

      item.status = 'rejected';
      StorageService.saveContents(state.contents);
      renderAll();
      showToast('Đã từ chối bản cũ. Agent 3 & Agent 4 đang tạo lại phiên bản mới...');

      const newCreator = await AIContentCreatorAgent.run(
        { topic: item.topic, insightOutput: item.agent1, strategyOutput: item.agent2, rejectReason: reason },
        state.settings
      );
      const newQc = await ContentQualityControlAgent.run(
        { creatorOutput: newCreator, insightOutput: item.agent1, strategyOutput: item.agent2 },
        state.settings
      );

      const regenerated = {
        ...JSON.parse(JSON.stringify(item)),
        id: 'cozy-' + Date.now(),
        createdAt: new Date().toISOString(),
        status: 'pending_approval',
        agent3: newCreator,
        agent4: newQc
      };

      state.contents.unshift(regenerated);
      state.selectedApprovalId = regenerated.id;
      StorageService.saveContents(state.contents);
      renderAll();
      showToast('AI đã tạo lại phiên bản mới và chuyển sang Chờ phê duyệt!');
    });
  }

  function exportContentToDoc(item) {
    const scriptHtml = (item.agent3.script || [])
      .map((line) => `<li>${escapeHtml(line)}</li>`)
      .join('');

    const htmlDoc = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(item.agent3.title)}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #1b2a22; padding: 24px; }
          h1 { color: #143628; font-size: 20pt; border-bottom: 2px solid #2e6f40; padding-bottom: 8px; }
          h2 { color: #2e6f40; font-size: 13pt; margin-top: 18px; }
          .meta { background: #f4f1e6; padding: 12px; border-radius: 6px; margin-bottom: 16px; }
          .box { border: 1px solid #d4ead9; padding: 12px; background: #faf8f2; }
        </style>
      </head>
      <body>
        <h1>TRÀ COZY — NỘI DUNG MARKETING ĐÃ PHÊ DUYỆT</h1>
        <div class="meta">
          <p><strong>Tiêu đề:</strong> ${escapeHtml(item.agent3.title)}</p>
          <p><strong>Nhóm khách hàng:</strong> ${escapeHtml(item.agent1.segmentName)}</p>
          <p><strong>Nền tảng &amp; Định dạng:</strong> ${escapeHtml(item.platform)} — ${escapeHtml(item.format)}</p>
          <p><strong>Content Pillar:</strong> ${escapeHtml(item.agent2.pillar)}</p>
          <p><strong>Ngày đăng dự kiến:</strong> ${escapeHtml(item.scheduleDate)}</p>
          <p><strong>Trạng thái:</strong> ${escapeHtml(STATUS_LABELS[item.status])}</p>
        </div>
        <h2>1. Câu Hook (3 giây đầu)</h2>
        <p>${escapeHtml(item.agent3.hook)}</p>
        <h2>2. Caption bài viết</h2>
        <div class="box">${escapeHtml(item.agent3.caption).replace(/\n/g, '<br/>')}</div>
        <h2>3. Kịch bản / Bố cục triển khai</h2>
        <ul>${scriptHtml}</ul>
        <h2>4. CTA &amp; Hashtags</h2>
        <p><strong>CTA:</strong> ${escapeHtml(item.agent3.cta)}</p>
        <p><strong>Hashtags:</strong> ${escapeHtml(item.agent3.hashtags)}</p>
        <p><strong>Giọng văn:</strong> ${escapeHtml(item.agent3.tone)}</p>
        <h2>5. Kiểm duyệt chất lượng (Agent 4)</h2>
        <p><strong>Điểm QC:</strong> ${item.agent4.score}/100 — ${escapeHtml(item.agent4.healthClaimCheck)}</p>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', htmlDoc], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Tra-Cozy-${item.id}.doc`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất file Docs: Tra-Cozy-${item.id}.doc`);
  }

  /* --------------------------------------------------------------------------
     5. REACH & ENGAGEMENT FORECAST (AGENT 5)
     -------------------------------------------------------------------------- */
  function renderAnalytics() {
    const eligible = state.contents.filter((c) => c.status === 'approved' || c.status === 'published');
    const enriched = eligible.map((item) => ({
      item,
      forecast: MarketingPerformanceAgent.forecastContent(item, state.trends)
    }));

    const totalPredReach = enriched.reduce((s, e) => s + e.forecast.predictedReach, 0);
    const totalPredEng = enriched.reduce((s, e) => s + e.forecast.predictedEngagement, 0);
    const avgTrendFit = enriched.length
      ? Math.round(enriched.reduce((s, e) => s + e.forecast.trendFitScore, 0) / enriched.length)
      : 0;
    const avgPredCtr = enriched.length
      ? (enriched.reduce((s, e) => s + e.forecast.predictedCtr, 0) / enriched.length).toFixed(1)
      : '0.0';

    $('#analyticsKpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Bài đã duyệt dự báo</div>
        <div class="kpi-value">${eligible.length}</div>
        <div class="kpi-sub">Approved &amp; Published</div>
      </div>
      <div class="kpi-card deep">
        <div class="kpi-label">Dự báo Tiếp cận (Reach)</div>
        <div class="kpi-value">${totalPredReach.toLocaleString('vi-VN')}</div>
        <div class="kpi-sub">Dựa trên xu hướng MXH</div>
      </div>
      <div class="kpi-card gold">
        <div class="kpi-label">Dự báo Tương tác</div>
        <div class="kpi-value">${totalPredEng.toLocaleString('vi-VN')}</div>
        <div class="kpi-sub">Like, Comment, Share</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Độ khớp xu hướng TB</div>
        <div class="kpi-value">${avgTrendFit}%</div>
        <div class="kpi-sub">Facebook &amp; TikTok</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">CTR dự kiến TB</div>
        <div class="kpi-value">${avgPredCtr}%</div>
        <div class="kpi-sub">Tỷ lệ nhấp dự báo</div>
      </div>
    `;

    // Render Social Trends Pulse
    $('#socialTrendsGrid').innerHTML = state.trends
      .map(
        (t) => `
        <div class="trend-card">
          <div class="trend-card-top">
            <span class="badge badge-platform">${escapeHtml(t.platform)}</span>
            <span class="trend-score-pill">🔥 ${t.trendScore}/100 (${escapeHtml(t.growth)})</span>
          </div>
          <h4>${escapeHtml(t.title)}</h4>
          <p>${escapeHtml(t.description)}</p>
          <div class="trend-meta">⏰ Khung giờ vàng: <strong>${escapeHtml(t.peakTime)}</strong></div>
        </div>
      `
      )
      .join('');

    CozyCharts.renderForecastSegmentChart($('#analyticsSegmentChart'), state.contents, state.trends);
    CozyCharts.renderForecastPlatformChart($('#analyticsPillarChart'), state.contents, state.trends);

    const report = MarketingPerformanceAgent.run({ contents: state.contents, trends: state.trends });
    StorageService.saveAgent5Report(report);
    renderAgent5Report(report);

    const tbody = $('#publishedMetricsBody');
    if (enriched.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:24px;">Chưa có bài viết nào được phê duyệt (Approved).</td></tr>';
      return;
    }

    tbody.innerHTML = enriched
      .map(({ item, forecast }) => {
        const hasActual = item.status === 'published' && item.metrics;
        return `
        <tr>
          <td style="font-weight:600; color:var(--tea-dark); max-width:250px;">
            ${escapeHtml(item.agent3.title)}
            <div style="font-size:0.74rem; color:var(--text-muted); font-weight:400; margin-top:2px;">
              Khớp: ${escapeHtml(forecast.matchedTrend)} · <span class="badge badge-${item.status}">${STATUS_LABELS[item.status]}</span>
            </div>
          </td>
          <td>
            <span class="badge badge-platform">${escapeHtml(item.platform)}</span>
            <div style="font-size:0.75rem; color:var(--text-muted); margin-top:3px;">${escapeHtml(CUSTOMER_SEGMENTS[item.segmentId]?.shortLabel || '')}</div>
          </td>
          <td>
            <strong>${forecast.trendFitScore}%</strong>
            <div style="font-size:0.74rem; color:var(--tea-primary);">${escapeHtml(forecast.potentialLevel)}</div>
          </td>
          <td>${forecast.predictedReach.toLocaleString('vi-VN')}</td>
          <td>${forecast.predictedEngagement.toLocaleString('vi-VN')}</td>
          <td><strong>${forecast.predictedCtr}%</strong></td>
          <td>
            ${
              hasActual
                ? `<div style="font-size:0.78rem; margin-bottom:4px;">Thực tế: <strong>${item.metrics.reach.toLocaleString('vi-VN')}</strong> reach · <strong>${item.metrics.engagement.toLocaleString('vi-VN')}</strong> TT</div>
                   <button class="btn btn-outline btn-sm btn-edit-metrics" data-id="${item.id}">Cập nhật</button>`
                : `<span style="font-size:0.76rem; color:var(--text-muted);">Chờ đăng (${escapeHtml(forecast.peakTime)})</span>`
            }
          </td>
        </tr>
      `;
      })
      .join('');

    $$('.btn-edit-metrics').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.contents.find((c) => c.id === btn.dataset.id);
        if (!item) return;
        $('#metricsContentId').value = item.id;
        $('#metricsTargetTitle').textContent = item.agent3.title;
        $('#metricViews').value = item.metrics.views;
        $('#metricReach').value = item.metrics.reach;
        $('#metricEngagement').value = item.metrics.engagement;
        $('#metricCtr').value = item.metrics.ctr;
        $('#metricsModal').classList.remove('hidden');
      });
    });
  }

  function renderAgent5Report(report) {
    $('#agent5ReportContent').innerHTML = `
      <div class="report-box">
        <h4>📌 Tổng hợp &amp; Điểm sáng hiệu quả</h4>
        <p style="font-size:0.84rem; color:var(--text-muted); margin-bottom:10px;">${escapeHtml(report.summary)}</p>
        <ul>
          ${(report.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
        </ul>
      </div>
      <div class="report-box">
        <h4>🚀 Đề xuất tối ưu chiến dịch tiếp theo</h4>
        <ul>
          ${(report.recommendations || []).map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  function handleSaveMetrics(e) {
    e.preventDefault();
    const id = $('#metricsContentId').value;
    const item = state.contents.find((c) => c.id === id);
    if (!item) return;

    item.metrics = {
      views: Number($('#metricViews').value) || 0,
      reach: Number($('#metricReach').value) || 0,
      engagement: Number($('#metricEngagement').value) || 0,
      ctr: Number($('#metricCtr').value) || 0
    };

    StorageService.saveContents(state.contents);
    const report = MarketingPerformanceAgent.run({ contents: state.contents, trends: state.trends });
    StorageService.saveAgent5Report(report);

    $('#metricsModal').classList.add('hidden');
    renderAll();
    showToast('Đã cập nhật số liệu và Agent 5 đã tính toán lại báo cáo!');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
