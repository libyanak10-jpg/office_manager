frappe.ui.form.on('Room Booking', {
    refresh: function (frm) {
        // Clear previous instances
        $('#room-availability-wrapper').remove();
    },

    room: function (frm) {
        if (!frm.doc.room) {
            $('#room-availability-wrapper').hide();
            return;
        }

        // Setup UI
        if (!$('#room-availability-wrapper').length) {
            frm.fields_dict.room.$wrapper.prepend(`
                <div id="room-availability-wrapper" style="margin-bottom:20px; padding:22px; background:#fff; border:1px solid #d1d8dd; border-radius:16px; box-shadow:0 10px 30px rgba(0,0,0,0.06);">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px; border-bottom:1px solid #f0f0f0; padding-bottom:12px;">
                        <h6 style="margin:0; font-weight:800; color:#3e3027; font-family:Cairo;">🗓️ خارطة التوافر الشهري لقاعة: <span id="target-room-name" style="color:#e67e22;"></span></h6>
                        <div style="display:flex; gap:12px; font-size:.75rem; font-weight:700;">
                            <span style="display:flex; align-items:center; gap:5px;"><i style="width:12px; height:12px; background:#2ecc71; opacity:0.1; border-radius:3px; display:inline-block; border:1px solid #d4efdf;"></i> متاح</span>
                            <span style="display:flex; align-items:center; gap:5px;"><i style="width:12px; height:12px; background:#e74c3c; border-radius:3px; display:inline-block;"></i> محجوز</span>
                        </div>
                    </div>
                    <div id="availability-grid-mini" style="display:grid; grid-template-columns:repeat(7, 1fr); gap:8px;">
                        <p style="grid-column: span 7; text-align:center; padding:20px; font-size:.85rem; color:#888;">جاري تحميل البيانات من الخادم...</p>
                    </div>
                </div>
            `);
        }

        $('#target-room-name').text(frm.doc.room);
        $('#room-availability-wrapper').show();

        // Define internal fetch to avoid 'this' context issues
        const fetch_availability = () => {
            const now = new Date();
            const year = now.getFullYear();
            const month = now.getMonth();
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const startDate = `${year}-${String(month + 1).padStart(2, '0')}-01`;
            const endDate = `${year}-${String(month + 1).padStart(2, '0')}-${daysInMonth}`;

            frappe.call({
                method: 'frappe.client.get_list',
                args: {
                    doctype: 'Room Booking',
                    filters: {
                        room: frm.doc.room,
                        from_datetime: ['<=', endDate + ' 23:59:59'],
                        to_datetime: ['>=', startDate + ' 00:00:00'],
                        name: ['!=', frm.doc.name]
                    },
                    fields: ['from_datetime', 'to_datetime', 'booked_by']
                },
                callback: function (r) {
                    const bookings = r.message || [];
                    const grid = $('#availability-grid-mini').empty();
                    const todayStr = frappe.datetime.get_today();

                    for (let d = 1; d <= daysInMonth; d++) {
                        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                        const isOccupied = bookings.some(b => {
                            const bS = b.from_datetime.split(' ')[0];
                            const bE = b.to_datetime.split(' ')[0];
                            return dateStr >= bS && dateStr <= bE;
                        });

                        const isToday = dateStr === todayStr;
                        const cell = $(`<div style="height:42px; border-radius:8px; background:${isOccupied ? '#e74c3c' : '#2ecc71'}; opacity:${isOccupied ? '1' : '0.1'}; border:${isToday ? '2px solid #3e3027' : '1px solid #f0f0f0'}; display:flex; align-items:center; justify-content:center; cursor:pointer; font-weight:bold; font-size:13px; color:${isOccupied ? '#fff' : '#555'}; transition:transform .1s;">
                            ${d}
                        </div>`);

                        if (isOccupied) {
                            cell.on('click', () => {
                                const found = bookings.filter(b => dateStr >= b.from_datetime.split(' ')[0] && dateStr <= b.to_datetime.split(' ')[0]);
                                frappe.msgprint({
                                    title: `تفاصيل حجز يوم ${dateStr}`,
                                    message: found.map(b => `• من ${b.from_datetime.split(' ')[1].substring(0, 5)} إلى ${b.to_datetime.split(' ')[1].substring(0, 5)} (${b.booked_by})`).join('<br>')
                                });
                            });
                        }
                        grid.append(cell);
                    }
                }
            });
        };

        fetch_availability();
    }
});
