import frappe
from frappe.model.document import Document


class RoomBooking(Document):
	def validate(self):
		self.check_overlap()

	def check_overlap(self):
		overlap = frappe.db.sql("""
			SELECT name FROM `tabRoom Booking`
			WHERE room = %s
			AND name != %s
			AND (
				(from_datetime < %s AND to_datetime > %s) OR
				(from_datetime < %s AND to_datetime > %s) OR
				(from_datetime >= %s AND to_datetime <= %s)
			)
		""", (self.room, self.name or "", self.to_datetime, self.from_datetime, self.from_datetime, self.to_datetime, self.from_datetime, self.to_datetime))

		if overlap:
			frappe.throw(frappe._("The room {0} is already booked for this time period ({1})").format(
				frappe.bold(self.room),
				frappe.bold(overlap[0][0])
			))
