// // Copyright (c) 2024, Sanskar Technolab and contributors
// // For license information, please see license.txt

// frappe.ui.form.on("Route Allocation", {
//     refresh: function (frm) {
//         // Hide the 'Add Row' button for lead_list
//         frm.fields_dict['lead_list'].grid.wrapper.find('.grid-add-row').hide();

//         // Update total_shop field based on lead_list count
//         update_total_shop_count(frm);
//     },

//     lead_list_add: function (frm) {
//         // Update total_shop when a row is added to lead_list
//         update_total_shop_count(frm);
//     },

//     lead_list_remove: function (frm) {
//         // Update total_shop when a row is removed from lead_list
//         update_total_shop_count(frm);
//     }
// });

// function update_total_shop_count(frm) {
//     // Set total_shop to the number of records in lead_list
//     frm.set_value('total_shop', frm.doc.lead_list.length);
//     // frm.save()
// }
