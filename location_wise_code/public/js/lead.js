// Custom JS file for Lead Doctype
frappe.ui.form.on('Lead', {

    // refresh: function (frm) {
    //     let user_email = frappe.session.user_email;
    //     let country = frappe.boot.sysdefaults.country;

    //     if (!frm.doc.custom_sales_person && frappe.session.logged_in_user !== 'Administrator') {
    //         frappe.db.get_value("Employee", { user_id: user_email }, ["name", "employee_name"])
    //             .then(response => {
    //                 let employee = response.message;
    //                 if (!employee) {
    //                     frappe.throw("No employee found for the logged-in user.");
    //                 }
    //                 return frappe.db.get_value("Sales Person", { employee: employee.name }, ["name", "custom_employee_designation"]);
    //             })
    //             .then(response => {
    //                 let sales_person = response.message;
    //                 let has_sales_person = !!sales_person;

    //                 if (!has_sales_person) {
    //                     console.warn("No sales person found. Applying default territory filter.");
    //                 }

    //                 if (has_sales_person) {
    //                     frm.set_query("custom_lead_group", function () {
    //                         return {
    //                             query: "padmavati_crm.controllers.queries.lead_query",
    //                             filters: {
    //                                 custom_is_lead_group: 1,
    //                                 salesPersonDesignation: sales_person.custom_employee_designation
    //                             }
    //                         };
    //                     });

    //                     frm.set_value("custom_sales_person", sales_person.name);
    //                     frm.refresh_field("custom_sales_person");

    //                     // ✅ Check for today's working route allocation
    //                     let today = frappe.datetime.get_today();
    //                     frappe.db.get_list("Route Allocation", {
    //                         filters: {
    //                             sales_person: sales_person.name,
    //                             status: "Working",
    //                             date: today
    //                         },
    //                         fields: ["name", "area"]
    //                     }).then(route_allocations => {
    //                         if (route_allocations.length) {
    //                             // ✅ Found today's working route
    //                             let working_area = route_allocations[0].area;
    //                             frm.set_value("territory", working_area);
    //                             frm.set_value("custom_territory_type", "Area");

    //                             frm.set_query("territory", () => ({
    //                                 filters: {
    //                                     name: working_area
    //                                 }
    //                             }));
    //                             frm.refresh_field("territory");
    //                         } else {
    //                             // ❌ No working route found – default behavior
    //                             frm.set_value("custom_territory_type", "Area");
    //                             frm.set_query("territory", () => ({
    //                                 filters: {
    //                                     custom_territory_type: "Area",
    //                                     custom_country: country
    //                                 }
    //                             }));
    //                             frm.refresh_field("territory");
    //                         }
    //                     });
    //                 }

    //                 // Proceed to fetch territory list as before
    //                 return frappe.db.get_list("Territory", {
    //                     filters: has_sales_person ? { territory_manager: sales_person.name } : {},
    //                     fields: ["name", "custom_territory_type", "custom_unique_code", "territory_manager"]
    //                 });
    //             })
    //             .then(territories => {
    //                 // Additional fallback logic, in case route logic didn't set territory
    //                 if (!frm.doc.territory && territories.length) {
    //                     let area_territories = territories.filter(t => t.custom_territory_type === "Area");

    //                     if (area_territories.length === 1) {
    //                         let area_territory = area_territories[0];
    //                         frm.set_value("territory", area_territory.name);
    //                         frm.set_value("custom_territory_type", area_territory.custom_territory_type);
    //                         frm.set_query("territory", () => ({
    //                             filters: { name: area_territory.name, custom_country: country }
    //                         }));
    //                     } else if (area_territories.length > 1) {
    //                         frm.set_value("custom_territory_type", "Area");
    //                         frm.set_query("territory", () => ({
    //                             filters: {
    //                                 territory_manager: area_territories[0].territory_manager,
    //                                 custom_territory_type: "Area",
    //                                 custom_country: country
    //                             }
    //                         }));
    //                     } else {
    //                         let territory_names = territories.map(t => t.name);
    //                         frm.set_value("custom_territory_type", "Area");
    //                         frm.set_query("territory", () => ({
    //                             filters: {
    //                                 name: ["descendants of", territory_names],
    //                                 custom_territory_type: "Area",
    //                                 custom_country: country
    //                             }
    //                         }));
    //                     }

    //                     frm.refresh_field("territory");
    //                 }

    //                 // If no territories at all
    //                 if (!territories.length) {
    //                     frm.set_query("territory", () => ({
    //                         filters: { custom_territory_type: "Area", custom_country: country }
    //                     }));
    //                     frm.refresh_field("territory");
    //                 }
    //             })
    //             .catch(err => {
    //                 frappe.msgprint({
    //                     title: __("Error"),
    //                     indicator: "red",
    //                     message: err.message || "An unexpected error occurred."
    //                 });
    //             });

    //     } else {
    //         // Default case when sales person is already selected or admin
    //         frm.set_value("custom_territory_type", "Area");
    //         frm.set_query("territory", () => ({
    //             filters: { custom_territory_type: "Area", custom_country: country }
    //         }));
    //         frm.refresh_field("territory");
    //     }
    // },
    refresh: function (frm) {
        if (!frm.doc.custom_sales_person && frappe.session.logged_in_user !== 'Administrator') {
            frappe.call({
                method: "location_wise_code.public.py.territory.get_sales_person_and_route_info",
                callback: function (r) {
                    let data = r.message;

                    if (data.sales_person) {
                        frm.set_value("custom_sales_person", data.sales_person);
                        frm.refresh_field("custom_sales_person");

                        frm.set_query("custom_lead_group", function () {
                            return {
                                query: "padmavati_crm.controllers.queries.lead_query",
                                filters: {
                                    custom_is_lead_group: 1,
                                    salesPersonDesignation: data.designation
                                }
                            };
                        });
                    }

                    frm.set_value("custom_territory_type", "Area");

                    if (data.territory) {
                        frm.set_value("territory", data.territory);
                        frm.set_query("territory", () => ({
                            filters: { name: data.territory }
                        }));
                    }
                    else if (data.assigned_territories && data.assigned_territories.length) {
                        // ✅ Case 2: Assigned territories
                        if (data.assigned_territories.length === 1) {
                            frm.set_value("territory", data.assigned_territories[0]);
                        }

                        frm.set_query("territory", () => ({
                            filters: {
                                name: ["in", data.assigned_territories],
                                custom_territory_type: "Area",
                                custom_country: data.country
                            }
                        }));
                    } 
                    // else {
                    //     frm.set_query("territory", () => ({
                    //         filters: {
                    //             custom_territory_type: "Area",
                    //             custom_country: data.country
                    //         }
                    //     }));
                    // }

                    frm.refresh_field("territory");
                }
            });
        }
        //  else {
        //     frm.set_value("custom_territory_type", "Area");
        //     frm.set_query("territory", () => ({
        //         filters: {
        //             custom_territory_type: "Area",
        //             custom_country: frappe.boot.sysdefaults.country
        //         }
        //     }));
        //     frm.refresh_field("territory");
        // }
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
