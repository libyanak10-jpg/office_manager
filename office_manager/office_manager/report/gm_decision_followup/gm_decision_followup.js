// Copyright (c) 2026, Office Manager and contributors
// For license information, please see license.txt

frappe.query_reports["GM Decision Followup"] = {
    "filters": [
        {
            "fieldname": "status",
            "label": __("الحالة"),
            "fieldtype": "Select",
            "options": "\nمعلق\nقيد التنفيذ\nمنجز\nملغي"
        },
        {
            "fieldname": "priority",
            "label": __("الأولوية"),
            "fieldtype": "Select",
            "options": "\nعادي\nعاجل\nسري"
        },
        {
            "fieldname": "from_date",
            "label": __("من تاريخ"),
            "fieldtype": "Date"
        },
        {
            "fieldname": "to_date",
            "label": __("إلى تاريخ"),
            "fieldtype": "Date"
        }
    ]
};
