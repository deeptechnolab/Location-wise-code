// Copyright (c) 2024, Sanskar technolab and contributors
// For license information, please see license.txt

frappe.ui.form.on("District Zone", {
    refresh: function (frm) {
        frm.fields_dict['area_list'].grid.wrapper.find('.grid-add-row').hide();

        if (!frm.is_new()) {
            frm.set_df_property('zone_type', 'read_only', 1);
            frm.set_df_property('zone_name', 'read_only', 1);
            frm.set_df_property('district', 'read_only', 1);
            frm.set_df_property('country', 'read_only', 1);
        }
    },
    onload: function(frm) {
        frm.set_query('district', function () {
            return {
                filters: {
                    'country': frm.doc.country    
                }
            };
        });
    }
     
});
