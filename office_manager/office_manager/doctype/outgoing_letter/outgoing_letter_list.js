frappe.listview_settings['Outgoing Letter'] = {
    refresh: function (listview) {
        frappe.call({
            method: 'frappe.client.get_count',
            args: {
                doctype: 'Outgoing Letter',
                filters: [
                    ['workflow_state', 'not in', ['مُرسل', 'مرفوض']],
                    ['due_date', '<', frappe.datetime.get_today()],
                    ['docstatus', '<', 2]
                ]
            },
            callback: function (r) {
                const count = r.message || 0;
                listview.page.wrapper.find('.om-overdue-banner').remove();
                if (count > 0) {
                    const banner = `
                    <div class="om-overdue-banner om-glass om-card-hover animate-in" style="padding:22px 30px; margin-bottom:24px; border-right:6px solid #e74c3c; display:flex; justify-content:space-between; align-items:center;">
                        <div style="display:flex; align-items:center; gap:20px;">
                            <div style="background:rgba(231,76,60,0.1); width:54px; height:54px; border-radius:18px; display:flex; align-items:center; justify-content:center; font-size:26px;">🚨</div>
                            <div>
                                <h4 style="color:#e74c3c; margin:0 0 4px 0; font-weight:900; font-size:1.2rem; font-family:var(--om-font);">تنبيه: وجود مراسلات صادرة متأخرة (${count})</h4>
                                <p style="color:#888; margin:0; font-size:.9rem; font-weight:700;">يوجد مراسلات صادرة لم يتم إغلاقها وتجاوزت الموعد المحدد.</p>
                            </div>
                        </div>
                        <button class="btn btn-danger om-card-hover" style="background:#e74c3c; border:none; font-weight:800; padding:12px 28px; border-radius:14px; font-family:var(--om-font); box-shadow:0 10px 25px rgba(231,76,60,0.25);" 
                            onclick="frappe.set_route('List', 'Outgoing Letter', {workflow_state: ['not in', ['مُرسل', 'مرفوض']], due_date: ['<', '${frappe.datetime.get_today()}']})">
                            مراجعة الصادر 🏃‍♂️
                        </button>
                    </div>`;
                    listview.page.main.prepend(banner);
                }
            }
        });
    }
};
