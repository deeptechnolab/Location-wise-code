from erpnext.setup.doctype.territory.territory import Territory
import frappe


class CustomTerritory(Territory):

    def before_insert(self):
        """Set the name using the naming series with custom_unique_code."""
        self.update_unique_code()

    def update_unique_code(self):
        if not self.parent_territory or not self.custom_territory_type:
            frappe.throw("Parent Territory or Custom Territory Type is missing.")

        country_code_logic = frappe.get_value(
            "Country Code Logic",
            {"name": self.custom_country, "docstatus": 1},  # Filter by docstatus
            ["name", "country_code"],
        )

        if not country_code_logic:
            frappe.throw(f"No Country Code Logic found for {self.custom_country}.")

        country_code_logic_name, country_code = country_code_logic  

        if self.custom_territory_type == "Country":
            self.custom_unique_code = country_code
            return

        count = frappe.db.count("Territory", {
            "parent_territory": self.parent_territory,
            "custom_territory_type": self.custom_territory_type
        }) + 1 

        parent_territory_data = frappe.get_value(
            "Territory", {"name": self.parent_territory}, ["custom_unique_code"]
        )

        parent_unique_code = parent_territory_data

        matching_row = frappe.get_value(
            "Country Code Logic Table",
            {"parent": country_code_logic_name, "doctype_list": self.custom_territory_type},
            ["preview", "select"],
        )

        if not matching_row:
            frappe.throw(f"No matching entry in Country Code Logic Table for {self.custom_territory_type}.")

        preview, selection_type = matching_row

        if selection_type == "Single":
            if count > 9:
                frappe.throw("Cannot add more records. Maximum limit of 9 reached.")
            print("parent_unique_code \n\n\n\n\n\n\n",parent_unique_code , str(count))
            self.custom_unique_code = parent_unique_code + str(count)

        elif selection_type == "Double":
            if count > 99:
                frappe.throw("Cannot add more records. Maximum limit of 99 reached.")
            self.custom_unique_code = parent_unique_code + str(count).zfill(2)

        elif selection_type == "Triple":
            if count > 999:
                frappe.throw("Cannot add more records. Maximum limit of 999 reached.")
            self.custom_unique_code = parent_unique_code + str(count).zfill(3)

        else:
            frappe.throw(f"Invalid selection type {selection_type} in Country Code Logic Table.")




@frappe.whitelist()
def get_territory_children(parent="", **kwargs):
    """Fetch child territories for the tree view"""
    if parent == "All Territories":
        parent = ""

    children = frappe.get_all(
        "Territory", filters={"parent_territory": parent}, fields=["*"]
    )

    return children


@frappe.whitelist()
def get_territory_detail(parent):
    territory = frappe.get_doc("Territory", parent)
    return territory


@frappe.whitelist()
def create_child_territory(
    custom_parent_territory_type,
    is_group,
    parent_territory,
    territory_name,
    custom_country,
    custom_territory_type,
    custom_zone_type=None,
    territory_manager=None,
):
    new_territory = frappe.get_doc(
        {
            "doctype": "Territory",
            "territory_name": territory_name,
            "parent_territory": parent_territory,
            "custom_territory_type": custom_territory_type,
            "custom_zone_type": custom_zone_type,
            "custom_country": custom_country,
            "is_group": is_group,
            "custom_parent_territory_type": custom_parent_territory_type,
            "territory_manager": territory_manager,
        }
    )
    new_territory.insert()
    return new_territory.name


