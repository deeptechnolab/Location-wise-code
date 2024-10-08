// Copyright (c) 2024, Sanskar technolab and contributors
// For license information, please see license.txt

frappe.ui.form.on("Districts", {
	refresh: function (frm) {
        frm.fields_dict['district_zone_list'].grid.wrapper.find('.grid-add-row').hide();
        if (!frm.is_new()) {
            frm.set_df_property('district_name', 'read_only', 1);
            frm.set_df_property('state_zone', 'read_only', 1);
            frm.set_df_property('country', 'read_only', 1);
        }
    },
    onload: function(frm) {
        frm.set_query('state_zone', function () {
            return {
                filters: {
                    'country': frm.doc.country    
                }
            };
        });
    }


});
