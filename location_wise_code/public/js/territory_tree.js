frappe.treeview_settings["Territory"] = {
    breadcrumb: 'Accounting',
    ignore_fields: ["parent_territory"],
    extend_toolbar: true,

    get_label: function (node) {
        if (node.data.value === "All Territories") {
            return "All Territories";
        }

        frappe.call({
            method: "location_wise_code.public.py.territory.get_territory_details",
            args: { territory_name: node.data.value },
            callback: function (res) {
                if (res.message) {
                    let territoryType = res.message.custom_territory_type || "";
                    let zoneType = res.message.custom_zone_type || "";
                    let employeeName = res.message.custom_employee_full_name || "";
                    let designation = res.message.custom_employee_designation || "";
                    let employeeDetails = employeeName && designation ? `${employeeName} - ${designation}` : employeeName || designation;

                    let labelParts = [node.data.value];
                    if (territoryType) labelParts.push(`(${territoryType})`);
                    if (territoryType === "District Zone" && zoneType) labelParts.push(`(${zoneType})`);
                    if (employeeDetails) labelParts.push(`(${employeeDetails})`);

                    let labelHTML = `<span>${labelParts.join(" ")}</span>`;

                    node.$tree_link.find(".tree-label").html(labelHTML);
                }
            }
        });

        return `<span>${node.data.value}</span>`;
    },



    toolbar: [
        {
            label: "Add Child",
            click: function (node) {
                if (!node.data.expandable && node.data.value !== "All Territories") {
                    frappe.msgprint({
                        title: __("Not Allowed"),
                        message: __("You cannot add a child to this node because 'Is Group' is not checked."),
                        indicator: "red"
                    });
                    return;
                }

                let parentValue = node.data.value;
                let fetchParentDetails = parentValue !== "All Territories";

                let processResponse = (parentData = {}) => {
                    let customTerritoryType = "Country";

                    if (parentData.custom_country) {
                        frappe.call({
                            method: "frappe.client.get",
                            args: {
                                doctype: "Country Code Logic",
                                name: parentData.custom_country
                            },
                            callback: function (response) {
                                if (response.message) {
                                    let doctypeList = response.message.country_code_logic_table.map(row => ({
                                        name: row.doctype_list,
                                        is_parent_group: row.is_parent_group
                                    }));

                                    doctypeList.unshift(
                                        { name: "All Territories", is_parent_group: 1 },
                                        { name: "Country", is_parent_group: 1 }
                                    );

                                    let selectedType = parentData.custom_territory_type;
                                    let index = doctypeList.findIndex(item => item.name === selectedType);
                                    customTerritoryType = index > -1 && index < doctypeList.length - 1 ? doctypeList[index + 1].name : "Country";

                                    showTerritoryPrompt(parentData, customTerritoryType, doctypeList);
                                } else {
                                    showTerritoryPrompt(parentData, customTerritoryType, []);
                                }
                            }
                        });
                    } else {
                        showTerritoryPrompt(parentData, customTerritoryType, []);
                    }
                };

                let showTerritoryPrompt = (parentData, customTerritoryType, doctypeList) => {
                    frappe.prompt([
                        {
                            fieldname: "custom_territory_type",
                            fieldtype: "Link",
                            options: "Territory Type",
                            label: "Territory Type",
                            reqd: 1,
                            default: customTerritoryType,
                            read_only: 1
                        },
                        {
                            fieldname: "territory_name",
                            fieldtype: "Data",
                            label: "Territory Name",
                            reqd: 1
                        },
                        {
                            fieldname: "territory_manager",
                            fieldtype: "Link",
                            options: "Sales Person",
                            label: "Territory Manager",
                            reqd: 0
                        },
                        {
                            fieldname: "custom_zone_type",
                            fieldtype: "Select",
                            options: ["City", "Rural"],
                            label: "Zone Type",
                            depends_on: 'eval:doc.custom_territory_type == "District Zone"',
                        },
                    ], (values) => {
                        let selectedItem = doctypeList.find(item => item.name === values.custom_territory_type);

                        // Always set is_parent_group to 1 if parent is "All Territories"
                        let isGroup = parentValue === "All Territories" ? 1 : (selectedItem ? selectedItem.is_parent_group : 0);

                        frappe.call({
                            method: "location_wise_code.public.py.territory.create_child_territory",
                            args: {
                                custom_parent_territory_type: parentData.custom_territory_type || "All Territories",
                                parent_territory: parentValue,
                                territory_name: values.territory_name,
                                custom_country: parentData.custom_country || values.territory_name,
                                custom_territory_type: values.custom_territory_type,
                                custom_zone_type: values.custom_zone_type,
                                territory_manager: values.territory_manager,
                                is_group: isGroup
                            },
                            callback: () => {
                                frappe.msgprint("Child Territory Created!");
                                frappe.treeview_settings["Territory"].reload();
                            }
                        });
                    }, "Add Child Territory", "Create");
                };

                fetchParentDetails
                    ? frappe.call({
                        method: "location_wise_code.public.py.territory.get_territory_detail",
                        args: { parent: parentValue },
                        callback: (res) => processResponse(res.message)
                    })
                    : processResponse();
            }
        }
    ]
};






