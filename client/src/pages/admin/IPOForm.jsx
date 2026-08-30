// IPOForm.jsx
// One form handles both creating a new IPO and editing an existing one -
// if the URL has an :id param, it loads that IPO and PUTs on submit;
// otherwise it POSTs a new one. Grouped into sections so a ~25-field
// form stays readable instead of one long list of inputs.

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";

const EMPTY_FORM = {
  companyName: "", logoUrl: "", sector: "", about: "", website: "",
  type: "mainboard", status: "upcoming",
  openDate: "", closeDate: "", allotmentDate: "", listingDate: "",
  priceBandMin: "", priceBandMax: "", lotSize: "",
  totalIssueSizeCr: "", freshIssueCr: "", ofsCr: "",
  registrarName: "", registrarWebsite: "",
  reservationQuota: { qib: 50, nii: 15, retail: 35, employee: 0 },
  kpiSubScores: { financials: 5, valuation: 5, promoterReputation: 5, industryOutlook: 5, anchorInvestors: 5 },
  gmp: { percent: 0, rupees: 0 },
};

export default function IPOForm() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (isEditMode) {
      api.get(`/ipos/${id}`).then((res) => {
        const ipo = res.data.ipo;
        setForm({
          ...ipo,
          openDate: ipo.openDate, closeDate: ipo.closeDate,
          allotmentDate: ipo.allotmentDate, listingDate: ipo.listingDate,
        });
      });
    }
  }, [id, isEditMode]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }
  function updateNested(group, field, value) {
    setForm((prev) => ({ ...prev, [group]: { ...prev[group], [field]: Number(value) } }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (isEditMode) {
        await api.put(`/ipos/${id}`, form);
        setMessage("IPO updated.");
      } else {
        const { data } = await api.post("/ipos", form);
        navigate(`/admin/ipos/${data._id}/manage`);
        return;
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not save IPO.");
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">{isEditMode ? "Edit IPO" : "Add New IPO"}</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <FormSection title="Company Info">
          <Field label="Company Name" value={form.companyName} onChange={(v) => updateField("companyName", v)} required />
          <Field label="Logo URL" value={form.logoUrl} onChange={(v) => updateField("logoUrl", v)} />
          <Field label="Sector" value={form.sector} onChange={(v) => updateField("sector", v)} />
          <Field label="Website" value={form.website} onChange={(v) => updateField("website", v)} />
          <TextArea label="About" value={form.about} onChange={(v) => updateField("about", v)} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Type" value={form.type} onChange={(v) => updateField("type", v)} options={["mainboard", "sme"]} />
            <Select label="Status" value={form.status} onChange={(v) => updateField("status", v)} options={["upcoming", "live", "closed", "listed"]} />
          </div>
        </FormSection>

        <FormSection title="Dates">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Open Date" type="date" value={form.openDate} onChange={(v) => updateField("openDate", v)} required />
            <Field label="Close Date" type="date" value={form.closeDate} onChange={(v) => updateField("closeDate", v)} required />
            <Field label="Allotment Date" type="date" value={form.allotmentDate} onChange={(v) => updateField("allotmentDate", v)} />
            <Field label="Listing Date" type="date" value={form.listingDate} onChange={(v) => updateField("listingDate", v)} />
          </div>
        </FormSection>

        <FormSection title="Issue Details">
          <div className="grid grid-cols-3 gap-3">
            <Field label="Price Band Min (₹)" type="number" value={form.priceBandMin} onChange={(v) => updateField("priceBandMin", v)} required />
            <Field label="Price Band Max (₹)" type="number" value={form.priceBandMax} onChange={(v) => updateField("priceBandMax", v)} required />
            <Field label="Lot Size" type="number" value={form.lotSize} onChange={(v) => updateField("lotSize", v)} required />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Total Issue Size (Cr)" type="number" value={form.totalIssueSizeCr} onChange={(v) => updateField("totalIssueSizeCr", v)} required />
            <Field label="Fresh Issue (Cr)" type="number" value={form.freshIssueCr} onChange={(v) => updateField("freshIssueCr", v)} />
            <Field label="OFS (Cr)" type="number" value={form.ofsCr} onChange={(v) => updateField("ofsCr", v)} />
          </div>
        </FormSection>

        <FormSection title="Registrar">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Registrar Name" value={form.registrarName} onChange={(v) => updateField("registrarName", v)} />
            <Field label="Registrar Website" value={form.registrarWebsite} onChange={(v) => updateField("registrarWebsite", v)} />
          </div>
        </FormSection>

        <FormSection title="Reservation Quota (%)">
          <div className="grid grid-cols-4 gap-3">
            {["qib", "nii", "retail", "employee"].map((k) => (
              <Field key={k} label={k.toUpperCase()} type="number" value={form.reservationQuota[k]} onChange={(v) => updateNested("reservationQuota", k, v)} />
            ))}
          </div>
        </FormSection>

        <FormSection title="KPI Sub-Scores (1-10)">
          <div className="grid grid-cols-2 gap-3">
            {Object.keys(form.kpiSubScores).map((k) => (
              <Field key={k} label={k} type="number" min="1" max="10" value={form.kpiSubScores[k]} onChange={(v) => updateNested("kpiSubScores", k, v)} />
            ))}
          </div>
        </FormSection>

        <FormSection title="Grey Market Premium">
          <div className="grid grid-cols-2 gap-3">
            <Field label="GMP %" type="number" step="0.1" value={form.gmp.percent} onChange={(v) => updateNested("gmp", "percent", v)} />
            <Field label="GMP ₹ per share" type="number" value={form.gmp.rupees} onChange={(v) => updateNested("gmp", "rupees", v)} />
          </div>
        </FormSection>

        <button type="submit" className="bg-primary text-white px-6 py-2 rounded-md hover:opacity-90">
          {isEditMode ? "Save Changes" : "Create IPO"}
        </button>
        {message && <p className="text-sm text-gray-500 mt-2">{message}</p>}
      </form>
    </div>
  );
}

function FormSection({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-3">
      <h3 className="font-semibold text-sm text-gray-700">{title}</h3>
      {children}
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required, ...rest }) {
  return (
    <div>
      <label className="text-xs text-gray-500">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full border rounded-md px-3 py-2 mt-1 text-sm"
        {...rest}
      />
    </div>
  );
}

function TextArea({ label, value, onChange }) {
  return (
    <div>
      <label className="text-xs text-gray-500">{label}</label>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} className="w-full border rounded-md px-3 py-2 mt-1 text-sm" rows={3} />
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div>
      <label className="text-xs text-gray-500">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full border rounded-md px-3 py-2 mt-1 text-sm">
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}
