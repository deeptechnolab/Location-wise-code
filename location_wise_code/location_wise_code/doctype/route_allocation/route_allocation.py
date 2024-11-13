import frappe
from frappe.model.document import Document
from frappe.utils import add_days

class RouteAllocation(Document):
    def after_insert(self):
        if self.type == "Repeat" :
            self.create_events_for_leads(self.date , self.name)

    def create_events_for_leads(self, event_date , route_name):
        """Create 'Visit' events for each lead in the lead_list with the specified event_date."""
        for lead_entry in self.lead_list:
            lead_id = lead_entry.lead
            shop_name = lead_entry.shop  # Assuming 'shop' is a field in the lead_list child table

            # Create Event document
            event_doc = frappe.get_doc({
                'doctype': 'Event',
                'event_category': 'Visit',
                'event_type': 'Public',
                'subject': shop_name or f"Visit for Lead {lead_id}",
                'starts_on': event_date,
                "custom_route": route_name,
                'event_participants': [
                    {
                        'reference_doctype': 'Lead',
                        'reference_docname': lead_id
                    }
                ]
            })
            event_doc.insert(ignore_permissions=True)
            print(f"Initial Event created for Lead {lead_id} on {event_date}")

def update_repeat_route_allocation():
    """Update 'date' and 'status' fields for Route Allocation records, and create Events for Leads."""
    print("Starting update for repeat route allocations...")

    # Fetch Route Allocation records with specific conditions
    route_allocations = frappe.get_list(
        'Route Allocation',
        filters={
            'status': 'working',
            'type': 'Repeat',
            'disabled': 0  # Only process records where 'disabled' is unchecked
        },
        fields=['name', 'date', 'repetation_days', 'sales_person']
    )

    for route in route_allocations:
        if not route.repetation_days or not route.sales_person:
            continue

        # Calculate new date
        new_date = add_days(route.date, route.repetation_days)
        
        # Check for holidays
        sales_person_doc = frappe.get_doc('Sales Person', route.sales_person)
        if sales_person_doc and sales_person_doc.employee:
            employee_doc = frappe.get_doc('Employee', sales_person_doc.employee)
            if employee_doc.holiday_list:
                holiday_list_doc = frappe.get_doc('Holiday List', employee_doc.holiday_list)
                holidays = {holiday.holiday_date for holiday in holiday_list_doc.holidays}
                while new_date in holidays:
                    new_date = add_days(new_date, 1)

        # Update the Route Allocation record's date and status
        frappe.db.set_value('Route Allocation', route.name, {
            'date': new_date,
            'status': 'Not Working'
        })

        # Get the full Route Allocation document to access its child table
        route_doc = frappe.get_doc("Route Allocation", route.name)

        for lead_entry in route_doc.lead_list:
            lead_id = lead_entry.lead
            shop_name = lead_entry.shop  # Assuming 'shop' is a field in the lead_list child table

            # Create Event document
            event_doc = frappe.get_doc({
                'doctype': 'Event',
                'event_category': 'Visit',
                'event_type': 'Public',
                'subject': shop_name or f"Visit for Lead {lead_id}",
                "custom_sales_person":route.sales_person,
                "custom_route": route.name,
                "starts_on":new_date,
                'event_participants': [
                    {
                        'reference_doctype': 'Lead',
                        'reference_docname': lead_id
                    }
                ]
            })
            event_doc.insert(ignore_permissions=True)
            print(f"Created Event for Lead {lead_id} with date {new_date}")
        
        # Create Event entries for each Lead in the lead_list child table
        # route_doc.create_events_for_leads(new_date)

    frappe.db.commit()
    print("Route allocations and Events updated successfully.")
