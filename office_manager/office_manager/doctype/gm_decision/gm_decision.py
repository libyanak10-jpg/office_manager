# Copyright (c) 2026, Office Manager and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document


class GMDecision(Document):
    def validate(self):
        # Auto-set completion date when status is منجز
        if self.status == "منجز" and not self.completion_date:
            self.completion_date = frappe.utils.today()
        # Auto set percentage to 100 when done
        if self.status == "منجز" and (not self.completion_percentage or self.completion_percentage < 100):
            self.completion_percentage = 100
        if self.status == "ملغي":
            self.completion_percentage = 0
