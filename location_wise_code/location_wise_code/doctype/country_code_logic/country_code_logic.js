// Copyright (c) 2024, Sanskar technolab and contributors
// For license information, please see license.txt

frappe.ui.form.on("Country Code Logic", {
    onload(frm) {
        if (frm.doc.__islocal) {
            frm.call("get_data").then(() => {
                frm.refresh_field("country_code_logic_table");
    
                // Call the second function after the first one completes
                return frm.call("get_doctype_data");
            }).then(() => {
                frm.refresh_field("logic_code_boundaries");
            });
        }
    },
    
	refresh(frm) {
        frm.fields_dict.country_code_logic_table.grid.get_field("doctype_list").get_query = function (doc, cdt, cdn) {
            
            let selectedValues = (frm.doc.country_code_logic_table || [])
                .map(row => row.doctype_list)
                .filter(value => value); 
    
            return {
                filters: [
                    ["name", "not in", ["Country", "All Territories", ...selectedValues]]
                ]
            };
        };
    },
    validate: function(frm) {
        let table = frm.doc.country_code_logic_table;
        
        if (table.length > 0) {
            let lastRow = table[table.length - 1]; // Get the last row
    
            if (lastRow.is_parent_group == 1) {
                frappe.throw(__('The last row in "Country Code Logic Table" cannot have "Is Parent Group" set to 1.'));
            }
        }
    }
    
    
});

frappe.ui.form.on('Country Code Logic Table', {
    select: function(frm, cdt, cdn) {
        let row = frappe.get_doc(cdt, cdn); // Get the current row
        let parent_value = frm.doc.country_code || ''; // Assuming this is the field you're updating based on logic
        let previous_preview_value = find_nearest_previous_value(frm, row.idx); // Function to find the nearest non-empty preview value

        // Generic function to handle value updates
        function update_preview(select_value, base_value) {
            switch (select_value) {
                case 'Single':
                    return base_value + "1";
                case 'Double':
                    return base_value + "01";
                case 'Triple':  // New case for "Triple"
                    return base_value + "001";
                // case 'Empty':   
                //     return base_value;
                // case 'Not Required':
                //     return "";
                default:
                    return base_value;
            }
        }

        // Determine base value based on doctype_list
        let base_value = (row.doctype_list === "Country Zone") ? parent_value : previous_preview_value;

        // Update the preview field based on the selection
        let new_preview_value = update_preview(row.select, base_value);
        frappe.model.set_value(cdt, cdn, 'preview', new_preview_value);

        // Handle "Not Required" case to set for all subsequent rows
        if (row.select === 'Not Required') {
            frm.doc.country_code_logic_table.forEach(function(d) {
                if (d.idx > row.idx) {
                    frappe.model.set_value(d.doctype, d.name, 'select', 'Not Required');
                }
            });
        }
    }
});


frappe.ui.form.on('Logic Code Boundaries', {
    territory_type: function(frm, cdt, cdn) {
        let row = frappe.get_doc(cdt, cdn); // Get the current row in Logic Code Boundaries
        console.log(row);
        // Find the matching row in "Country Code Logic Table"
        let matching_row = frm.doc.country_code_logic_table.find(d => d.doctype_list === row.territory_type);
        console.log(matching_row);

        if (matching_row) {
            // Set the preview value from the matching row
            frappe.model.set_value(cdt, cdn, 'preview', matching_row.preview);
        } else {
            // If no match found, clear the preview field
            frappe.model.set_value(cdt, cdn, 'preview', '');
        }
    }
});

// Function to find the nearest non-empty previous row's preview value
function find_nearest_previous_value(frm, current_idx) {
    let previous_value = '';
    frm.doc.country_code_logic_table.forEach(function(d) {
        if (d.idx < current_idx && d.preview) {
            previous_value = d.preview;
        }
    });
    return previous_value;
}



