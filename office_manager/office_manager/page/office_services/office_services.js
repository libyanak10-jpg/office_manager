// Copyright (c) 2026, Office Manager and contributors
// For license information, please see license.txt

frappe.pages['office-services'].on_page_load = function (wrapper) {
    var page = frappe.ui.make_app_page({
        parent: wrapper,
        title: 'إدارة مرافق المكتب الذكية',
        single_column: true
    });
    new OfficeServices(page);
};

class OfficeServices {
    constructor(page) {
        this.page = page;
        this.body = $(page.body);
        this.currentDate = new Date();
        this.make();
    }

    make() {
        this.body.empty();
        this.body.append(`
        <div id="om-services" class="animate-in" style="padding:28px 32px; font-family:var(--om-font); direction:rtl; background: #fdfcfb; min-height:100vh;">
            
            <!-- Header Section -->
            <div style="margin-bottom:34px; text-align:center;">
                <h1 style="font-size:2.2rem; font-weight:900; color:var(--om-primary); margin-bottom:8px; letter-spacing:-1px;">مركز إدارة المرافق والخدمات الذكية</h1>
                <p style="color:#8b7e74; font-size:1rem; max-width:700px; margin:0 auto; opacity:0.8;">متابعة لحظية لتوافر القاعات والاجتماعات مع أدوات متقدمة لإصدار القرارات الإدارية الفورية.</p>
            </div>

            <!-- Main Timeline (The Matrix) -->
            <div id="availability-map-card" class="om-glass animate-in" style="padding:32px; margin-bottom:32px; background:rgba(255,255,255,0.9);">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:30px; border-bottom:1px solid rgba(0,0,0,0.05); padding-bottom:18px;">
                    <div>
                        <h3 style="font-weight:900; color:var(--om-primary); margin:0; font-size:1.5rem;">📊 الجدول الزمني الشامل للقاعات - <span id="current-month-label" style="color:var(--om-secondary);"></span></h3>
                        <p style="color:#888; font-size:.85rem; margin:6px 0 0 0;">خريطة حية لتفاصيل الإشغال خلال الشهر بالكامل (الأحمر: مشغول | الأخضر: متاح)</p>
                    </div>
                    <div style="display:flex; align-items:center; gap:16px;">
                        <div style="display:flex; gap:6px; background:rgba(0,0,0,0.03); padding:4px; border-radius:12px;">
                            <button class="om-nav-btn" id="prev-month">❮</button>
                            <button class="om-nav-btn" id="next-month">❯</button>
                        </div>
                        <button class="btn btn-primary btn-sm om-card-hover" onclick="frappe.new_doc('Room Booking')" style="background:var(--om-primary); border:none; font-weight:800; padding:10px 20px; border-radius:12px; font-family:var(--om-font);">➕ حجز قاعة جديدة</button>
                    </div>
                </div>
                
                <div id="timeline-scroll-container" style="overflow-x:auto; border-radius:18px; border:1px solid rgba(0,0,0,0.04); background:#fff;">
                    <div id="timeline-matrix" style="min-width:1200px;">
                        <!-- Timeline Header -->
                        <div id="timeline-header" style="display:flex; background:rgba(0,0,0,0.02); border-bottom:2px solid rgba(0,0,0,0.05); border-radius:18px 18px 0 0;">
                            <div style="width:180px; padding:15px 24px; font-weight:900; color:var(--om-primary); border-left:1px solid rgba(0,0,0,0.05); flex-shrink:0;">اسم القاعة</div>
                            <div id="days-header" style="display:flex; flex-grow:1;"></div>
                        </div>
                        <!-- Timeline Rows -->
                        <div id="room-timeline-rows" style="max-height:500px; overflow-y:auto;">
                            <p style="padding:60px; text-align:center; color:#aaa; font-weight:700;">جاري جلب خارطة التوافر...</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Tools & Sidebar (Bento Grid) -->
            <div style="display:grid; grid-template-columns:2fr 1.25fr; gap:32px;">
                <!-- Meetings to Decision -->
                <div class="om-glass animate-in" style="padding:30px;">
                    <div style="display:flex; gap:18px; align-items:center; margin-bottom:24px;">
                        <div style="background:rgba(230,126,34,0.1); padding:14px; border-radius:16px; font-size:26px;">📄</div>
                        <div>
                            <h4 style="margin:0; font-weight:900; color:var(--om-primary); font-size:1.3rem;">إصدار قرار من محضر اجتماع</h4>
                            <span style="font-size:.85rem; color:#888;">استعراض الاجتماعات المنعقدة لتحويل توصياتها إلى قرارات إدارية نافذة.</span>
                        </div>
                    </div>
                    <div style="position:relative; margin-bottom:20px;">
                        <input type="text" id="meeting-search" placeholder="ابحث باسم الاجتماع أو القاعة..." 
                            style="width:100%; padding:15px 48px 15px 20px; border-radius:16px; border:1px solid rgba(0,0,0,0.08); background:rgba(0,0,0,0.02); font-family:var(--om-font); font-size:.95rem; outline:none; transition:border-color 0.3s;">
                        <span style="position:absolute; right:18px; top:15px; color:#bbb; font-size:1.2rem;">🔍</span>
                    </div>
                    <div id="recent-meetings-list" style="max-height:280px; overflow-y:auto; display:grid; grid-template-columns:1fr 1fr; gap:12px;"></div>
                </div>

                <!-- Room Directory -->
                <div class="om-glass animate-in" style="padding:30px;">
                    <h4 style="margin:0 0 20px 0; font-weight:900; color:var(--om-primary); font-size:1.2rem; display:flex; align-items:center; gap:10px;">🏘️ قاعات الاجتماعات</h4>
                    <div id="room-list-sidebar" style="display:flex; flex-direction:column; gap:14px;"></div>
                </div>
            </div>

        </div>
        `);

        this.addLocalStyles();
        this.bindEvents();
        this.loadData();
    }

