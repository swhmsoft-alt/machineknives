/**
 * Stage 11 — supply-chain verification layer.
 *
 * Purpose: state, per supplier and per product, what is still unverified before
 * anything can be quoted or published. This script verifies NOTHING by itself:
 * it records the evidence we actually have (public website data) plus the
 * checklist a human must complete.
 *
 * Hard rules:
 *   - no field is inferred; missing means null / false
 *   - a supplier website is not proof of stock, export ability or certification
 *   - `rfq_ready` stays false until a human marks the supplier checklist done
 *
 * Output: src/data/supplier-aggregation/reports/supply-chain-verification.json
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(HERE, '../../src/data/supplier-aggregation');
const OUT = resolve(DATA_DIR, 'reports/supply-chain-verification.json');

const SPEC_FIELDS = [
  'source_material',
  'source_dimensions',
  'source_thickness',
  'source_inner_diameter',
  'source_outer_diameter',
  'source_hardness',
  'source_application',
  'source_moq',
];

const TECH_FIELDS = SPEC_FIELDS.filter((f) => f !== 'source_moq');

const SUPPLIER_CHECKLIST = [
  { item: 'legal_entity_confirmed', why: 'Kaipu site uses two different company names; the legal entity must be confirmed before any contract or payment.' },
  { item: 'export_capability_confirmed', why: 'Website presence does not prove the supplier accepts export orders.' },
  { item: 'quotation_response_confirmed', why: 'No quotation has been requested or received yet.' },
  { item: 'moq_and_lead_time_policy', why: 'MOQ / lead time are not published; they must be quoted per product.' },
  { item: 'payment_and_shipping_terms', why: 'Incoterms, payment terms and packing are unknown.' },
  { item: 'sample_policy', why: 'Sample availability and cost are unknown.' },
  { item: 'certifications_verified', why: 'Self-declared ISO / AAA / patent claims on the supplier site are not verified evidence.' },
  { item: 'quality_inspection_report', why: 'No inspection / CMM / hardness report has been obtained.' },
  { item: 'contact_person_verified', why: 'Contact details are website-only (personal mobile / generic mailbox for Kaipu).' },
  { item: 'factory_audit_or_video', why: 'No factory audit, video call or third-party inspection has been performed.' },
];

function readJson(rel, fallback) {
  const path = resolve(DATA_DIR, rel);
  if (!existsSync(path)) return fallback;
  return JSON.parse(readFileSync(path, 'utf8'));
}

const rawKaipu = readJson('raw/kaipu-products.json', {});
const rawHenglida = readJson('raw/henglida-products.json', {});
const suppliersFile = readJson('normalized/suppliers.json', { suppliers: [] });
const supplierProducts = readJson('normalized/supplier-products.json', { supplier_products: [] });

const pickRecords = (file) => file.products || file.records || file.series || [];
const rawRecords = [...pickRecords(rawKaipu), ...pickRecords(rawHenglida)];
const rawById = new Map(rawRecords.map((r) => [`${r.source_supplier}:${r.source_product_id}`, r]));
const suppliers = Array.isArray(suppliersFile) ? suppliersFile : suppliersFile.suppliers || [];

const supplierReports = suppliers.map((supplier) => {
  const profile = supplier.profile || {};
  return {
    supplier_id: supplier.supplier_id,
    supplier_name: supplier.supplier_name || supplier.name || null,
    company_name_variants: profile.company_name_variants || [],
    name_discrepancy: Boolean(profile.name_discrepancy),
    verification_status: 'unverified',
    can_quote: false,
    export_capability: 'unknown',
    certifications: 'unverified_supplier_claim',
    contact_channels_found: {
      emails: (profile.emails || []).length,
      phones: (profile.phones || []).length,
      address: Boolean(profile.contact && (profile.contact.address || profile.contact.office_address || profile.contact.add)),
    },
    checklist: SUPPLIER_CHECKLIST.map((c) => ({
      item: c.item,
      why_required: c.why,
      status: 'pending',
      evidence: null,
      owner: 'human',
    })),
    blockers: ['supplier_not_verified', ...(profile.name_discrepancy ? ['company_name_discrepancy'] : [])],
  };
});

const supplierVerified = new Map(supplierReports.map((s) => [s.supplier_id, false]));

const productReports = (supplierProducts.supplier_products || []).map((sp) => {
  const raw = rawById.get(sp.source_record_id) || {};
  const present = SPEC_FIELDS.filter((f) => raw[f] !== null && raw[f] !== undefined && raw[f] !== '');
  const missing = SPEC_FIELDS.filter((f) => !present.includes(f));
  const techPresent = present.filter((f) => TECH_FIELDS.includes(f));
  const hasModel = Boolean(raw.source_model_number);
  const hasSpecTable = Array.isArray(raw.source_specifications) && raw.source_specifications.length > 0;
  const hasImages = Array.isArray(raw.source_image_urls) && raw.source_image_urls.length > 0;
  const hasDescription = Boolean(raw.source_description);
  const isSeries = sp.record_granularity === 'series';

  const blockers = [];
  if (!supplierVerified.get(sp.supplier_id)) blockers.push('supplier_not_verified');
  if (!hasModel) blockers.push('no_model_number');
  if (present.length === 0) blockers.push('no_machine_readable_specs');
  if (techPresent.length === 0) blockers.push('no_technical_specs');
  if (!hasSpecTable) blockers.push('no_spec_table');
  if (isSeries) blockers.push('series_level_record_only');
  blockers.push('no_quotation');

  return {
    product_id: sp.product_id,
    source_record_id: sp.source_record_id,
    supplier_id: sp.supplier_id,
    record_granularity: sp.record_granularity,
    source_product_url: sp.source_product_url,
    has_model_number: hasModel,
    has_spec_table: hasSpecTable,
    has_images: hasImages,
    has_description: hasDescription,
    spec_fields_present: present,
    spec_fields_missing: missing,
    spec_field_count: present.length,
    technical_spec_fields_present: techPresent,
    technical_spec_field_count: techPresent.length,
    has_technical_specs: techPresent.length > 0,
    quotation_status: sp.quotation_status,
    supply_status: sp.supply_status,
    verification_status: sp.verification_status,
    rfq_ready: false,
    blockers,
  };
});

const summary = {
  supplier_count: supplierReports.length,
  suppliers_verified: supplierReports.filter((s) => s.verification_status === 'verified').length,
  suppliers_with_name_discrepancy: supplierReports.filter((s) => s.name_discrepancy).length,
  product_record_count: productReports.length,
  products_with_model_number: productReports.filter((p) => p.has_model_number).length,
  products_with_spec_table: productReports.filter((p) => p.has_spec_table).length,
  products_with_any_spec_field: productReports.filter((p) => p.spec_field_count > 0).length,
  products_with_technical_specs: productReports.filter((p) => p.has_technical_specs).length,
  products_with_images: productReports.filter((p) => p.has_images).length,
  products_rfq_ready: productReports.filter((p) => p.rfq_ready).length,
  series_level_records: productReports.filter((p) => p.record_granularity === 'series').length,
  open_checklist_items: supplierReports.reduce(
    (n, s) => n + s.checklist.filter((c) => c.status === 'pending').length,
    0,
  ),
};

writeFileSync(
  OUT,
  `${JSON.stringify(
    {
      generated_at: new Date().toISOString(),
      note: 'Verification status is recorded, never assumed. Nothing here is verified by this script; every checklist item is pending human action.',
      summary,
      suppliers: supplierReports,
      products: productReports,
    },
    null,
    2,
  )}\n`,
  'utf8',
);

console.log(
  `supply-chain: suppliers=${summary.supplier_count} verified=${summary.suppliers_verified} ` +
    `products=${summary.product_record_count} with_model=${summary.products_with_model_number} ` +
    `with_spec_table=${summary.products_with_spec_table} with_any_spec=${summary.products_with_any_spec_field} ` +
    `with_tech_spec=${summary.products_with_technical_specs} ` +
    `rfq_ready=${summary.products_rfq_ready} open_checklist=${summary.open_checklist_items}`,
);
