
let globalDoctypeList = [];

frappe.ui.form.on("Territory", {

    // custom_territory_type: function (frm) {
    //     frappe.call({
    //         method: "location_wise_code.public.py.territory.update_unique_code",  // Update with correct path
    //         args: { doc: frm.doc },
    //         callback: function (r) {
    //             if (r.message && r.message.status === "success") {
    //                 frm.set_value("custom_unique_code", r.message.custom_unique_code);
    //             } else {
    //                 frappe.msgprint(r.message.message, "Alert");
    //             }
    //         }
    //     });
    // },
    refresh: function (frm) {
        cur_frm.fields_dict["parent_territory"].get_query = function (doc) {
            let filters = [["Territory", "is_group", "=", 1]];

            if (doc.custom_parent_territory_type === "All Territories") {
                filters.push(["Territory", "territory_name", "=", "All Territories"]);
            } else {
                filters.push(
                    // ["Territory", "name", "!=", doc.territory_name],
                    ["Territory", "custom_territory_type", "=", doc.custom_parent_territory_type]
                );
            }

            return { filters };
        };

        if (!frm.doc.custom_country) return;

        // frappe.call({
        //     method: "frappe.client.get",
        //     args: {
        //         doctype: "Country Code Logic",
        //         name: frm.doc.custom_country
        //     },
        //     callback: function (response) {
        //         if (response.message) {
        //             let doctypeList = response.message.country_code_logic_table.map(row => row.doctype_list);

        //             doctypeList.unshift("All Territories","Country" );

        //             globalDoctypeList = doctypeList;

        //             // Apply the fetched doctype_list as filters
        //             frm.set_query("custom_parent_territory_type", function () {
        //                 return {
        //                     filters: [
        //                         ["name", "in", doctypeList],
        //                         ["is_parent_group", "=", 1]
        //                     ]
        //                 };
        //             });

        //             frm.set_query("custom_territory_type", function () {
        //                 return {
        //                     filters: [
        //                         ["name", "in", doctypeList],

        //                     ]
        //                 };
        //             });

        //             console.log("Filters applied:", doctypeList);
        //         }
        //     }
        // });

        frappe.call({
            method: "frappe.client.get",
            args: {
                doctype: "Country Code Logic",
                name: frm.doc.custom_country
            },
            callback: function (response) {
                if (response.message) {
                    let doctypeListWithParentGroup = response.message.country_code_logic_table.map(row => ({
                        name: row.doctype_list,
                        is_parent_group: row.is_parent_group
                    }));

                    doctypeListWithParentGroup.unshift(
                        { name: "All Territories", is_parent_group: 1 },
                        { name: "Country", is_parent_group: 1 }
                    );

                    globalDoctypeList = doctypeListWithParentGroup;

                    frm.set_query("custom_parent_territory_type", function () {
                        return {
                            filters: [
                                ["name", "in", doctypeListWithParentGroup.map(item => item.name)],
                                ["is_parent_group", "=", doctypeListWithParentGroup.map(item => item.is_parent_group)]
                            ]
                        };
                    });

                    frm.set_query("custom_territory_type", function () {
                        return {
                            filters: [
                                ["name", "in", doctypeListWithParentGroup.map(item => item.name)]
                            ]
                        };
                    });

                    console.log("Filters applied:", doctypeListWithParentGroup);
                }
            }
        });





    },
    custom_country: function (frm) {
        if (!frm.doc.custom_country) return;

        // frappe.call({
        //     method: "frappe.client.get",
        //     args: {
        //         doctype: "Country Code Logic",
        //         name: frm.doc.custom_country
        //     },
        //     callback: function (response) {
        //         if (response.message) {
        //             let doctypeList = response.message.country_code_logic_table.map(row => row.doctype_list);

        //             doctypeList.unshift("All Territories","Country" );

        //             globalDoctypeList = doctypeList;

        //             // Apply the fetched doctype_list as filters
        //             // frm.set_query("custom_parent_territory_type", function () {
        //             //     return {
        //             //         filters: [
        //             //             ["name", "in", doctypeList],
        //             //             ["is_parent_group", "=", 1]
        //             //         ]
        //             //     };
        //             // });

        //             frm.set_query("custom_territory_type", function () {
        //                 return {
        //                     filters: [
        //                         ["name", "in", doctypeList],

        //                     ]
        //                 };
        //             });

        //             console.log("Filters applied:", doctypeList);
        //         }
        //     }
        // });

        frappe.call({
            method: "frappe.client.get",
            args: {
                doctype: "Country Code Logic",
                name: frm.doc.custom_country
            },
            callback: function (response) {
                if (response.message) {
                    let doctypeListWithParentGroup = response.message.country_code_logic_table.map(row => ({
                        name: row.doctype_list,
                        is_parent_group: row.is_parent_group
                    }));

                    doctypeListWithParentGroup.unshift(
                        { name: "All Territories", is_parent_group: 1 },
                        { name: "Country", is_parent_group: 1 }
                    );

                    globalDoctypeList = doctypeListWithParentGroup;

                    frm.set_query("custom_parent_territory_type", function () {
                        return {
                            filters: [
                                ["name", "in", doctypeListWithParentGroup.map(item => item.name)],
                                ["is_parent_group", "=", doctypeListWithParentGroup.map(item => item.is_parent_group)]
                            ]
                        };
                    });

                    frm.set_query("custom_territory_type", function () {
                        return {
                            filters: [
                                ["name", "in", doctypeListWithParentGroup.map(item => item.name)]
                            ]
                        };
                    });

                    console.log("Filters applied:", doctypeListWithParentGroup);
                }
            }
        });

    },


    // validate: function (frm) {
    //     frappe.call({
    //         method: "location_wise_code.public.py.territory.update_unique_code",
    //         args: { doc: frm.doc },
    //         callback: function (r) {
    //             if (r.message && r.message.status === "success") {
    //                 // console.log(r.message);
    //                 frm.set_value("custom_unique_code", r.message.custom_unique_code);
    //             } else {
    //                 frappe.msgprint(r.message.message, "Alert");
    //             }
    //         }
    //     });
    // },
    custom_territory_type(frm) {

        // frappe.call({
        //     method: "location_wise_code.public.py.territory.check_territory_type",
        //     args: {
        //         custom_territory_type: frm.doc.custom_territory_type,
        //     },
        //     callback: function (r) {
        //         if (r.message && r.message.status === "success") {
        //             frm.set_value("is_group", r.message.message.is_parent_group);
        //         } else {
        //             frappe.msgprint(r.message.message, "Alert");
        //         }
        //     }
        // });

        if (!frm.doc.custom_territory_type) return;

        let selectedType = frm.doc.custom_territory_type;

        let index = globalDoctypeList.findIndex(item => item.name === selectedType);
        let selectedItem = globalDoctypeList[index];


        if (index > 0) {
            let previousType = globalDoctypeList[index - 1].name;
            frm.set_value("custom_parent_territory_type", previousType);
            frm.set_value("is_group", selectedItem.is_parent_group);
        } else {
            frappe.msgprint("No previous territory type found.", "Alert");
        }


        // if (!frm.doc.custom_territory_type) return;

        // let selectedType = frm.doc.custom_territory_type;
        // let index = globalDoctypeList.indexOf(selectedType);

        // if (index > 0) {
        //     let previousType = globalDoctypeList[index - 1];
        //     frm.set_value("custom_parent_territory_type", previousType);
        // } else {
        //     frappe.msgprint("No previous territory type found.", "Alert");
        // }


        // frappe.call({
        //     method: "location_wise_code.public.py.territory.get_previous_territory_type",
        //     args: {
        //         custom_territory_type: frm.doc.custom_territory_type,
        //         custom_country: frm.doc.custom_country,
        //     },
        //     callback: function (r) {
        //         if (r.message && r.message.status === "success") {
        //             frm.set_value("custom_parent_territory_type", r.message.custom_parent_territory_type);
        //         } else {
        //             frappe.msgprint(r.message.message, "Alert");
        //         }
        //     }
        // });


    },
    custom_parent_territory_type(frm) {
        // frappe.call({
        //     method: "location_wise_code.public.py.territory.get_next_territory_type",
        //     args: {
        //         parent_territory_type: frm.doc.custom_parent_territory_type,
        //         custom_country: frm.doc.custom_country,
        //     },
        //     callback: function (r) {
        //         if (r.message && r.message.status === "success") {
        //             frm.set_value("custom_territory_type", r.message.next_territory_type);
        //         } else {
        //             frappe.msgprint(r.message.message, "Alert");
        //         }
        //     }
        // });

        // if (!frm.doc.custom_parent_territory_type) return;

        // let selectedType = frm.doc.custom_parent_territory_type;
        // let index = globalDoctypeList.indexOf(selectedType);

        // if (index > 0) {
        //     let previousType = globalDoctypeList[index + 1];
        //     frm.set_value("custom_territory_type", previousType);
        //     // console.log(`Setting custom_parent_territory_type to ${previousType}`);
        // } else {
        //     frappe.msgprint("No previous territory type found.", "Alert");
        // }


    },
});