@frappe.whitelist()
def get_territory_details(territory_name):
    """Fetch territory type and salesperson details (employee full name and designation) for a given territory."""
    if not territory_name:
        return {}

    # Fetch the territory type and linked sales person
    territory = frappe.db.get_value(
        "Territory",
        territory_name,
        ["custom_territory_type", "territory_manager","custom_zone_type"],
        as_dict=True,
    )

    if not territory:
        return {}

    # Fetch salesperson details (employee full name and designation)
    salesperson = None
    if territory.get("territory_manager"):
        salesperson = frappe.db.get_value(
            "Sales Person",
            territory.get("territory_manager"),
            ["custom_employee_full_name", "custom_employee_designation"],
            as_dict=True,
        )

    return {
        "custom_territory_type": territory.get("custom_territory_type", ""),
        "custom_employee_full_name": (
            salesperson.get("custom_employee_full_name", "") if salesperson else ""
        ),
        "custom_employee_designation": (
            salesperson.get("custom_employee_designation", "") if salesperson else ""
        ),
        "custom_zone_type": territory.get("custom_zone_type", ""),
    }


import frappe
from frappe.utils import today
from frappe import _



import frappe

@frappe.whitelist()
def get_employee_territory_context():
    country = frappe.db.get_default("country")
    result = {
        "country": country,
        "territory_type_filter": [],
        "custom_territory_filter": {
            "custom_country": country,
            "custom_territory_type": ""
        }
    }

    # Get Country Code Logic for the country
    ccl = frappe.get_list("Country Code Logic", filters={"country": country}, fields=["name"])
    if not ccl:
        # 🔁 Fallback: No logic data → allow all Territory Types
        territory_types = frappe.get_all("Territory Type", pluck="name")
        result["territory_type_filter"] = territory_types
        return result

    # ✅ Proceed if logic exists
    ccl_doc = frappe.get_doc("Country Code Logic", ccl[0].name)
    logic_code_boundaries = ccl_doc.get("logic_code_boundaries", [])
    country_code_logic_table = ccl_doc.get("country_code_logic_table", [])

    # Get Employee's boundary config
    employee_row = next((row for row in logic_code_boundaries if row.doctype_list == "Employee"), None)
    if not employee_row or not employee_row.territory_type:
        # Still fallback if row incomplete
        territory_types = frappe.get_all("Territory Type", pluck="name")
        result["territory_type_filter"] = territory_types
        return result

    # Get all types up to the boundary index
    boundary_index = next(
        (i for i, row in enumerate(country_code_logic_table) if row.doctype_list == employee_row.territory_type),
        -1
    )
    if boundary_index >= 0:
        result["territory_type_filter"] = [
            row.doctype_list for row in country_code_logic_table[:boundary_index + 1]
        ]

    # Set filter for the Territory field
    result["custom_territory_filter"]["custom_territory_type"] = employee_row.territory_type

    return result


@frappe.whitelist()
def get_territory_unique_code(territory_name):
    code = frappe.db.get_value("Territory", territory_name, "custom_unique_code")
    return {"custom_unique_code": code}



@frappe.whitelist()
def get_sales_person_and_route_info():
    user_email = frappe.session.user
    country = frappe.db.get_single_value("System Settings", "country")

    employee = frappe.db.get_value("Employee", {"user_id": user_email}, ["name", "employee_name"], as_dict=True)
    if not employee:
        frappe.throw(_("No employee found for the logged-in user."))

    sales_person = frappe.db.get_value("Sales Person", {"employee": employee.name}, ["name", "custom_employee_designation"], as_dict=True)

    result = {
        "sales_person": None,
        "designation": None,
        "territory": None,
        "country": country,
        "assigned_territories": [],
    }

    if sales_person:
        result["sales_person"] = sales_person.name
        result["designation"] = sales_person.custom_employee_designation

        # Check today's route allocation
        route = frappe.db.get_value("Route Allocation", {
            "sales_person": sales_person.name,
            "status": "Working",
            "date": today()
        }, "area")

        if route:
            result["territory"] = route

        assigned = frappe.get_all("Territory", {
            "territory_manager": sales_person.name,
            "custom_territory_type": "Area",
            "custom_country": country
        }, ["name"])

        if assigned:
            result["assigned_territories"] = [t.name for t in assigned]
            return result


    return result



