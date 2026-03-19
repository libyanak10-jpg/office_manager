import frappe

def get_fields_for_doctype(doc_type):
    is_incoming = doc_type == "Incoming Letter"
    is_outgoing = doc_type == "Outgoing Letter"

    fields = [
        # ---- القسم الأول: المحتوى ----
        {"fieldname": "content_section", "fieldtype": "Section Break", "label": "المحتوى"},
        {"fieldname": "content", "fieldtype": "Text Editor", "label": "نص المراسلة"},
        {"fieldname": "cb_0", "fieldtype": "Column Break"},
        {"fieldname": "date", "fieldtype": "Date", "label": "تاريخ المراسلة", "in_list_view": 1, "reqd": 1, "default": "Today"},
        {"fieldname": "due_date", "fieldtype": "Date", "label": "تاريخ الاستحقاق", "in_list_view": 1},
        {"fieldname": "cb_1", "fieldtype": "Column Break"},
        {"fieldtype": "Select", "fieldname": "priority", "label": "الأولوية",
         "options": "عادي\nعاجل\nسري", "default": "عادي", "in_list_view": 1},

        # ---- القسم الثاني: معلومات المرسل ----
        {"fieldname": "sender_section", "fieldtype": "Section Break", "label": "معلومات المرسل"},
    ]

    # تصنيف المرسل (للوارد والداخلي فقط)
    if not is_outgoing:
        fields.extend([
            {"fieldtype": "Select", "fieldname": "sender_type", "label": "تصنيف المرسل",
             "options": "فرد\nشركة\nمصرف ليبيا المركزي\nإدارة داخلية",
             "reqd": 1, "default": "فرد" if is_incoming else "إدارة داخلية"},

            # --- فرد ---
            {"fieldname": "sender_full_name", "fieldtype": "Data", "label": "الاسم الكامل",
             "depends_on": "eval:doc.sender_type=='فرد'",
             "mandatory_depends_on": "eval:doc.sender_type=='فرد'"},
            {"fieldname": "sender_id_number", "fieldtype": "Data", "label": "رقم الهوية",
             "depends_on": "eval:doc.sender_type=='فرد'"},
            {"fieldname": "cb_indv_1", "fieldtype": "Column Break",
             "depends_on": "eval:doc.sender_type=='فرد'"},
            {"fieldname": "sender_position", "fieldtype": "Data", "label": "المنصب / الوظيفة",
             "depends_on": "eval:doc.sender_type=='فرد'"},
            {"fieldname": "sender_department_name", "fieldtype": "Data", "label": "الجهة / القسم",
             "depends_on": "eval:doc.sender_type=='فرد'"},
            {"fieldname": "cb_indv_2", "fieldtype": "Column Break",
             "depends_on": "eval:doc.sender_type=='فرد'"},
            {"fieldname": "sender_phone", "fieldtype": "Data", "label": "رقم الهاتف",
             "depends_on": "eval:doc.sender_type=='فرد'"},
            {"fieldname": "sender_email", "fieldtype": "Data", "label": "البريد الإلكتروني",
             "depends_on": "eval:doc.sender_type=='فرد'", "options": "Email"},

            # --- شركة ---
            {"fieldname": "company_name", "fieldtype": "Data", "label": "اسم الشركة",
             "depends_on": "eval:doc.sender_type=='شركة'",
             "mandatory_depends_on": "eval:doc.sender_type=='شركة'"},
            {"fieldname": "company_cr_number", "fieldtype": "Data", "label": "رقم السجل التجاري",
             "depends_on": "eval:doc.sender_type=='شركة'"},
            {"fieldname": "company_address", "fieldtype": "Small Text", "label": "عنوان الشركة",
             "depends_on": "eval:doc.sender_type=='شركة'"},
            {"fieldname": "cb_comp_1", "fieldtype": "Column Break",
             "depends_on": "eval:doc.sender_type=='شركة'"},
            {"fieldname": "company_contact_person", "fieldtype": "Data",
             "label": "اسم المسؤول / جهة الاتصال",
             "depends_on": "eval:doc.sender_type=='شركة'"},
            {"fieldname": "company_phone", "fieldtype": "Data", "label": "رقم هاتف الشركة",
             "depends_on": "eval:doc.sender_type=='شركة'"},
            {"fieldname": "company_email", "fieldtype": "Data",
             "label": "البريد الإلكتروني للشركة",
             "depends_on": "eval:doc.sender_type=='شركة'", "options": "Email"},

            # --- مصرف ليبيا المركزي ---
            {"fieldname": "cbl_department", "fieldtype": "Data", "label": "الإدارة / القسم",
             "depends_on": "eval:doc.sender_type=='مصرف ليبيا المركزي'",
             "mandatory_depends_on": "eval:doc.sender_type=='مصرف ليبيا المركزي'"},
            {"fieldname": "cbl_reference_number", "fieldtype": "Data",
             "label": "رقم المرجع من المركزي",
             "depends_on": "eval:doc.sender_type=='مصرف ليبيا المركزي'"},
            {"fieldname": "cb_cbl_1", "fieldtype": "Column Break",
             "depends_on": "eval:doc.sender_type=='مصرف ليبيا المركزي'"},
            {"fieldname": "cbl_signatory_name", "fieldtype": "Data", "label": "اسم الموقع",
             "depends_on": "eval:doc.sender_type=='مصرف ليبيا المركزي'"},
            {"fieldname": "cbl_signatory_position", "fieldtype": "Data", "label": "منصب الموقع",
             "depends_on": "eval:doc.sender_type=='مصرف ليبيا المركزي'"},

            # --- إدارة داخلية ---
            {"fieldname": "internal_sending_department", "fieldtype": "Data",
             "label": "اسم الإدارة المرسلة",
             "depends_on": "eval:doc.sender_type=='إدارة داخلية'",
             "mandatory_depends_on": "eval:doc.sender_type=='إدارة داخلية'"},
            {"fieldname": "cb_int_1", "fieldtype": "Column Break",
             "depends_on": "eval:doc.sender_type=='إدارة داخلية'"},
            {"fieldname": "internal_responsible_manager", "fieldtype": "Data",
             "label": "اسم المسؤول / المدير",
             "depends_on": "eval:doc.sender_type=='إدارة داخلية'"},
        ])
    else:
        # للصادر: المرسل دائماً إدارة داخلية
        fields.extend([
            {"fieldname": "sender_department", "fieldtype": "Data",
             "label": "اسم الإدارة المرسلة", "reqd": 1},
            {"fieldname": "cb_sender_out", "fieldtype": "Column Break"},
            {"fieldname": "sender_manager", "fieldtype": "Data",
             "label": "اسم المسؤول / المدير"},
        ])

    # ---- القسم الثالث: معلومات المستلم ----
    fields.append({"fieldname": "recipient_section", "fieldtype": "Section Break",
                   "label": "معلومات المستلم والتوجيه"})

    if is_outgoing:
        # تصنيف المستلم (للصادر)
        fields.extend([
            {"fieldtype": "Select", "fieldname": "recipient_type", "label": "تصنيف المستلم",
             "options": "فرد\nشركة\nمصرف ليبيا المركزي\nإدارة داخلية",
             "reqd": 1, "default": "مصرف ليبيا المركزي"},

            # --- فرد ---
            {"fieldname": "rec_full_name", "fieldtype": "Data", "label": "الاسم الكامل",
             "depends_on": "eval:doc.recipient_type=='فرد'",
             "mandatory_depends_on": "eval:doc.recipient_type=='فرد'"},
            {"fieldname": "rec_id_number", "fieldtype": "Data", "label": "رقم الهوية",
             "depends_on": "eval:doc.recipient_type=='فرد'"},
            {"fieldname": "cb_rec_indv_1", "fieldtype": "Column Break",
             "depends_on": "eval:doc.recipient_type=='فرد'"},
            {"fieldname": "rec_position", "fieldtype": "Data", "label": "المنصب / الوظيفة",
             "depends_on": "eval:doc.recipient_type=='فرد'"},
            {"fieldname": "rec_department_name", "fieldtype": "Data", "label": "الجهة / القسم",
             "depends_on": "eval:doc.recipient_type=='فرد'"},
            {"fieldname": "cb_rec_indv_2", "fieldtype": "Column Break",
             "depends_on": "eval:doc.recipient_type=='فرد'"},
            {"fieldname": "rec_phone", "fieldtype": "Data", "label": "رقم الهاتف",
             "depends_on": "eval:doc.recipient_type=='فرد'"},
            {"fieldname": "rec_email", "fieldtype": "Data", "label": "البريد الإلكتروني",
             "depends_on": "eval:doc.recipient_type=='فرد'", "options": "Email"},

            # --- شركة ---
            {"fieldname": "rec_company_name", "fieldtype": "Data", "label": "اسم الشركة",
             "depends_on": "eval:doc.recipient_type=='شركة'",
             "mandatory_depends_on": "eval:doc.recipient_type=='شركة'"},
            {"fieldname": "rec_company_cr_number", "fieldtype": "Data",
             "label": "رقم السجل التجاري",
             "depends_on": "eval:doc.recipient_type=='شركة'"},
            {"fieldname": "rec_company_address", "fieldtype": "Small Text",
             "label": "عنوان الشركة",
             "depends_on": "eval:doc.recipient_type=='شركة'"},
            {"fieldname": "cb_rec_comp_1", "fieldtype": "Column Break",
             "depends_on": "eval:doc.recipient_type=='شركة'"},
            {"fieldname": "rec_company_contact", "fieldtype": "Data",
             "label": "اسم المسؤول / جهة الاتصال",
             "depends_on": "eval:doc.recipient_type=='شركة'"},
            {"fieldname": "rec_company_phone", "fieldtype": "Data", "label": "رقم هاتف الشركة",
             "depends_on": "eval:doc.recipient_type=='شركة'"},
            {"fieldname": "rec_company_email", "fieldtype": "Data",
             "label": "البريد الإلكتروني للشركة",
             "depends_on": "eval:doc.recipient_type=='شركة'", "options": "Email"},

            # --- مصرف ليبيا المركزي ---
            {"fieldname": "rec_cbl_department", "fieldtype": "Data", "label": "الإدارة / القسم",
             "depends_on": "eval:doc.recipient_type=='مصرف ليبيا المركزي'",
             "mandatory_depends_on": "eval:doc.recipient_type=='مصرف ليبيا المركزي'"},
            {"fieldname": "rec_cbl_reference", "fieldtype": "Data",
             "label": "رقم المرجع من المركزي",
             "depends_on": "eval:doc.recipient_type=='مصرف ليبيا المركزي'"},
            {"fieldname": "cb_rec_cbl_1", "fieldtype": "Column Break",
             "depends_on": "eval:doc.recipient_type=='مصرف ليبيا المركزي'"},
            {"fieldname": "rec_cbl_signatory", "fieldtype": "Data", "label": "اسم الموقع",
             "depends_on": "eval:doc.recipient_type=='مصرف ليبيا المركزي'"},
            {"fieldname": "rec_cbl_position", "fieldtype": "Data", "label": "منصب الموقع",
             "depends_on": "eval:doc.recipient_type=='مصرف ليبيا المركزي'"},

            # --- إدارة داخلية ---
            {"fieldname": "rec_internal_dept", "fieldtype": "Data",
             "label": "اسم الإدارة المستلمة",
             "depends_on": "eval:doc.recipient_type=='إدارة داخلية'",
             "mandatory_depends_on": "eval:doc.recipient_type=='إدارة داخلية'"},
            {"fieldname": "cb_rec_int_1", "fieldtype": "Column Break",
             "depends_on": "eval:doc.recipient_type=='إدارة داخلية'"},
            {"fieldname": "rec_internal_manager", "fieldtype": "Data",
             "label": "اسم المسؤول / المدير",
             "depends_on": "eval:doc.recipient_type=='إدارة داخلية'"},
        ])
    else:
        fields.extend([
            {"fieldname": "recipient_name", "fieldtype": "Data", "label": "اسم المستلم"},
            {"fieldname": "followup_officer", "fieldtype": "Data",
             "label": "توجيه المراسلة إلى (مسؤول المتابعة)"},
            {"fieldname": "cb_rec_in", "fieldtype": "Column Break"},
            {"fieldname": "recipient_department", "fieldtype": "Data",
             "label": "قسم المستلم"},
        ])

    # ---- قسم المرفقات ----
    fields.extend([
        {"fieldname": "attachment_section", "fieldtype": "Section Break", "label": "المرفقات"},
        {"fieldname": "attachment", "fieldtype": "Attach", "label": "المرفق الأول"},
        {"fieldname": "attachment_2", "fieldtype": "Attach", "label": "المرفق الثاني"},
        {"fieldname": "attachment_3", "fieldtype": "Attach", "label": "المرفق الثالث"},
    ])

    return fields


