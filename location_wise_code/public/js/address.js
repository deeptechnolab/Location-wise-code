frappe.ui.form.on("Address", {
    after_save: function (frm) {
        // Call function to update Route Allocation records after Address is saved
        update_route_allocation_records(frm);
        console.log("Route Allocation");
    }
});

function update_route_allocation_records(frm) {
    frappe.call({
        method: "frappe.client.get_list",
        args: {
            doctype: "Route Allocation",
            filters: {
                "status": "Working"
            },
            fields: ["name"]
        },
        callback: function (response) {
            if (response.message) {
                response.message.forEach(route => {
                    frappe.call({
                        method: "frappe.client.get",
                        args: {
                            doctype: "Route Allocation",
                            name: route.name
                        },
                        callback: function (route_doc) {
                            if (route_doc.message) {
                                let routeAllocation = route_doc.message;

                                // Look for a lead in lead_list with the current Address title
                                let existingLead = routeAllocation.lead_list.find(item => item.lead === frm.doc.address_title);
                                console.log("existingLead", existingLead);
                                let changesMade = false;

                                if (existingLead) {
                                    // Format the current Address data directly from frm.doc
                                    let formatted_address = [
                                        frm.doc.address_line1,
                                        frm.doc.address_line2,
                                        frm.doc.city,
                                        frm.doc.state,
                                        frm.doc.country,
                                        frm.doc.pincode
                                    ].filter(Boolean).join(", ");

                                    // Check if the address needs updating
                                    if (existingLead.address !== formatted_address) {
                                        existingLead.address = formatted_address;
                                        changesMade = true;
                                    }

                                    // Save the Route Allocation document only if changes were made
                                    if (changesMade) {
                                        console.log("changesMade", changesMade);
                                        frappe.call({
                                            method: "frappe.client.save",
                                            args: {
                                                doc: routeAllocation
                                            },
                                            callback: function () {
                                                frappe.msgprint(__("Route Allocation updated with new address for Lead: " + frm.doc.address_title));
                                            }
                                        });
                                    }
                                }
                            }
                        }
                    });
                });
            }
        }
    });
}
