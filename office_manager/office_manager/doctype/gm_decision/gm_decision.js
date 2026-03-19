// Copyright (c) 2026, Office Manager and contributors
// For license information, please see license.txt

frappe.ui.form.on('GM Decision', {
    refresh(frm) {
        // Color status indicator
        const statusColors = {
            'معلق': 'yellow',
            'قيد التنفيذ': 'blue',
            'منجز': 'green',
            'ملغي': 'gray'
        };
        if (frm.doc.status) {
            frm.page.set_indicator(frm.doc.status, statusColors[frm.doc.status] || 'gray');
        }

        // Add quick action buttons
        if (frm.doc.status === 'معلق') {
            frm.add_custom_button(__('بدء التنفيذ'), () => {
                frm.set_value('status', 'قيد التنفيذ');
                frm.save();
            }, __('إجراءات'));
        }
        if (frm.doc.status === 'قيد التنفيذ') {
            frm.add_custom_button(__('تحديد كمنجز'), () => {
                frm.set_value('status', 'منجز');
                frm.set_value('completion_percentage', 100);
                frm.save();
            }, __('إجراءات'));
        }
    },

    status(frm) {
        if (frm.doc.status === 'منجز') {
            frm.set_value('completion_percentage', 100);
        }
    }
});
