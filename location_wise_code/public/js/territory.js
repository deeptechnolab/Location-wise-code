
let globalDoctypeList = [];

frappe.ui.form.on("Territory", {
    refresh: function (frm) {
        cur_frm.fields_dict["parent_territory"].get_query = function (doc) {
            let filters = [["Territory", "is_group", "=", 1]];

            if (doc.custom_parent_territory_type === "All Territories") {
                filters.push(["Territory", "territory_name", "=", "All Territories"]);
            } else {
                filters.push(
                    ["Territory", "custom_territory_type", "=", doc.custom_parent_territory_type],
                    ["custom_country", "=", doc.custom_country]
                );
            }

            return { filters };
        };

        if (!frm.doc.custom_country) return;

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

                }
            }
        });





    },
    custom_country: function (frm) {
        if (!frm.doc.custom_country) return;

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
                }
            }
        });

    },

    custom_territory_type(frm) {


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

    },
});
