frappe.pages['office-dashboard'].on_page_load = function (wrapper) {
    var page = frappe.ui.make_app_page({
        parent: wrapper,
        title: 'لوحة التحكم الذكية',
        single_column: true
    });
    new OfficeDashboard(page);
};

class OfficeDashboard {
    constructor(page) {
        this.page = page;
        this.body = $(page.body);
        this.activeTab = 'overview';
        this.stats = {};
        this.make();
    }

    make() {
        this.body.empty();
        this.body.append(`
        <div id="om-dash" class="animate-in" style="padding:28px 32px; font-family:var(--om-font); direction:rtl; background: linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%); min-height:100vh;">

            <!-- Header Section -->
            <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:34px;">
                <div>
                    <h1 style="font-size:2.4rem; font-weight:900; color:var(--om-primary); margin:0 0 6px 0; letter-spacing:-0.5px;">لوحة التحكم والتحليلات الذكية</h1>
                    <p style="color:#6e6e6e; font-size:1rem; margin:0;">رؤية شاملة ولحظية لمسار العمليات الإدارية والمراسلات.</p>
                </div>
                <div class="om-glass" style="padding:10px 20px; font-size:.9rem; font-weight:700; color:var(--om-primary); display:flex; align-items:center; gap:10px;">
                    <span style="font-size:1.2rem;">🗓️</span> <span id="dash-date"></span>
                </div>
            </div>

            <!-- Modern Tabs (Bento Style) -->
            <div id="om-tabs" style="display:flex; gap:12px; margin-bottom:34px; padding:6px; background:rgba(0,0,0,0.03); border-radius:16px; width:fit-content;">
                <button class="om-tab animate-in" data-tab="overview"   style="${this._tabStyle(true)}">🏠 العرض العام</button>
                <button class="om-tab animate-in" data-tab="letters"  style="${this._tabStyle(false)}">📧 المراسلات</button>
                <button class="om-tab animate-in" data-tab="decisions" style="${this._tabStyle(false)}">📋 القرارات</button>
                <button class="om-tab animate-in" data-tab="activity"  style="${this._tabStyle(false)}">🕐 السجل الحي</button>
            </div>

            <!-- Tab Content Area -->
            <div id="tab-overview"  class="tab-pane animate-in"></div>
            <div id="tab-letters"   class="tab-pane animate-in" style="display:none;"></div>
            <div id="tab-decisions" class="tab-pane animate-in" style="display:none;"></div>
            <div id="tab-activity"  class="tab-pane animate-in" style="display:none;"></div>

        </div>
        `);

        // Event Handling
        this.body.find('.om-tab').on('click', (e) => {
            this.switchTab($(e.currentTarget).data('tab'));
        });

        this.setDate();
        this.loadAllData();
    }

    _tabStyle(active) {
        return active
            ? `padding:12px 24px; border:none; border-radius:12px; background:var(--om-primary); color:#fff; font-weight:800; font-size:.95rem; cursor:pointer; font-family:var(--om-font); transition:all 0.3s cubic-bezier(0.4, 0, 0.2, 1); box-shadow:0 4px 15px rgba(62,48,39,0.2);`
            : `padding:12px 24px; border:none; border-radius:12px; background:transparent; color:#666; font-weight:700; font-size:.95rem; cursor:pointer; font-family:var(--om-font); transition:all 0.3s;`;
    }

    switchTab(tab) {
        this.activeTab = tab;
        this.body.find('.om-tab').each((i, el) => {
            const isActive = $(el).data('tab') === tab;
            $(el).css(isActive
                ? { background: 'var(--om-primary)', color: '#fff', fontWeight: '800', boxShadow: '0 4px 15px rgba(62,48,39,0.2)' }
                : { background: 'transparent', color: '#666', fontWeight: '700', boxShadow: 'none' }
            );
        });
        this.body.find('.tab-pane').hide();
        $(`#tab-${tab}`).fadeIn(400);
    }

    setDate() {
        const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
        const n = new Date();
        $('#dash-date').text(`${n.getDate()} ${months[n.getMonth()]} ${n.getFullYear()}`);
    }

