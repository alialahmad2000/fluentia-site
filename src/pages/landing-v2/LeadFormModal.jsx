// The old lead modal (form → WhatsApp hand-off) is gone: [data-open-form] now opens the registration sheet.
import LegacyOpenForm from "../../register/LegacyOpenForm";

export default function LeadFormModal() {
  return <LegacyOpenForm from="landing_v2" />;
}
