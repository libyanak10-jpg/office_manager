# Copyright (c) 2026, Office Manager and contributors
# For license information, please see license.txt

import frappe
from frappe import _

def execute(filters=None):
    columns, data = [], []
    
    columns = get_columns()
    data = get_data(filters)
    chart = get_chart_data(data)
    
    return columns, data, None, chart

def get_columns():
    return [
        {
            "fieldname": "name",
            "label": _("رقم القرار"),
            "fieldtype": "Link",
            "options": "GM Decision",
            "width": 120
        },
        {
            "fieldname": "decision_title",
            "label": _("عنوان القرار"),
            "fieldtype": "Data",
            "width": 250
        },
        {
            "fieldname": "date",
            "label": _("تاريخ القرار"),
            "fieldtype": "Date",
            "width": 120
        },
        {
            "fieldname": "due_date",
            "label": _("تاريخ الاستحقاق"),
            "fieldtype": "Date",
            "width": 120
        },
        {
            "fieldname": "status",
            "label": _("الحالة"),
            "fieldtype": "Data",
            "width": 100
        },
        {
            "fieldname": "priority",
            "label": _("الأولوية"),
            "fieldtype": "Data",
            "width": 100
        },
        {
            "fieldname": "responsible_person",
            "label": _("المسؤول"),
            "fieldtype": "Data",
            "width": 150
        },
        {
            "fieldname": "completion_percentage",
            "label": _("نسبة الإنجاز"),
            "fieldtype": "Percent",
            "width": 100
        }
    ]

def get_data(filters):
    conditions = ""
    
    if filters.get("status"):
        conditions += f" AND status = '{filters.get('status')}'"
        
    if filters.get("priority"):
        conditions += f" AND priority = '{filters.get('priority')}'"
        
    if filters.get("from_date") and filters.get("to_date"):
        conditions += f" AND date BETWEEN '{filters.get('from_date')}' AND '{filters.get('to_date')}'"
        
    query = f"""
        SELECT 
            name, 
            decision_title, 
            date, 
            due_date, 
            status, 
            priority, 
            responsible_person, 
            completion_percentage
        FROM 
            `tabGM Decision`
        WHERE 
            docstatus < 2 {conditions}
        ORDER BY 
            date DESC
    """
    
    return frappe.db.sql(query, as_dict=True)

def get_chart_data(data):
    if not data:
        return None
        
    status_counts = {"معلق": 0, "قيد التنفيذ": 0, "منجز": 0, "ملغي": 0}
    
    for row in data:
        if row.status in status_counts:
            status_counts[row.status] += 1
            
    return {
        "data": {
            "labels": ["معلق", "قيد التنفيذ", "منجز", "ملغي"],
            "datasets": [
                {
                    "name": "حالة القرارات",
                    "values": [
                        status_counts["معلق"], 
                        status_counts["قيد التنفيذ"], 
                        status_counts["منجز"], 
                        status_counts["ملغي"]
                    ]
                }
            ]
        },
        "type": "donut",
        "colors": ["#f39c12", "#3498db", "#27ae60", "#7f8c8d"]
    }