    addLocalStyles() {
        if ($('#om-services-local-styles').length) return;
        $('head').append(`
        <style id="om-services-local-styles">
            .om-nav-btn { width:38px; height:38px; border:none; background:transparent; color:var(--om-primary); font-weight:900; cursor:pointer; border-radius:10px; transition:all 0.2s; display:flex; align-items:center; justify-content:center; }
            .om-nav-btn:hover { background:var(--om-primary); color:#fff; transform:scale(1.05); }
            
            .tl-row { display:flex; border-bottom:1px solid rgba(0,0,0,0.03); transition:background 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
            .tl-row:hover { background:rgba(62,48,39,0.02); }
            .tl-col-room { width:180px; padding:18px 24px; font-weight:800; font-size:.92rem; color:var(--om-primary); flex-shrink:0; border-left:1px solid rgba(0,0,0,0.05); display:flex; align-items:center; background:rgba(255,255,255,0.5); }
            
            .tl-day-cell { flex:1; min-width:44px; height:64px; border-left:1px solid rgba(0,0,0,0.02); display:flex; align-items:center; justify-content:center; padding:6px; }
            .tl-header-day { flex:1; min-width:44px; text-align:center; font-size:.8rem; color:#888; padding:12px 0; font-weight:800; background:rgba(0,0,0,0.01); border-left:1px solid rgba(0,0,0,0.03); }
            .tl-header-day.is-today { background:var(--om-secondary); color:#fff; position:relative; z-index:2; box-shadow:0 0 15px rgba(230,126,34,0.3); }
            
            .slot-matrix-btn { width:100%; height:100%; border-radius:10px; transition:all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); cursor:pointer; }
            .seg-green { background:rgba(46,204,113,0.06); border:1px solid rgba(46,204,113,0.1); }
            .seg-green:hover { background:rgba(46,204,113,0.15); transform:scale(1.02); }
            .seg-red { background:linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); box-shadow:0 4px 10px rgba(231,76,60,0.25); border:1px solid #c0392b; position:relative; }
            .seg-red:hover { transform:scale(1.08); z-index:5; filter:brightness(1.1); }
            
            .room-item-modern { padding:18px; border-radius:18px; background:rgba(0,0,0,0.02); border:1px solid rgba(0,0,0,0.04); cursor:pointer; transition:all 0.3s; }
            .room-item-modern:hover { background:#fff; box-shadow:0 10px 25px rgba(0,0,0,0.06); border-color:var(--om-secondary); transform:translateX(-5px); }
            
            .meeting-card-modern { padding:18px; border-radius:18px; background:#fff; border:1px solid rgba(0,0,0,0.05); cursor:pointer; transition:all 0.3s; }
            .meeting-card-modern:hover { border-color:var(--om-secondary); box-shadow:0 12px 30px rgba(0,0,0,0.08); transform:translateY(-5px); }

            /* Scrollbar Style */
            #timeline-scroll-container::-webkit-scrollbar { height:10px; }
            #timeline-scroll-container::-webkit-scrollbar-thumb { background:rgba(0,0,0,0.1); border-radius:10px; }
        </style>`);
    }

