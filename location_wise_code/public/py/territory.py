from erpnext.setup.doctype.territory.territory import Territory
import frappe


class CustomTerritory(Territory):

    def before_insert(self):
        """Set the name using the naming series with custom_unique_code."""
        self.update_unique_code()
        # self.name = f"{self.custom_unique_code}-{self.territory_name}"

    # def validate(self):
    #     super().validate()
    #     self.update_unique_code()

    def update_unique_code(self):
        # Ensure required fields exist
        if not self.parent_territory or not self.custom_territory_type:
            frappe.throw("Parent Territory or Custom Territory Type is missing.")

        # Fetch country code logic
        country_code_logic = frappe.get_value(
            "Country Code Logic",
            {"name": self.custom_country},
            ["name", "country_code"],
        )

        if not country_code_logic:
            frappe.throw(f"No Country Code Logic found for {self.parent_territory}.")

        # If territory type is "Country", set country code directly
        if self.custom_territory_type == "Country":
            self.custom_unique_code = country_code_logic[1]
            return

        # Count existing territories to generate a unique code
        count = (
            frappe.db.count(
                "Territory",
                filters={
                    "parent_territory": self.parent_territory,
                    "custom_territory_type": self.custom_territory_type,
                },
            )
            + 1
        )

        # Fetch matching preview from the child table
        matching_row = frappe.get_value(
            "Country Code Logic Table",
            {
                "parent": country_code_logic[0],
                "doctype_list": self.custom_territory_type,
            },
            "preview",
        )

        if not matching_row:
            frappe.throw(
                f"No matching entry in Country Code Logic Table for {self.custom_territory_type}."
            )

        # Set custom unique code
        self.custom_unique_code = matching_row + str(count)
        


# @frappe.whitelist()
# def update_unique_code(doc):
#     doc = frappe.parse_json(doc)
#     count = (
#         frappe.db.count(
#             "Territory",
#             filters={
#                 "parent_territory": doc.get("parent_territory"),
#                 "custom_territory_type": doc.get("custom_territory_type"),
#             },
#         )
#         + 1
#     )

#     if not doc.get("parent_territory") or not doc.get("custom_territory_type"):
#         return {
#             "status": "error",
#             "message": "Parent Territory or Custom Territory Type is missing.",
#         }

#     country_code_logic = frappe.get_value(
#         "Country Code Logic",
#         {"name": doc.get("custom_country")},
#         ["name", "country_code"],
#     )


#     if not country_code_logic:
#         return {
#             "status": "error",
#             "message": f"No Country Code Logic found for {doc.get('parent_territory')}.",
#         }

#     if doc.get("custom_territory_type") == "Country":
#         return {"status": "success", "custom_unique_code": country_code_logic[1]}
#     else:
#         matching_row = frappe.get_value(
#             "Country Code Logic Table",
#             {
#                 "parent": country_code_logic[0],
#                 "doctype_list": doc.get("custom_territory_type"),
#             },
#             "preview",
#         )
#         matching_result = matching_row + str(count)
#         if not matching_result:
#             return {
#                 "status": "error",
#                 "message": f"No matching entry in Country Code Logic Table for {doc.get('custom_territory_type')}.",
#             }

#         return {"status": "success", "custom_unique_code": matching_result}


# @frappe.whitelist()
# def check_territory_type(custom_territory_type):
#     if not custom_territory_type:
#         return {"status": "error", "message": "Parent Territory Type is missing."}

#     data = frappe.get_doc("Territory Type", custom_territory_type)
#     return {"status": "success", "message": data}


@frappe.whitelist()
def get_territory_children(parent="", **kwargs):
    """Fetch child territories for the tree view"""
    if parent == "All Territories":
        parent = ""

    children = frappe.get_all(
        "Territory",
        filters={"parent_territory": parent},
        fields=["*"]
    )

    return children

@frappe.whitelist()
def get_territory_detail(parent):
    territory = frappe.get_doc("Territory", parent)
    return  territory
    


