/* ============ Nyx · 优质推荐 ============ */
(function () {
  'use strict';

  var DATA = (window.SITE_DATA && window.SITE_DATA.groups) || [];
  var GROUP_COLORS = [];
  DATA.forEach(function (g) { GROUP_COLORS.push(g.color || '#3b7ddd'); });

  var mTabs = document.getElementById('mTabs');
  var sideList = document.getElementById('sideList');
  var content = document.getElementById('content');
  var curName = document.getElementById('curName');
  var curCount = document.getElementById('curCount');
  var totalCount = document.getElementById('totalCount');
  var tooltip = document.getElementById('tooltip');

  var sheetWrap = document.getElementById('sheetWrap');
  var sheetMask = document.getElementById('sheetMask');
  var sheetClose = document.getElementById('sheetClose');
  var sheetCancel = document.getElementById('sheetCancel');
  var sheetIcon = document.getElementById('sheetIcon');
  var sheetName = document.getElementById('sheetName');
  var sheetCat = document.getElementById('sheetCat');
  var sheetDesc = document.getElementById('sheetDesc');
  var sheetUrl = document.getElementById('sheetUrl');
  var sheetGo = document.getElementById('sheetGo');

  var active = -1; // -1 = 全部站点，其余为分组索引
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var firstPaint = true; // 仅首次渲染播放入场错开动画，之后切换不再批量重播

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function countOf(g) {
    var c = 0;
    g.subs.forEach(function (s) { c += s.items.length; });
    return c;
  }

  function colorVars(g) {
    var c1 = g.color || '#3b7ddd';
    var c2 = shade(c1, -18);
    return '--c:' + c1 + ';--c2:' + c2 + ';';
  }

  /* 把十六进制颜色调亮/调暗一点，给图标做渐变 */
  function shade(hex, percent) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    var num = parseInt(hex, 16);
    if (isNaN(num)) return '#6c5ce7';
    var r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
    r = Math.max(0, Math.min(255, Math.round(r + (percent / 100) * 255)));
    g = Math.max(0, Math.min(255, Math.round(g + (percent / 100) * 255)));
    b = Math.max(0, Math.min(255, Math.round(b + (percent / 100) * 255)));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function domainOf(url) {
    try {
      var u = new URL(url);
      return u.hostname.replace(/^www\./, '');
    } catch (e) {
      return url || '';
    }
  }

  /* ---------- 顶部（手机）横排 ---------- */
  function renderTabs() {
    var html = '';
    html += '<button class="m-tab' + (active === -1 ? ' active' : '') + '" data-idx="-1" role="tab" aria-selected="' + (active === -1) + '">' +
      '<span class="dot" style="--c:#3b7ddd"></span>全部</button>';
    DATA.forEach(function (g, i) {
      html += '<button class="m-tab' + (active === i ? ' active' : '') + '" data-idx="' + i + '" role="tab" aria-selected="' + (active === i) + '" style="--c:' + g.color + '">' +
        '<span class="dot"></span>' + g.name + '</button>';
    });
    mTabs.innerHTML = html;
  }

  /* ---------- 左侧（电脑）竖排 ---------- */
  function renderSide() {
    var html = '<button class="side-btn' + (active === -1 ? ' active' : '') + '" data-idx="-1">' +
      '<span class="dot" style="--c:#3b7ddd"></span>全部站点<span class="cnt" id="allCnt"></span></button>';
    DATA.forEach(function (g, i) {
      html += '<button class="side-btn' + (active === i ? ' active' : '') + '" data-idx="' + i + '" style="--c:' + g.color + '">' +
        '<span class="dot"></span>' + g.name + '<span class="cnt">' + countOf(g) + '</span></button>';
    });
    sideList.innerHTML = html;
  }

  /* ---------- 内容区 ---------- */
  function siteButton(item, g, si, ii) {
    var iconCls = 'site-icon' + (item.icon.length >= 2 ? ' small' : '');
    return '<button class="site-btn" data-g="' + si + '" data-i="' + ii + '" style="' + colorVars(g) + '" aria-label="' + esc(item.name) + '">' +
      '<span class="' + iconCls + '">' + esc(item.icon) + '</span>' +
      '<span class="site-name">' + esc(item.name) + '</span>' +
      '</button>';
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function renderContent() {
    var groups = active === -1 ? DATA : [DATA[active]];
    var html = '';
    var total = 0;
    var order = 0;
    var animate = firstPaint && !reduceMotion;
    var mobile = window.innerWidth <= 760;
    // 手机端只让靠前几项错开淡入，后面的直接出现，避免一次性启动上百个动画
    var staggerMax = mobile ? 8 : 16;
    groups.forEach(function (g, gi) {
      var gIdx = active === -1 ? gi : active;
      html += '<div class="cat-block' + (animate ? ' reveal' : '') + '" style="' + colorVars(g) + '">';
      g.subs.forEach(function (sub, si) {
        html += '<div class="cat-title" style="--c:' + g.color + '">' + esc(sub.title) + '</div>';
        html += '<div class="grid">';
        sub.items.forEach(function (item, ii) {
          total++;
          var stagger = animate && order < staggerMax;
          var cls = 'site-btn' + (stagger ? ' enter' : '');
          var style = colorVars(g) + (stagger ? ';--d:' + order * 24 + 'ms' : '');
          html += '<button class="' + cls + '" data-g="' + gIdx + '" data-s="' + si + '" data-i="' + ii + '" style="' + style + '" aria-label="' + esc(item.name) + '">' +
            '<span class="site-icon' + (item.icon.length >= 2 ? ' small' : '') + '">' + esc(item.icon) + '</span>' +
            '<span class="site-name">' + esc(item.name) + '</span>' +
            '</button>';
          order++;
        });
        html += '</div>';
      });
      html += '</div>';
    });
    if (!html) html = '<div class="cat-block"><p style="color:#5a6a86">暂无站点</p></div>';
    content.innerHTML = html;
    firstPaint = false;

    if (active === -1) {
      curName.textContent = '全部站点';
    } else {
      curName.textContent = DATA[active].name;
    }
    animateCount(curCount, total);
  }

  /* ---------- 数字滚动 ---------- */
  function animateCount(el, target) {
    if (reduceMotion || !el || !el.animate) {
      el.textContent = '共 ' + target + ' 个';
      return;
    }
    var from = parseInt(el.getAttribute('data-last') || '0', 10) || 0;
    el.setAttribute('data-last', target);
    var start = null;
    var dur = 480;
    function tick(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      var v = Math.round(from + (target - from) * e);
      el.textContent = '共 ' + v + ' 个';
      if (p < 1) requestAnimationFrame(tick);
    }
    if (el._raf) cancelAnimationFrame(el._raf);
    el._raf = requestAnimationFrame(tick);
  }

  // 扫描线：手机端省掉（整屏重绘得不偿失），电脑端保留
  function playSweep() {
    if (reduceMotion || window.innerWidth <= 760) return;
    var old = document.getElementById('sweepLine');
    if (old) old.remove();
    var line = document.createElement('div');
    line.id = 'sweepLine';
    line.className = 'sweep-line';
    content.appendChild(line);
    setTimeout(function () { if (line.parentNode) line.parentNode.removeChild(line); }, 700);
  }

  /* ---------- 应用选择 ---------- */
  function select(idx) {
    active = idx;
    renderTabs();
    renderSide();
    renderContent();
    playSweep();
    hideTooltip();
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: (reduceMotion || window.innerWidth <= 760) ? 'auto' : 'smooth' });
  }

  /* ---------- Tooltip（电脑端悬停） ---------- */
  function findItem(gIdx, sIdx, iIdx) {
    var g = DATA[gIdx];
    if (!g) return null;
    var sub = g.subs[sIdx];
    if (!sub) return null;
    var item = sub.items[iIdx];
    if (!item) return null;
    return { g: g, sub: sub, item: item };
  }

  function showTooltip(btn) {
    var gIdx = +btn.getAttribute('data-g');
    var sIdx = +btn.getAttribute('data-s');
    var iIdx = +btn.getAttribute('data-i');
    var found = findItem(gIdx, sIdx, iIdx);
    if (!found) return;
    var it = found.item;

    tooltip.querySelector('.tt-name').textContent = it.name;
    tooltip.querySelector('.tt-desc').textContent = it.desc || '暂无简介';
    tooltip.querySelector('.tt-url').textContent = it.url ? domainOf(it.url) : '暂无链接';

    tooltip.setAttribute('aria-hidden', 'false');
    tooltip.classList.remove('show', 'below');

    var r = btn.getBoundingClientRect();
    var tt = tooltip.getBoundingClientRect();
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var gap = 10;
    var left = r.left + r.width / 2 - tt.width / 2;
    if (left < 10) left = 10;
    if (left + tt.width > vw - 10) left = vw - 10 - tt.width;
    var top = r.top - tt.height - gap;
    var below = false;
    if (top < 10) {
      top = r.bottom + gap;
      below = true;
    }
    if (top + tt.height > vh - 10) top = vh - 10 - tt.height;
    tooltip.style.left = left + 'px';
    tooltip.style.top = top + 'px';
    if (below) tooltip.classList.add('below');
    // 小箭头跟随鼠标 / 目标中心
    var arrowX = r.left + r.width / 2 - left;
    arrowX = Math.max(14, Math.min(tt.width - 14, arrowX));
    tooltip.style.setProperty('--arrow-x', arrowX + 'px');

    tooltip.classList.add('show');
  }

  function hideTooltip() {
    tooltip.classList.remove('show');
    tooltip.setAttribute('aria-hidden', 'true');
  }

  function isDesktopLayout() {
    return window.innerWidth > 760;
  }

  // 电脑端：能悬停就弹 Tooltip；手机/窄屏：点击弹浮窗
  function hasHover() {
    return window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }

  /* ---------- 详情浮窗（手机端点击） ---------- */
  var currentSheet = null;

  function openSheet(gIdx, sIdx, iIdx) {
    var found = findItem(gIdx, sIdx, iIdx);
    if (!found) return;
    var it = found.item;
    var g = found.g;
    currentSheet = { g: g, item: it };

    sheetIcon.style.setProperty('--c', g.color || '#3b7ddd');
    sheetIcon.style.setProperty('--c2', shade(g.color || '#3b7ddd', -18));
    sheetIcon.textContent = it.icon || 'N';
    sheetName.textContent = it.name;
    sheetCat.textContent = g.name + ' · ' + found.sub.title;
    sheetDesc.textContent = it.desc || '暂无简介';
    sheetUrl.textContent = it.url || '暂无链接';

    if (it.url) {
      sheetGo.href = it.url;
      sheetGo.style.display = '';
      sheetGo.style.pointerEvents = '';
      sheetGo.style.opacity = '';
    } else {
      sheetGo.href = '#';
      sheetGo.style.pointerEvents = 'none';
      sheetGo.style.opacity = '.45';
    }

    sheetWrap.hidden = false;
    document.body.style.overflow = 'hidden';
    // 重启入场动画（元素 repeated 打开时动画不自动播放）
    var sheet = sheetWrap.querySelector('.sheet');
    if (sheet && !reduceMotion) {
      sheet.style.animation = 'none';
      void sheet.offsetWidth;
      sheet.style.animation = '';
    }
  }

  function closeSheet() {
    sheetWrap.hidden = true;
    document.body.style.overflow = '';
    currentSheet = null;
  }

  /* ---------- 事件绑定 ---------- */

  // 按钮涟漪：在点击位置扩散一圈光（手机端点按即弹浮窗，省掉这层开销）
  function ripple(btn, e) {
    if (reduceMotion || window.innerWidth <= 760) return;
    var r = btn.getBoundingClientRect();
    var size = Math.max(r.width, r.height) * 1.6;
    var x = (e && typeof e.clientX === 'number' ? e.clientX : r.left + r.width / 2) - r.left - size / 2;
    var y = (e && typeof e.clientY === 'number' ? e.clientY : r.top + r.height / 2) - r.top - size / 2;
    var sp = document.createElement('span');
    sp.className = 'ripple';
    sp.style.width = sp.style.height = size + 'px';
    sp.style.left = x + 'px';
    sp.style.top = y + 'px';
    btn.appendChild(sp);
    setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 620);
  }

  // 手机顶部横排：点分类直接切换
  mTabs.addEventListener('click', function (e) {
    var btn = e.target.closest('.m-tab');
    if (!btn) return;
    select(+btn.getAttribute('data-idx'));
  });

  mTabs.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // 电脑侧栏
  sideList.addEventListener('click', function (e) {
    var btn = e.target.closest('.side-btn');
    if (!btn) return;
    select(+btn.getAttribute('data-idx'));
  });

  // 内容区：悬停 Tooltip / 点击
  content.addEventListener('mouseover', function (e) {
    var btn = e.target.closest('.site-btn');
    if (!btn || !isDesktopLayout()) return;
    showTooltip(btn);
  });
  content.addEventListener('mouseout', function (e) {
    var btn = e.target.closest('.site-btn');
    if (!btn) return;
    var to = e.relatedTarget;
    if (to && btn.contains(to)) return;
    hideTooltip();
  });
  content.addEventListener('mouseleave', hideTooltip);

  content.addEventListener('click', function (e) {
    var btn = e.target.closest('.site-btn');
    if (!btn) return;
    var gIdx = +btn.getAttribute('data-g');
    var sIdx = +btn.getAttribute('data-s');
    var iIdx = +btn.getAttribute('data-i');

    // 点击涟漪（手机点按和电脑点击都有效）
    ripple(btn, e);

    if (isDesktopLayout()) {
      // 电脑端：点击直接打开
      var found = findItem(gIdx, sIdx, iIdx);
      if (found && found.item.url) {
        window.open(found.item.url, '_blank', 'noopener,noreferrer');
      }
      hideTooltip();
    } else {
      // 手机/触屏：弹出详情浮窗
      openSheet(gIdx, sIdx, iIdx);
    }
  });

  // Tooltip 跟随滚动隐藏
  window.addEventListener('scroll', function () {
    if (tooltip.classList.contains('show')) {
      var btn = document.querySelector('.site-btn:hover');
      if (btn && isDesktopLayout()) showTooltip(btn); else hideTooltip();
    }
  }, { passive: true });

  // 浮窗关闭
  sheetMask.addEventListener('click', closeSheet);
  sheetClose.addEventListener('click', closeSheet);
  sheetCancel.addEventListener('click', closeSheet);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!sheetWrap.hidden) closeSheet();
      hideTooltip();
    }
  });

  // 窗口尺寸变化：切回电脑/手机时清理状态
  window.addEventListener('resize', function () {
    hideTooltip();
  });

  // 初始化
  totalCount.textContent = DATA.reduce(function (a, g) { return a + countOf(g); }, 0);
  curCount.setAttribute('data-last', '0');
  renderTabs();
  renderSide();
  renderContent();
})();
