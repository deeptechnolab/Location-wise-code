import frappe
from frappe.model.document import Document

class CountryCodeLogic(Document):
    @frappe.whitelist()
    def get_data(self):
        month_list = [
            "Country Zone",
            "States",
            "State Zone",
            "Districts",
            "District Zone",
            "Area",
            "Area Zone",
            "Society",
            "Sub Society",
            "Street",
        ]
        for idx, m in enumerate(month_list):
            mnth = self.append("country_code_logic_table", {})
            mnth.doctype_list = m
            mnth.is_parent_group = 1 if idx < len(month_list) - 1 else 0

    @frappe.whitelist()
    def get_doctype_data(self):
        month_list = [
            "Employee",
            # "Lead",
            # "Customer",
        ]
        for m in month_list:
            mnth = self.append("logic_code_boundaries", {})
            mnth.doctype_list = m