@frappe.whitelist()
def create_child_territory(custom_parent_territory_type,is_group, parent_territory ,territory_name, custom_country, custom_territory_type , territory_manager = None):
    new_territory = frappe.get_doc({
        "doctype": "Territory",
        "territory_name": territory_name,
        "parent_territory": parent_territory,
        "custom_territory_type": custom_territory_type,
        "custom_country":custom_country,
        "is_group": is_group,
        "custom_parent_territory_type": custom_parent_territory_type,
        "territory_manager":territory_manager
    })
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
        ["custom_territory_type", "territory_manager"],
        as_dict=True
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
            as_dict=True
        )

    return {
        "custom_territory_type": territory.get("custom_territory_type", ""),
        "custom_employee_full_name": salesperson.get("custom_employee_full_name", "") if salesperson else "",
        "custom_employee_designation": salesperson.get("custom_employee_designation", "") if salesperson else ""
    }


# @frappe.whitelist()
# def get_next_territory_type(parent_territory_type, custom_country):
#     if not parent_territory_type:
#         return {"status": "error", "message": "Parent Territory Type is missing."}

#     if not custom_country:
#         return {"status": "error", "message": "Custom Country is missing."}

#     if parent_territory_type == "All Territories":
#         return {"status": "success", "next_territory_type": "Country"}

#     if parent_territory_type == "Country":
#         country_code_logic = frappe.get_all(
#             "Country Code Logic",
#             filters={"name": custom_country},
#             fields=["name"],
#             limit=1,
#         )

#         if not country_code_logic:
#             return {
#                 "status": "error",
#                 "message": "No matching Country Code Logic found for this country.",
#             }

#         country_code_logic_name = country_code_logic[0]["name"]

#         country_zone_entry = frappe.get_all(
#             "Country Code Logic Table",
#             filters={"parent": country_code_logic_name, "doctype_list": "Country Zone"},
#             fields=["select"],
#             order_by="idx ASC",
#             limit=1,
#         )

#         if not country_zone_entry:
#             return {
#                 "status": "error",
#                 "message": "No 'Country Zone' found in Country Code Logic for this country.",
#             }

#         return {"status": "success", "next_territory_type": "Country Zone"}

#     country_code_logic = frappe.get_all(
#         "Country Code Logic", filters={"name": custom_country}, fields=["name"], limit=1
#     )

#     if not country_code_logic:
#         return {
#             "status": "error",
#             "message": "No matching Country Code Logic found for this country.",
#         }

#     country_code_logic_name = country_code_logic[0]["name"]

#     country_code_logic_row = frappe.get_all(
#         "Country Code Logic Table",
#         filters={
#             "parent": country_code_logic_name,
#             "doctype_list": parent_territory_type,
#         },
#         fields=["idx", "parent"],
#         order_by="idx ASC",
#     )

#     if not country_code_logic_row:
#         return {
#             "status": "error",
#             "message": "No matching entry found in Country Code Logic.",
#         }

#     parent_value = country_code_logic_row[0]["parent"]
#     current_idx = country_code_logic_row[0]["idx"]

#     # Find the next valid doctype_list
#     next_row = frappe.get_all(
#         "Country Code Logic Table",
#         filters={
#             "parent": parent_value,
#             "idx": current_idx + 1,
#         },
#         fields=["doctype_list"],
#         order_by="idx ASC",
#         limit=1,
#     )

#     if not next_row:
#         return {"status": "error", "message": "No Territory Found"}

#     return {"status": "success", "next_territory_type": next_row[0]["doctype_list"]}


# @frappe.whitelist()
# def get_previous_territory_type(custom_territory_type, custom_country):
#     if not custom_territory_type:
#         return {"status": "error", "message": "Territory Type is missing."}

#     if not custom_country:
#         return {"status": "error", "message": "Custom Country is missing."}

#     # Directly set values for "Country" and "Country Zone"
#     if custom_territory_type == "Country":
#         return {"status": "success", "custom_parent_territory_type": "All Territories"}

#     if custom_territory_type == "Country Zone":
#         return {"status": "success", "custom_parent_territory_type": "Country"}

#     # Fetch Country Code Logic for the given country
#     country_code_logic = frappe.get_all(
#         "Country Code Logic",
#         filters={"name": custom_country},
#         fields=["name"],
#         limit=1
#     )

#     if not country_code_logic:
#         return {"status": "error", "message": "No matching Country Code Logic found for this country."}

#     country_code_logic_name = country_code_logic[0]["name"]

