frappe.ui.form.on("Employee", {
    refresh: function (frm) {
        frappe.call({
            method: "location_wise_code.public.py.territory.get_employee_territory_context",
            callback: function (r) {
                if (!r.message) return;

                const data = r.message;
                const country = data.country || frappe.boot.sysdefaults.country;
                const territory_type_filter = data.territory_type_filter;
                const territory_filters = data.custom_territory_filter;

                // Fallback: if no logic, allow all territory types
                if (territory_type_filter.length > 0) {
                    frm.set_query("custom_territory_type", () => ({
                        filters: {
                            name: ["in", territory_type_filter]
                        }
                    }));
                } else {
                    frm.set_query("custom_territory_type", () => ({}));
                }

                // Set initial territory query
                frm.set_query("custom_territory", () => ({
                    filters: territory_filters
                }));
            }
        });
    },

    custom_territory_type: function (frm) {
        // Clear current selection to refresh filter
        frm.set_value("custom_territory", "");

        frm.set_query("custom_territory", () => ({
            filters: {
                custom_country: frappe.boot.sysdefaults.country,
                custom_territory_type: frm.doc.custom_territory_type
            }
        }));
    },

    custom_territory: function (frm) {
        if (frm.doc.custom_territory) {
            frappe.call({
                method: "location_wise_code.public.py.territory.get_territory_unique_code",
                args: {
                    territory_name: frm.doc.custom_territory
                },
                callback: function (r) {
                    frm.set_value("custom_unique_id", r.message.custom_unique_code || "");
                }
            });
        } else {
            frm.set_value("custom_unique_id", "");
        }
    }
});
