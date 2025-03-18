
frappe.ui.form.on('Customer', {

    refresh: function (frm) {
      
        // frappe.call({
        //     method: "frappe.client.get",
        //     args: { doctype: "System Settings" },
        //     callback: function (system_settings) {
        //         if (system_settings.message && system_settings.message.country) {
        //             let country = system_settings.message.country;
        
        //             frm.set_query('territory', function () {
        //                 return {
        //                     filters: {
        //                         'custom_territory_type': frm.doc.custom_territory_type || "",
        //                         'custom_country': country
        //                     }
        //                 };
        //             });
        
        //             frappe.call({
        //                 method: "frappe.client.get_list",
        //                 args: {
        //                     doctype: "Country Code Logic",
        //                     filters: { country: country },
        //                     fields: ["name"]
        //                 },
        //                 callback: function (country_code_logic) {
        //                     if (country_code_logic.message.length > 0) {
        //                         let country_code_logic_name = country_code_logic.message[0].name;
        
        //                         frappe.call({
        //                             method: "frappe.client.get",
        //                             args: {
        //                                 doctype: "Country Code Logic",
        //                                 name: country_code_logic_name
        //                             },
        //                             callback: function (country_code_logic_data) {
        //                                 if (country_code_logic_data.message) {
        //                                     let country_code_logic_table = country_code_logic_data.message.country_code_logic_table || [];
        //                                     let logic_code_boundaries = country_code_logic_data.message.logic_code_boundaries || [];
        
        //                                     let employeeRow = logic_code_boundaries.find(row => row.doctype_list === "Customer");
        
        //                                     if (employeeRow && employeeRow.territory_type) {
        //                                         let employeeTerritoryType = employeeRow.territory_type;
        
        //                                         let territoryIndex = country_code_logic_table.findIndex(row => row.doctype_list === employeeTerritoryType);
        
        //                                         if (territoryIndex !== -1) {
        //                                             let filtered_doctype_list = country_code_logic_table.slice(0, territoryIndex + 1).map(row => row.doctype_list);
        
        //                                             frm.set_query('custom_territory_type', function () {
        //                                                 return {
        //                                                     filters: {
        //                                                         'name': ["in", filtered_doctype_list]
        //                                                     }
        //                                                 };
        //                                             });
        //                                         }
        //                                     }
        //                                 }
        //                             }
        //                         });
        //                     }
        //                 }
        //             });
        //         }
        //     }
        // });
    },

    territory: function (frm) {
        if (frm.doc.territory) {
            frappe.db.get_value("Territory", frm.doc.territory, "custom_unique_code")
                .then(r => {
                    if (r.message && r.message.custom_unique_code) {
                        frm.set_value("custom_unique_id", r.message.custom_unique_code);
                    } else {
                        frm.set_value("custom_unique_id", "");
                    }
                });
        } else {
            frm.set_value("custom_unique_id", "");
        }
    },


}
)