def perform_update():
    # ------ Incoming Letter ------
    doc_in = frappe.get_doc("DocType", "Incoming Letter")
    doc_in.fields = []
    doc_in.append("fields", {
        "fieldname": "reference_number", "fieldtype": "Data",
        "in_list_view": 1, "label": "رقم المرجع", "reqd": 1
    })
    doc_in.append("fields", {
        "fieldname": "status", "fieldtype": "Select",
        "in_list_view": 1, "label": "الحالة",
        "options": "قيد المراجعة\nمعالج\nمؤرشف", "default": "قيد المراجعة"
    })
    doc_in.append("fields", {"fieldname": "cb_status", "fieldtype": "Column Break"})
    for f in get_fields_for_doctype("Incoming Letter"):
        doc_in.append("fields", f)
    doc_in.save(ignore_permissions=True)
    print("✓ Incoming Letter updated")

    # ------ Outgoing Letter ------
    doc_out = frappe.get_doc("DocType", "Outgoing Letter")
    doc_out.fields = []
    doc_out.append("fields", {
        "fieldname": "subject", "fieldtype": "Data",
        "in_list_view": 1, "label": "الموضوع", "reqd": 1
    })
    doc_out.append("fields", {
        "fieldname": "workflow_state", "fieldtype": "Select",
        "in_list_view": 1, "label": "الحالة",
        "options": "مسودة\nبانتظار موافقة المدير\nمعتمد\nمُرسل\nمرفوض", "default": "مسودة"
    })
    doc_out.append("fields", {"fieldname": "cb_status_out", "fieldtype": "Column Break"})
    for f in get_fields_for_doctype("Outgoing Letter"):
        doc_out.append("fields", f)
    doc_out.save(ignore_permissions=True)
    print("✓ Outgoing Letter updated")

    # ------ Internal Letter ------
    if frappe.db.exists("DocType", "Internal Letter"):
        doc_int = frappe.get_doc("DocType", "Internal Letter")
        doc_int.fields = []
    else:
        doc_int = frappe.new_doc("DocType")
        doc_int.name = "Internal Letter"
        doc_int.module = "Office Manager"
        doc_int.naming_rule = "Expression"
        doc_int.autoname = "INT-LTR-.YYYY.-.#####"
        doc_int.sort_field = "date"
        doc_int.track_changes = 1
        doc_int.sort_order = "DESC"

    doc_int.append("fields", {
        "fieldname": "subject", "fieldtype": "Data",
        "in_list_view": 1, "label": "الموضوع", "reqd": 1
    })
    doc_int.append("fields", {
        "fieldname": "status", "fieldtype": "Select",
        "in_list_view": 1, "label": "الحالة",
        "options": "مسودة\nقيد المراجعة\nمعالج", "default": "مسودة"
    })
    doc_int.append("fields", {"fieldname": "cb_status_int", "fieldtype": "Column Break"})
    # for Internal Letter, use sender_type starting at "إدارة داخلية"
    for f in get_fields_for_doctype("Internal Letter"):
        doc_int.append("fields", f)
    doc_int.save(ignore_permissions=True)
    print("✓ Internal Letter updated")

    # ------ Workspace ------
    if frappe.db.exists("Workspace", "Office Manager"):
        ws = frappe.get_doc("Workspace", "Office Manager")
        ws.app = "office_manager"
        ws.module = "Office Manager"
        ws.public = 1
        ws.type = "Workspace"
        if not ws.title:
            ws.title = ws.label or "Office Manager"
        ws.save(ignore_permissions=True)
        print("✓ Workspace Office Manager updated")
    
    # ------ Workspace Sidebar ------
    if not frappe.db.exists("Workspace Sidebar", "Office Manager"):
        sb = frappe.new_doc("Workspace Sidebar")
        sb.name = "Office Manager"
        sb.title = "Office Manager"
        
        meta = sb.meta
        field_list = [f.fieldname for f in meta.fields]
        
        if "standard" in field_list:
            sb.standard = 1
        if "app" in field_list:
            sb.app = "office_manager"
        
        sb.append("items", {
            "item_name": "Office Manager",
            "label": "Office Manager"
        })
        sb.insert(ignore_permissions=True)
        print("✓ Workspace Sidebar Office Manager created")

    frappe.db.commit()
    print("✓ All done")

if __name__ == "__main__":
    perform_update()
