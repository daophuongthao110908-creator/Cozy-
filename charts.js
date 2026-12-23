/* ==========================================================================
   Cozy AI Marketing Agent — Lightweight SVG Charts
   ========================================================================== */

const CozyCharts = {
  renderSegmentComparison(container, contents) {
    const published = contents.filter((c) => c.status === 'published' && c.metrics);
    const segments = ['millennials', 'genz', 'family'].map((id) => {
      const items = published.filter((c) => c.segmentId === id);
      const views = items.reduce((s, i) => s + i.metrics.views, 0);
      const engagement = items.reduce((s, i) => s + i.metrics.engagement, 0);
      return {
        id,
        label: CUSTOMER_SEGMENTS[id].shortLabel,
        views,
        engagement
      };
    });

    const maxViews = Math.max(...segments.map((s) => s.views), 1000);

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:14px;">
        ${segments
          .map((seg) => {
            const widthPct = Math.max(6, Math.round((seg.views / maxViews) * 100));
            return `
              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.83rem; margin-bottom:5px;">
                  <strong style="color:var(--tea-dark);">${seg.label}</strong>
                  <span style="color:var(--text-muted);">${seg.views.toLocaleString('vi-VN')} views · ${seg.engagement.toLocaleString('vi-VN')} tương tác</span>
                </div>
                <div style="height:14px; background:var(--cream-subtle); border-radius:999px; overflow:hidden; border:1px solid var(--border-color);">
                  <div style="height:100%; width:${widthPct}%; background:linear-gradient(90deg, var(--tea-primary), var(--tea-medium)); border-radius:999px; transition:width 0.4s ease;"></div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  },

  renderPillarAndPlatformChart(container, contents) {
    const published = contents.filter((c) => c.status === 'published' && c.metrics);
    const tiktok = published.filter((c) => c.platform === 'TikTok');
    const facebook = published.filter((c) => c.platform === 'Facebook');

    const ttViews = tiktok.reduce((s, i) => s + i.metrics.views, 0);
    const fbViews = facebook.reduce((s, i) => s + i.metrics.views, 0);
    const ttEng = tiktok.reduce((s, i) => s + i.metrics.engagement, 0);
    const fbEng = facebook.reduce((s, i) => s + i.metrics.engagement, 0);
    const total = ttViews + fbViews || 1;
    const ttPct = Math.round((ttViews / total) * 100);
    const fbPct = 100 - ttPct;

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:16px;">
        <div>
          <div style="display:flex; justify-content:space-between; font-size:0.83rem; margin-bottom:6px;">
            <span><strong>TikTok</strong> (${ttPct}%)</span>
            <span><strong>Facebook</strong> (${fbPct}%)</span>
          </div>
          <div style="display:flex; height:18px; border-radius:999px; overflow:hidden; border:1px solid var(--border-color);">
            <div style="width:${ttPct}%; background:var(--tea-dark);" title="TikTok"></div>
            <div style="width:${fbPct}%; background:var(--gold-accent);" title="Facebook"></div>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div style="background:var(--tea-soft); padding:12px; border-radius:10px;">
            <div style="font-size:0.76rem; color:var(--text-muted);">TikTok (${tiktok.length} bài)</div>
            <div style="font-size:1.1rem; font-weight:700; color:var(--tea-dark); margin-top:2px;">${ttViews.toLocaleString('vi-VN')} views</div>
            <div style="font-size:0.78rem; color:var(--tea-primary);">${ttEng.toLocaleString('vi-VN')} tương tác</div>
          </div>
          <div style="background:#fef9eb; padding:12px; border-radius:10px; border:1px solid #f4e3b2;">
            <div style="font-size:0.76rem; color:var(--text-muted);">Facebook (${facebook.length} bài)</div>
            <div style="font-size:1.1rem; font-weight:700; color:var(--gold-dark); margin-top:2px;">${fbViews.toLocaleString('vi-VN')} views</div>
            <div style="font-size:0.78rem; color:var(--gold-dark);">${fbEng.toLocaleString('vi-VN')} tương tác</div>
          </div>
        </div>
      </div>
    `;
  },

  renderForecastSegmentChart(container, contents, trends) {
    const eligible = contents.filter((c) => c.status === 'approved' || c.status === 'published');
    const segments = ['millennials', 'genz', 'family'].map((id) => {
      const items = eligible.filter((c) => c.segmentId === id);
      const forecasts = items.map((c) => MarketingPerformanceAgent.forecastContent(c, trends));
      const reach = forecasts.reduce((s, f) => s + f.predictedReach, 0);
      const engagement = forecasts.reduce((s, f) => s + f.predictedEngagement, 0);
      return {
        id,
        label: CUSTOMER_SEGMENTS[id].shortLabel,
        reach,
        engagement
      };
    });

    const maxReach = Math.max(...segments.map((s) => s.reach), 1000);

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:14px;">
        ${segments
          .map((seg) => {
            const widthPct = Math.max(6, Math.round((seg.reach / maxReach) * 100));
            return `
              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.83rem; margin-bottom:5px;">
                  <strong style="color:var(--tea-dark);">${seg.label}</strong>
                  <span style="color:var(--text-muted);">Dự báo: ${seg.reach.toLocaleString('vi-VN')} reach · ${seg.engagement.toLocaleString('vi-VN')} tương tác</span>
                </div>
                <div style="height:14px; background:var(--cream-subtle); border-radius:999px; overflow:hidden; border:1px solid var(--border-color);">
                  <div style="height:100%; width:${widthPct}%; background:linear-gradient(90deg, var(--tea-primary), var(--gold-accent)); border-radius:999px; transition:width 0.4s ease;"></div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  },

  renderForecastPlatformChart(container, contents, trends) {
    const eligible = contents.filter((c) => c.status === 'approved' || c.status === 'published');
    const calcPlat = (platName) => {
      const items = eligible.filter((c) => c.platform === platName);
      const forecasts = items.map((c) => MarketingPerformanceAgent.forecastContent(c, trends));
      return {
        count: items.length,
        reach: forecasts.reduce((s, f) => s + f.predictedReach, 0),
        engagement: forecasts.reduce((s, f) => s + f.predictedEngagement, 0)
      };
    };

    const tt = calcPlat('TikTok');
    const fb = calcPlat('Facebook');
    const total = tt.reach + fb.reach || 1;
    const ttPct = Math.round((tt.reach / total) * 100);
    const fbPct = 100 - ttPct;

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:16px;">
        <div>
          <div style="display:flex; justify-content:space-between; font-size:0.83rem; margin-bottom:6px;">
            <span><strong>TikTok</strong> (${ttPct}% tiếp cận dự báo)</span>
            <span><strong>Facebook</strong> (${fbPct}% tiếp cận dự báo)</span>
          </div>
          <div style="display:flex; height:18px; border-radius:999px; overflow:hidden; border:1px solid var(--border-color);">
            <div style="width:${ttPct}%; background:var(--tea-dark);" title="TikTok"></div>
            <div style="width:${fbPct}%; background:var(--gold-accent);" title="Facebook"></div>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div style="background:var(--tea-soft); padding:12px; border-radius:10px;">
            <div style="font-size:0.76rem; color:var(--text-muted);">TikTok (${tt.count} bài đã duyệt)</div>
            <div style="font-size:1.1rem; font-weight:700; color:var(--tea-dark); margin-top:2px;">${tt.reach.toLocaleString('vi-VN')} reach</div>
            <div style="font-size:0.78rem; color:var(--tea-primary);">${tt.engagement.toLocaleString('vi-VN')} tương tác dự kiến</div>
          </div>
          <div style="background:#fef9eb; padding:12px; border-radius:10px; border:1px solid #f4e3b2;">
            <div style="font-size:0.76rem; color:var(--text-muted);">Facebook (${fb.count} bài đã duyệt)</div>
            <div style="font-size:1.1rem; font-weight:700; color:var(--gold-dark); margin-top:2px;">${fb.reach.toLocaleString('vi-VN')} reach</div>
            <div style="font-size:0.78rem; color:var(--gold-dark);">${fb.engagement.toLocaleString('vi-VN')} tương tác dự kiến</div>
          </div>
        </div>
      </div>
    `;
  }
};