    loadAllData() {
        const today = frappe.datetime.get_today();
        const weekAgo = frappe.datetime.add_days(today, -7);
        const monthAgo = frappe.datetime.add_days(today, -30);

        Promise.all([
            frappe.db.count('Incoming Letter'),
            frappe.db.count('Outgoing Letter'),
            frappe.db.count('Internal Letter'),
            frappe.db.count('Meeting'),
            frappe.db.count('Room Booking'),
            frappe.db.count('Meeting Action Item'),
            frappe.db.count('GM Decision'),
            frappe.db.count('GM Decision', { filters: { status: ['in', ['معلق', 'قيد التنفيذ']] } }),
            frappe.db.count('GM Decision', { filters: { status: 'منجز' } }),
            frappe.db.count('Incoming Letter', { filters: { date: ['>=', weekAgo] } }),
            frappe.db.count('GM Decision', { filters: { due_date: ['<', today], status: ['in', ['معلق', 'قيد التنفيذ']] } }),
            frappe.db.count('Meeting', { filters: { status: 'Scheduled' } }),
            frappe.db.count('Meeting Action Item', { filters: { status: 'Open' } }),
            frappe.db.count('Incoming Letter', { filters: { status: ['!=', 'معالج'], date: ['<=', monthAgo] } }),
        ]).then(([inc, out, intern, mtg, room, actions, dec_total, dec_pending, dec_done, weekInc, dec_late, sched_mtg, open_actions, late_inc]) => {
            this.stats = { inc, out, intern, mtg, room, actions, dec_total, dec_pending, dec_done, dec_late, weekInc, sched_mtg, open_actions, late_inc, total_letters: inc + out + intern };
            this.renderOverview();
            this.renderLetters();
            this.renderDecisions();
            this.renderActivity();
        });
    }

    _card(icon, count, label, footer, color, route) {
        return `
        <div class="om-glass om-card-hover" data-route="${route}" style="padding:24px; cursor:pointer; position:relative; overflow:hidden;">
            <div style="position:absolute; top:-10px; left:-10px; font-size:4rem; opacity:0.04; transform:rotate(-15deg);">${icon}</div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <div style="font-size:1.8rem;">${icon}</div>
                <span style="font-size:.7rem; font-weight:800; color:${color}; background:rgba(${this._hexToRgb(color)}, 0.1); padding:4px 12px; border-radius:20px; border:1px solid rgba(${this._hexToRgb(color)}, 0.2);">${footer}</span>
            </div>
            <div style="font-size:2.8rem; font-weight:900; color:var(--om-primary); line-height:1; margin-bottom:4px;">${count}</div>
            <div style="font-size:1rem; font-weight:700; color:#555;">${label}</div>
        </div>`;
    }

    _pctCard(pct, label, color) {
        return `
        <div class="om-glass om-card-hover" style="padding:24px; background:linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(${this._hexToRgb(color)}, 0.05) 100%);">
            <div style="font-size:.7rem; font-weight:800; color:${color}; margin-bottom:14px; text-transform:uppercase; letter-spacing:1px;">مؤشر الكفاءة</div>
            <div style="font-size:3rem; font-weight:900; color:${color}; line-height:1; margin-bottom:6px;">${pct}%</div>
            <div style="font-size:1rem; font-weight:700; color:#555;">${label}</div>
            <div style="width:100%; height:6px; background:rgba(0,0,0,0.05); border-radius:10px; margin-top:15px; overflow:hidden;">
                <div style="width:${pct}%; height:100%; background:${color}; border-radius:10px; transition:width 1s cubic-bezier(0.17, 0.67, 0.83, 0.67);"></div>
            </div>
        </div>`;
    }