    bindEvents() {
        $('#prev-month').on('click', () => { this.currentDate.setMonth(this.currentDate.getMonth() - 1); this.render(); });
        $('#next-month').on('click', () => { this.currentDate.setMonth(this.currentDate.getMonth() + 1); this.render(); });
        $('#meeting-search').on('input', (e) => this.filterMeetings($(e.target).val().toLowerCase()));
    }

    loadData() {
        this.render();
    }

    render() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const startOfMonth = `${year}-${String(month + 1).padStart(2, '0')}-01`;
        const endOfMonth = `${year}-${String(month + 1).padStart(2, '0')}-${new Date(year, month + 1, 0).getDate()}`;

        const arabicMonths = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
        $('#current-month-label').text(`${arabicMonths[month]} ${year}`);

        Promise.all([
            frappe.db.get_list('Meeting', { fields: ['name', 'title', 'date', 'time', 'room', 'status'], filters: { date: ['between', [startOfMonth, endOfMonth]] }, limit: 500 }),
            frappe.db.get_list('Room Booking', { fields: ['name', 'room', 'from_datetime', 'to_datetime', 'booked_by'], filters: { from_datetime: ['<=', endOfMonth + ' 23:59:59'], to_datetime: ['>=', startOfMonth + ' 00:00:00'] }, limit: 500 }),
            frappe.db.get_list('Meeting Room', { fields: ['name', 'room_name', 'capacity', 'floor', 'building'], order_by: 'room_name asc' }),
        ]).then(([meetings, bookings, rooms]) => {
            this.meetings = meetings;
            this.rooms = rooms;
            this.allEvents = [
                ...meetings.map(m => ({ title: m.title || m.name, date: m.date, room: m.room, type: 'Meeting', docname: m.name })),
                ...bookings.map(b => ({ title: `حجز: ${b.room}`, room: b.room, type: 'Room Booking', docname: b.name, start: b.from_datetime, end: b.to_datetime }))
            ];

            this.renderTimeline();
            this.renderRoomsList();
            this.renderMeetingsList(meetings);
        });
    }

    renderTimeline() {
        const headerContainer = $('#days-header').empty();
        const rowsContainer = $('#room-timeline-rows').empty();
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const todayStr = frappe.datetime.get_today();

        for (let d = 1; d <= daysInMonth; d++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            headerContainer.append(`<div class="tl-header-day ${dateStr === todayStr ? 'is-today' : ''}">${d}</div>`);
        }

        this.rooms.forEach(room => {
            const row = $(`<div class="tl-row"><div class="tl-col-room">${room.room_name}</div><div class="tl-days" style="display:flex; flex-grow:1;"></div></div>`);
            const daysContainer = row.find('.tl-days');

            for (let d = 1; d <= daysInMonth; d++) {
                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                const dayEvents = this.allEvents.filter(e => {
                    if (e.room !== room.name) return false;
                    return e.start ? (e.start <= dateStr + ' 23:59:59' && e.end >= dateStr + ' 00:00:00') : (e.date === dateStr);
                });

                const cell = $(`<div class="tl-day-cell"></div>`);
                const btn = $(`<div class="slot-matrix-btn ${dayEvents.length > 0 ? 'seg-red' : 'seg-green'}" title="${dayEvents.map(e => e.title).join(', ')}"></div>`);

                if (dayEvents.length > 0) {
                    btn.on('click', () => {
                        if (dayEvents.length === 1) frappe.set_route('Form', dayEvents[0].type, dayEvents[0].docname);
                        else frappe.msgprint({ title: 'حجوزات يوم ' + dateStr, message: dayEvents.map(e => `• ${e.title}`).join('<br>') });
                    });
                } else {
                    btn.on('click', () => {
                        frappe.new_doc('Room Booking', { room: room.name, from_datetime: dateStr + ' 09:00:00', to_datetime: dateStr + ' 10:00:00' });
                    });
                }

                cell.append(btn);
                daysContainer.append(cell);
            }
            rowsContainer.append(row);
        });
    }

    renderRoomsList() {
        const list = $('#room-list-sidebar').empty();
        this.rooms.forEach(r => {
            list.append(`
            <div class="room-item-modern om-card-hover" onclick="frappe.set_route('Form', 'Meeting Room', '${r.name}')">
                <div style="font-weight:900; color:var(--om-primary); font-size:1rem; margin-bottom:4px;">${r.room_name}</div>
                <div style="font-size:.8rem; color:#888; display:flex; align-items:center; gap:8px;">
                    <span>👥 السعة: <b>${r.capacity}</b></span>
                    <span>📍 طابق: <b>${r.floor || '-'}</b></span>
                </div>
            </div>`);
        });
    }

    renderMeetingsList(data) {
        const list = $('#recent-meetings-list').empty();
        data.slice(0, 8).forEach(m => {
            const li = $(`
            <div class="meeting-card-modern om-card-hover">
                <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                    <span style="font-weight:900; color:var(--om-primary); font-size:.92rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${m.title}</span>
                    <span style="font-size:.7rem; background:rgba(0,0,0,0.05); padding:2px 8px; border-radius:20px; color:#666;">${m.date}</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-size:.78rem; color:#888;">📍 ${m.room || 'مجهول'}</span>
                    <span style="color:var(--om-secondary); font-weight:900; font-size:.8rem; border:1px solid rgba(230,126,34,0.3); padding:4px 10px; border-radius:8px; background:rgba(230,126,34,0.05);">تحويل ↲</span>
                </div>
            </div>`);
            li.on('click', () => this.convertToDecision(m.name));
            list.append(li);
        });
    }

    filterMeetings(q) {
        const filtered = this.meetings.filter(m => m.title.toLowerCase().includes(q) || (m.room || '').toLowerCase().includes(q));
        this.renderMeetingsList(filtered);
    }

    convertToDecision(name) {
        frappe.confirm('هل تريد تحويل هذا المحضر إلى قرار إداري رسمي؟', () => {
            frappe.call({
                method: 'frappe.client.get', args: { doctype: 'Meeting', name }, callback: (r) => {
                    frappe.new_doc('GM Decision', {
                        decision_title: `قرار إداري: ${r.message.title}`,
                        date: frappe.datetime.get_today(),
                        related_meeting: r.message.name,
                        decision_text: r.message.minutes_of_meeting || ''
                    });
                }
            });
        });
    }
}
