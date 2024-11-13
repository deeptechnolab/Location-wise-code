frappe.ui.form.on("Lead", {
    after_save: function (frm) {
        // Call the method to update Route Allocation records
        if (frm.doc.custom_latitude && frm.doc.custom_longitude) {
            update_route_allocation_records(frm);
        }
    },
   
});

function update_route_allocation_records(frm) {
    frappe.call({
        method: "frappe.client.get_list",
        args: {
            doctype: "Route Allocation",
            filters: {
                "status": "Working"
            },
            fields: ["name","area","sales_person"]
        },
        callback: function (response) {
            if (response.message) {
                response.message.forEach(route => {
                    // console.log("data",route  ,  route.sales_person);
                    if (route.area === frm.doc.custom_area && route.sales_person === frm.doc.custom_sales_person) {
                    frappe.call({
                        method: "frappe.client.get",
                        args: {
                            doctype: "Route Allocation",
                            name: route.name
                        },
                        callback: function (route_doc) {
                            if (route_doc.message) {
                                let routeAllocation = route_doc.message;
                                let existingLead = routeAllocation.lead_list.find(item => item.lead === frm.doc.name);
                                let changesMade = false;

                                if (existingLead) {
                                    // Check each field to see if an update is necessary
                                    if (existingLead.latitude != frm.doc.custom_latitude) {
                                        existingLead.latitude = frm.doc.custom_latitude;
                                        changesMade = true;
                                    }
                                    if (existingLead.longitude != frm.doc.custom_longitude) {
                                        existingLead.longitude = frm.doc.custom_longitude;
                                        changesMade = true;
                                    }
                                    if (existingLead.shop != frm.doc.company_name) {
                                        existingLead.shop = frm.doc.company_name;
                                        changesMade = true;
                                    }

                                    // // Check if the address has changed
                                    // get_formatted_address(frm.doc.name, function (formatted_address) {
                                    //     if (existingLead.address != formatted_address) {
                                    //         existingLead.address = formatted_address; 
                                    //         changesMade = true;
                                    //     }

                                    //     // Only save if there were actual changes
                                    //     if (changesMade) {
                                    //         frappe.call({
                                    //             method: "frappe.client.save",
                                    //             args: {
                                    //                 doc: routeAllocation
                                    //             },
                                    //             callback: function () {
                                    //                 frappe.msgprint(__("Route Allocation updated for Lead: " + frm.doc.name));
                                    //             }
                                    //         });
                                    //     }
                                    // });
                                } else {
                                    // Lead does not exist, so add a new entry to lead_list
                                    // get_formatted_address(frm.doc.name, function (formatted_address) {
                                        routeAllocation.lead_list.push({
                                            lead: frm.doc.name,
                                            latitude: frm.doc.custom_latitude,
                                            longitude: frm.doc.custom_longitude,
                                            shop: frm.doc.company_name,
                                            // address: formatted_address
                                        });
                                        
                                        
                                        

                                        // Save the new lead entry
                                        frappe.call({
                                            method: "frappe.client.save",
                                            args: {
                                                doc: routeAllocation
                                            },
                                            callback: function () {
                                                frappe.msgprint(__("Route Allocation updated for Lead: " + frm.doc.name));
                                            }
                                        });
                                    // });
                                }
                            }
                        }
                    });
                }
                });
            }
        }
    });
}

// Function to get and format the address for a specific lead
// function get_formatted_address(lead_name, callback) {
//     frappe.call({
//         method: "frappe.client.get_list",
//         args: {
//             doctype: "Address",
//             filters: {
//                 "address_title": lead_name
//             },
//             fields: ["address_line1", "address_line2", "city", "state", "country", "pincode"]
//         },
//         callback: function (response) {
//             if (response.message && response.message.length > 0) {
//                 let address_data = response.message[0];
                
//                 let formatted_address = [
//                     address_data.address_line1,
//                     address_data.address_line2,
//                     address_data.city,
//                     address_data.state,
//                     address_data.country,
//                     address_data.pincode
//                 ].filter(Boolean).join(", ");

//                 callback(formatted_address);
//             } else {
//                 callback("");
//             }
//         }
//     });
// }