    _hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '0,0,0';
    }

    renderOverview() {
        const s = this.stats;
        const grid1 = `
        <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:20px; margin-bottom:24px;">
            ${this._card('📊', s.total_letters, 'ملفات المراسلات', `+ ${s.weekInc} هذا الأسبوع`, '#e67e22', 'List/Incoming Letter')}
            ${this._pctCard(Math.round(((s.inc - s.late_inc) / Math.max(s.inc, 1)) * 100), 'كفاءة معالجة الوارد', '#2ecc71')}
            ${this._card('🚨', s.dec_late, 'قرارات متأخرة', 'تنبيه عاجل', '#e74c3c', 'List/GM Decision')}
            ${this._card('📋', s.dec_total, 'القرارات الصادرة', `${s.dec_pending} معلق`, '#3498db', 'List/GM Decision')}
            ${this._pctCard(Math.round((s.dec_done / Math.max(s.dec_total, 1)) * 100), 'إنجاز التكاليف', '#f39c12')}
        </div>`;

        const charts = `
        <div style="display:grid; grid-template-columns: 2fr 1fr; gap:20px; margin-bottom:24px;">
            <div class="om-glass" style="padding:28px;">
                <h4 style="margin:0 0 24px 0; font-weight:800; color:var(--om-primary); display:flex; align-items:center; gap:10px;">
                    <span style="width:6px; height:24px; background:var(--om-secondary); border-radius:10px;"></span> توزيع مؤشرات الأداء التشغيلي
                </h4>
                <div id="main-chart" style="height:320px; display:flex; align-items:flex-end; gap:24px; padding:0 20px;"></div>
            </div>
            <div class="om-glass" style="padding:28px;">
                <h4 style="margin:0 0 24px 0; font-weight:800; color:var(--om-primary);">المهام القائمة</h4>
                <div style="display:flex; flex-direction:column; gap:16px;">
                    ${this._miniTask('👥 الاجتماعات', s.sched_mtg, 'مجدول اليوم', '#3498db')}
                    ${this._miniTask('🏠 القاعات', s.room, 'حجز مسبق', '#f39c12')}
                    ${this._miniTask('✅ بنود المتابعة', s.open_actions, 'قيد الإنجاز', '#2ecc71')}
                </div>
            </div>
        </div>`;

        $('#tab-overview').html(grid1 + charts);
        this._bindCards();
        this._renderMainChart();
    }

    _miniTask(label, count, sub, color) {
        return `
        <div style="background:rgba(0,0,0,0.02); padding:16px; border-radius:14px; border:1px solid rgba(0,0,0,0.04); display:flex; justify-content:space-between; align-items:center;">
            <div>
                <div style="font-weight:800; font-size:.9rem; color:#333;">${label}</div>
                <div style="font-size:.7rem; color:#888;">${sub}</div>
            </div>
            <div style="font-size:1.6rem; font-weight:900; color:${color};">${count}</div>
        </div>`;
    }

    _renderMainChart() {
        const bars = [
            { l: 'وارد', v: this.stats.inc, c: '#3498db' },
            { l: 'صادر', v: this.stats.out, c: '#2ecc71' },
            { l: 'داخلي', v: this.stats.intern, c: '#9b59b6' },
            { l: 'قرارات', v: this.stats.dec_total, c: '#f39c12' },
            { l: 'بنود', v: this.stats.actions, c: '#e67e22' }
        ];
        const max = Math.max(...bars.map(b => b.v), 1);
        $('#main-chart').html(bars.map(b => `
            <div style="flex:1; display:flex; flex-direction:column; align-items:center; gap:12px;">
                <div style="font-weight:900; color:${b.c}; font-size:1.1rem;">${b.v}</div>
                <div style="width:100%; background:rgba(0,0,0,0.03); border-radius:12px 12px 0 0; height:240px; display:flex; align-items:flex-end;">
                    <div style="width:100%; background:linear-gradient(to top, ${b.c}, rgba(${this._hexToRgb(b.c)}, 0.6)); border-radius:12px 12px 0 0; height:${Math.max((b.v / max) * 100, 5)}%; transition:height 1.5s cubic-bezier(0.19, 1, 0.22, 1);"></div>
                </div>
                <div style="font-weight:700; font-size:.75rem; color:#666;">${b.l}</div>
            </div>
        `).join(''));
    }

    _recentTable(doctype, title) {
        return `
        <div class="om-glass" style="margin-top:24px; overflow:hidden;">
            <div style="padding:22px 28px; border-bottom:1px solid rgba(0,0,0,0.05); display:flex; justify-content:space-between; align-items:center; background:rgba(0,0,0,0.01);">
                <h4 style="margin:0; font-weight:800; color:var(--om-primary); font-size:1.1rem;">${title}</h4>
                <button onclick="frappe.set_route('List', '${doctype}')" style="background:transparent; border:1px solid rgba(0,0,0,0.1); padding:6px 16px; border-radius:8px; font-size:.8rem; font-weight:700; color:#666; cursor:pointer;">عرض الكل ←</button>
            </div>
            <div id="table-${frappe.model.scrub(doctype)}" style="padding:10px 20px 20px;">
                <div style="text-align:center; padding:40px; color:#aaa;">جاري جلب المعلومات...</div>
            </div>
        </div>`;
    }

    renderLetters() {
        const s = this.stats;
        const grid = `
        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:20px;">
            ${this._card('📥', s.inc, 'البريد الوارد', 'وارد خارجي', '#3498db', 'List/Incoming Letter')}
            ${this._card('📤', s.out, 'البريد الصادر', 'مراسلات صادرة', '#2ecc71', 'List/Outgoing Letter')}
            ${this._card('📬', s.intern, 'مراسلات داخلية', 'بين الأقسام', '#9b59b6', 'List/Internal Letter')}
            ${this._card('⏰', s.late_inc, 'تجاوزت المهلة', 'متابعة عاجلة', '#e74c3c', 'List/Incoming Letter')}
        </div>`;
        $('#tab-letters').html(grid + this._recentTable('Incoming Letter', 'سجل المراسلات الواردة الأخيرة'));
        this._loadTable('Incoming Letter', ['reference_number', 'sender_type', 'date', 'status', 'priority']);
        this._bindCards();
    }

    renderDecisions() {
        const s = this.stats;
        const grid = `
        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:20px; margin-bottom:24px;">
            ${this._card('📋', s.dec_total, 'إجمالي القرارات', 'منذ التأسيس', '#f39c12', 'List/GM Decision')}
            ${this._card('⏳', s.dec_pending, 'تحت التنفيذ', 'تحتاج متابعة', '#3498db', 'List/GM Decision')}
            ${this._card('✅', s.dec_done, 'قرارات منجزة', 'بنجاح', '#2ecc71', 'List/GM Decision')}
            <div class="om-glass animate-in" onclick="frappe.new_doc('GM Decision')" style="padding:24px; background:var(--om-primary); cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; color:#fff;">
                <div style="font-size:2rem; margin-bottom:10px;">➕</div>
                <div style="font-weight:800; font-size:1rem;">إصدار قرار جديد</div>
                <div style="font-size:.7rem; opacity:0.7; margin-top:4px;">تحويل محضر إلى قرار إداري</div>
            </div>
        </div>`;
        $('#tab-decisions').html(grid + this._recentTable('GM Decision', 'متابعة قرارات الإدارة العليا'));
        this._loadTable('GM Decision', ['decision_title', 'date', 'responsible_person', 'status', 'completion_percentage']);
        this._bindCards();
    }

    renderActivity() {
        $('#tab-activity').html(this._recentTable('Version', 'سجل النشاط المباشر'));
        frappe.db.get_list('Version', {
            fields: ['name', 'ref_doctype', 'docname', 'owner', 'creation'],
            filters: { ref_doctype: ['in', ['Incoming Letter', 'Outgoing Letter', 'Internal Letter', 'GM Decision']] },
            order_by: 'creation desc', limit: 30
        }).then(data => {
            const rows = data.map(r => `
                <div class="om-card-hover" style="display:flex; align-items:center; gap:16px; padding:16px; border-bottom:1px solid rgba(0,0,0,0.03);">
                    <div style="background:rgba(0,0,0,0.03); width:44px; height:44px; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:1.2rem;">⚡</div>
                    <div style="flex:1;">
                        <div style="font-weight:800; font-size:.92rem; color:var(--om-primary);">
                            تم تحديث <span style="color:var(--om-secondary);">${r.ref_doctype}</span>: 
                            <a href="/app/${frappe.router.slug(r.ref_doctype)}/${r.docname}" style="text-decoration:none; color:inherit;">${r.docname}</a>
                        </div>
                        <div style="font-size:.75rem; color:#888;">بواسطة ${r.owner} • ${frappe.datetime.prettyDate(r.creation)}</div>
                    </div>
                </div>
            `).join('');
            $('#table-version').html(rows || '<div style="text-align:center; padding:40px; color:#aaa;">لا يوجد نشاط مسجل</div>');
        });
    }

    _loadTable(doctype, fields) {
        frappe.db.get_list(doctype, { fields: ['name', ...fields], order_by: 'creation desc', limit: 7 }).then(data => {
            const scrubbed = frappe.model.scrub(doctype);
            if (!data.length) { $(`#table-${scrubbed}`).html('<div style="text-align:center; padding:40px; color:#aaa;">لا توجد سجلات بعد</div>'); return; }
            const head = fields.map(f => `<th style="text-align:right; padding:12px; font-size:.78rem; color:#888; text-transform:uppercase;">${frappe.model.unscrub(f)}</th>`).join('');
            const body = data.map(r => `
                <tr style="border-bottom:1px solid rgba(0,0,0,0.02);">
                    ${fields.map(f => `<td style="padding:15px 12px; font-weight:700; font-size:.85rem; color:#444;">${r[f] || '-'}</td>`).join('')}
                    <td style="text-align:left; padding:12px;"><button onclick="frappe.set_route('Form', '${doctype}', '${r.name}')" style="background:transparent; border:none; color:var(--om-secondary); font-weight:800; cursor:pointer;">فتح</button></td>
                </tr>
            `).join('');
            $(`#table-${scrubbed}`).html(`<table style="width:100%; border-collapse:collapse;"><thead><tr style="background:rgba(0,0,0,0.01);">${head}<th></th></tr></thead><tbody>${body}</tbody></table>`);
        });
    }

    _bindCards() {
        this.body.find('.om-card-hover[data-route]').off('click').on('click', function () {
            frappe.set_route($(this).data('route'));
        });
    }
}
