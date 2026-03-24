frappe.pages['office-services'].on_page_load = function (wrapper) {
    var page = frappe.ui.make_app_page({
        parent: wrapper,
        title: __('إدارة المرافق والخدمات'),
        single_column: true
    });
    new OfficeServices(page);
}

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
            <div id="office-services-container" style="padding: 20px; direction: rtl; background: #fdfaf7; min-height: 100vh; font-family: 'Cairo', sans-serif;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h2 style="font-weight: 900; color: #3d3027;">الجدول الزمني</h2>
                </div>
                
                <div style="display: grid; grid-template-columns: 2.5fr 1fr; gap: 30px;">
                    <!-- Calendar Section -->
                    <div style="background: white; border-radius: 20px; padding: 30px; box-shadow: 0 10px 30px rgba(0,0,0,0.05);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px;">
                            <h3 id="calendar-title" style="margin: 0; font-weight: 800; color: #e67e22;"></h3>
                            <div style="display: flex; gap: 8px;">
                                <button class="btn btn-default btn-sm" id="prev-month">❮</button>
                                <button class="btn btn-default btn-sm" id="go-today">اليوم</button>
                                <button class="btn btn-default btn-sm" id="next-month">❯</button>
                            </div>
                        </div>
                        
                        <div style="display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; border-bottom: 2px solid #f8f8f8; padding-bottom: 15px; font-weight: 800; color: #888; font-size: 14px;">
                            <div>السبت</div><div>الأحد</div><div>الاثنين</div><div>الثلاثاء</div><div>الأربعاء</div><div>الخميس</div><div>الجمعة</div>
                        </div>
                        <div id="calendar-days" style="display: grid; grid-template-columns: repeat(7, 1fr); border-top: none;"></div>
                    </div>

                    <!-- Sidebar Section -->
                    <div>
                        <div style="background: white; border-radius: 20px; padding: 25px; box-shadow: 0 10px 30px rgba(0,0,0,0.05);">
                            <h4 style="font-weight: 900; margin-bottom: 20px; color: #3d3027; display: flex; align-items: center; gap: 10px;">
                                🏢 قاعات الاجتماعات
                            </h4>
                            <div id="room-list" style="display: flex; flex-direction: column; gap: 15px;">
                                <p style="color: #aaa; text-align: center; padding: 20px;">جاري تحميل القاعات...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <style>
                .cal-day { border: 1px solid #fcfcfc; border-right: 1px solid #f1f1f1; border-bottom: 1px solid #f1f1f1; padding: 12px; min-height: 100px; position: relative; transition: all 0.2s; }
                .cal-day:hover { background: #fffcf9; }
                .day-num { font-weight: 700; color: #3d3027; font-size: 16px; margin-bottom: 8px; }
                .cal-event { font-size: 11px; padding: 6px 10px; border-radius: 8px; margin-bottom: 5px; background: #fff3e6; color: #d35400; border-right: 4px solid #e67e22; font-weight: 700; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .cal-event:hover { background: #ffe8d1; }
                .cal-day.today { background: #fffafa; }
                .cal-day.today .day-num { color: #e67e22; background: #fff1e6; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; border-radius: 50%; }
                .muted-day { opacity: 0.3; background: #fafafa; }
            </style>
        `);

        this.bindEvents();
        this.loadData();
    }

    bindEvents() {
        this.body.find('#prev-month').click(() => { this.currentDate.setMonth(this.currentDate.getMonth() - 1); this.render(); });
        this.body.find('#next-month').click(() => { this.currentDate.setMonth(this.currentDate.getMonth() + 1); this.render(); });
        this.body.find('#go-today').click(() => { this.currentDate = new Date(); this.render(); });
    }

    loadData() {
        frappe.db.get_list('Meeting Room', { fields: ['name', 'room_name', 'capacity'] }).then(rooms => {
            this.rooms = rooms;
            this.fetchEvents();
        });
    }

    fetchEvents() {
        Promise.all([
            frappe.db.get_list('Meeting', { fields: ['name', 'title', 'date', 'room'], limit: 1000 }),
            frappe.db.get_list('Room Booking', { fields: ['name', 'room', 'from_datetime', 'to_datetime'], limit: 1000 })
        ]).then(([meetings, bookings]) => {
            this.meetings = meetings;
            this.bookings = bookings;
            this.render();
        });
    }

    render() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const monthAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
        this.body.find('#calendar-title').text(`${monthAr[month]} ${year}`);

        const grid = this.body.find('#calendar-days').empty();
        const firstDay = new Date(year, month, 1).getDay();
        const startOffset = (firstDay + 1) % 7;
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const todayStr = frappe.datetime.get_today();

        for (let i = 0; i < startOffset; i++) grid.append('<div class="cal-day muted-day"></div>');

        for (let d = 1; d <= daysInMonth; d++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const isToday = dateStr === todayStr;
            const dayCell = $(`<div class="cal-day ${isToday ? 'today' : ''}"><div class="day-num">${d}</div></div>`);

            this.meetings.filter(m => m.date === dateStr).forEach(m => {
                dayCell.append(`<div class="cal-event" onclick="frappe.set_route('Form', 'Meeting', '${m.name}')">${m.title}</div>`);
            });

            grid.append(dayCell);
        }

        const roomDiv = this.body.find('#room-list').empty();
        this.rooms.forEach(r => {
            roomDiv.append(`
                <div style="padding: 18px; border-radius: 15px; background: #fafafa; border: 1px solid #f1f1f1; cursor: pointer;" onclick="frappe.set_route('Form', 'Meeting Room', '${r.name}')">
                    <div style="font-weight: 800; color: #3d3027; font-size: 14px; margin-bottom: 5px;">${r.room_name}</div>
                    <div style="font-size: 12px; color: #888; display: flex; align-items: center; gap: 8px;">
                        <span>👥 ${r.capacity}</span> • <span>📍 الدور الثامن</span>
                    </div>
                </div>
            `);
        });
    }
}
