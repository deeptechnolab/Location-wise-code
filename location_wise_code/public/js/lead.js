// Custom JS file for Lead Doctype
frappe.ui.form.on('Lead', {

    refresh: function (frm) {
        let user_email = frappe.session.user_email;


        frappe.call({
            method: "frappe.client.get",
            args: { doctype: "System Settings" }
        }).then(system_settings => {
            let country = system_settings.message?.country || null;

            if (frappe.session.logged_in_user !== "Administrator") {
                frappe.db.get_value("Employee", { user_id: user_email }, ["name", "employee_name"])
                    .then(response => {
                        let employee = response.message;
                        if (!employee) {
                            frappe.throw("No employee found for the logged-in user.");
                        }
                        return frappe.db.get_value("Sales Person", { employee: employee.name }, ["name", "custom_employee_designation"]);
                    })
                    .then(response => {
                        let sales_person = response.message;
                        let has_sales_person = !!sales_person;

                        if (!has_sales_person) {
                            console.warn("No sales person found. Applying default territory filter.");
                        }

                        if (has_sales_person) {
                            frm.set_query("custom_lead_group", function () {
                                return {
                                    query: "padmavati_crm.controllers.queries.lead_query",
                                    filters: {
                                        custom_is_lead_group: 1,
                                        salesPersonDesignation: sales_person.custom_employee_designation
                                    }
                                };
                            });

                            frm.set_value("custom_sales_person", sales_person.name);
                            frm.refresh_field("custom_sales_person");
                        }

                        return frappe.db.get_list("Territory", {
                            filters: has_sales_person ? { territory_manager: sales_person.name } : {},
                            fields: ["name", "custom_territory_type", "custom_unique_code", "territory_manager"]
                        });
                    })
                    .then(territories => {
                        let area_territories = territories.filter(t => t.custom_territory_type === "Area");

                        if (area_territories.length === 1) {
                            let area_territory = area_territories[0];
                            frm.set_value("territory", area_territory.name);
                            frm.set_value("custom_territory_type", area_territory.custom_territory_type);
                            frm.set_query("territory", () => ({
                                filters: { "name": area_territory.name, "custom_country": country }
                            }));
                        } else if (area_territories.length > 1) {
                            frm.set_value("custom_territory_type", "Area");
                            frm.set_query("territory", () => ({
                                filters: {
                                    "territory_manager": area_territories[0].territory_manager,
                                    "custom_territory_type": "Area",
                                    "custom_country": country
                                }
                            }));
                        } else {
                            let territory_names = territories.map(t => t.name);
                            frm.set_value("custom_territory_type", "Area");
                            frm.set_query("territory", () => ({
                                filters: {
                                    "name": ["descendants of", territory_names],
                                    "custom_territory_type": "Area",
                                    "custom_country": country
                                }
                            }));
                        }

                        // Apply Default Filter When No Sales Person
                        if (!territories.length) {
                            frm.set_query("territory", () => ({
                                filters: { "custom_territory_type": "Area", "custom_country": country }
                            }));
                        }

                        frm.refresh_field("territory");
                    })
                    .catch(err => {
                        frappe.msgprint({
                            title: __("Error"),
                            indicator: "red",
                            message: err.message || "An unexpected error occurred."
                        });
                    });
            } else {
                frm.set_value("custom_sales_person", "Sales Team");
                frm.set_value("custom_territory_type", "Area");
                frm.set_query("territory", () => ({
                    filters: { "custom_territory_type": "Area", "custom_country": country }
                }));
                frm.refresh_field("territory");
            }
        });

    },

    territory: function (frm) {
        if (frm.doc.territory) {
            frappe.db.get_value("Territory", frm.doc.territory, "custom_unique_code")
                .then(r => {
                    if (r.message && r.message.custom_unique_code) {
                        frm.set_value("custom_unique_code", r.message.custom_unique_code);
                    } else {
                        frm.set_value("custom_unique_code", "");
                    }
                });
        } else {
            frm.set_value("custom_unique_code", "");
        }
    },
})