#     # Fetch the selected territory type's index from the table
#     current_row = frappe.get_all(
#         "Country Code Logic Table",
#         filters={
#             "parent": country_code_logic_name,
#             "doctype_list": custom_territory_type
#         },
#         fields=["idx"],
#         order_by="idx ASC",
#         limit=1
#     )

#     if not current_row:
#         return {"status": "error", "message": "No matching entry found in Country Code Logic."}

#     current_idx = current_row[0]["idx"]

#     # Get the previous doctype_list entry
#     previous_row = frappe.get_all(
#         "Country Code Logic Table",
#         filters={
#             "parent": country_code_logic_name,
#             "idx": ["<", current_idx]
#         },
#         fields=["doctype_list"],
#         order_by="idx DESC",
#         limit=1
#     )

#     if not previous_row:
#         return {"status": "error", "message": "No previous territory found."}

#     return {
#         "status": "success",
#         "custom_parent_territory_type": previous_row[0]["doctype_list"]
#     }


# @frappe.whitelist()
# def get_next_territory_type(parent_territory_type, custom_country):
#     if not parent_territory_type:
#         return {"status": "error", "message": "Parent Territory Type is missing."}

#     if not custom_country:
#         return {"status": "error", "message": "Custom Country is missing."}

#     if parent_territory_type == "All Territories":
#         return {"status": "success", "next_territory_type": "Country"}

#     if parent_territory_type == "Country":
#         country_code_logic = frappe.get_all(
#             "Country Code Logic",
#             filters={"name": custom_country},
#             fields=["name"],
#             limit=1
#         )

#         if not country_code_logic:
#             return {"status": "error", "message": "No matching Country Code Logic found for this country."}

#         country_code_logic_name = country_code_logic[0]["name"]

#         country_zone_entry = frappe.get_all(
#             "Country Code Logic Table",
#             filters={"parent": country_code_logic_name, "doctype_list": "Country Zone"},
#             fields=["select"],
#             order_by="idx ASC",
#             limit=1
#         )

#         if not country_zone_entry:
#             return {"status": "error", "message": "No 'Country Zone' found in Country Code Logic for this country."}

#         if country_zone_entry[0]["select"] == "Empty":
#             return {
#                 "status": "error",
#                 "message": "The first 'Country Zone' entry is marked as 'Empty' in Country Code Logic Table."
#             }

#         return {"status": "success", "next_territory_type": "Country Zone"}

#     country_code_logic = frappe.get_all(
#         "Country Code Logic",
#         filters={"name": custom_country},
#         fields=["name"],
#         limit=1
#     )

#     if not country_code_logic:
#         return {"status": "error", "message": "No matching Country Code Logic found for this country."}

#     country_code_logic_name = country_code_logic[0]["name"]

#     country_code_logic_row = frappe.get_all(
#         "Country Code Logic Table",
#         filters={"parent": country_code_logic_name, "doctype_list": parent_territory_type},
#         fields=["idx", "parent", "select"],
#         order_by="idx ASC",
#     )

#     if not country_code_logic_row:
#         return {
#             "status": "error",
#             "message": "No matching entry found in Country Code Logic.",
#         }

#     if country_code_logic_row[0]["select"] in ["Empty", "Not Required"]:
#         return {
#             "status": "error",
#             "message": f"Selected type '{parent_territory_type}' is not valid due to '{country_code_logic_row[0]['select']}' in Country Code Logic."
#         }

#     parent_value = country_code_logic_row[0]["parent"]
#     current_idx = country_code_logic_row[0]["idx"]

#     # Find the next valid doctype_list, skipping "Empty" and "Not Required"
#     while True:
#         next_row = frappe.get_all(
#             "Country Code Logic Table",
#             filters={
#                 "parent": parent_value,
#                 "idx": current_idx + 1,
#             },
#             fields=["doctype_list", "select"],
#             order_by="idx ASC",
#             limit=1,
#         )

#         if not next_row:
#             return {"status": "error", "message": "No Territory Found"}

#         next_row = next_row[0]
#         current_idx += 1

#         if next_row["select"] not in ["Empty", "Not Required"]:
#             return {"status": "success", "next_territory_type": next_row["doctype_list"]}
