/**
 * Process-flow data for the blueprint diagrams.
 *
 * Each node carries the stage name (printed on the drawing) and a `spec`
 * line — the quality-control parameter printed in the active-stage card.
 * Every spec string is written from facts already published on this site
 * (quench pressures, coating systems, inspection instruments, lead time).
 * No parameter is invented in this file.
 */

/** One stage of an engineering process flow. */
export interface ProcessFlowNode {
  /** Stable key used by the SVG node and the list step to link together. */
  key: string;
  /** Two-digit stage number printed on the drawing. */
  code: string;
  /** Stage name — kept short enough for the drawing label. */
  title: string;
  /** Short annotation printed under the stage name on the drawing. */
  note: string;
  /** Which drawn pictogram represents this stage. */
  glyph: string;
}

/** One step of the process list rendered next to the drawing. */
export interface ProcessFlowStep {
  /** Same key as the matching ProcessFlowNode. */
  key: string;
  title: string;
  description: string;
}

/** Manufacturing chain: design -> tool-room -> heat treatment -> grinding -> PVD -> quality lab. */
export const MANUFACTURING_FLOW_NODES: ReadonlyArray<ProcessFlowNode> = [
  {
    key: 'design',
    code: '01',
    title: 'Design office',
    note: 'CAD / CAM · STEP · IGES · DXF',
    glyph: 'cad',
  },
  {
    key: 'tool-room',
    code: '02',
    title: 'Tool-room',
    note: 'CNC MILL · TURN · WIRE EDM',
    glyph: 'mill',
  },
  {
    key: 'heat-treatment',
    code: '03',
    title: 'Heat treatment',
    note: 'VACUUM · 12 / 30 BAR · CRYO',
    glyph: 'furnace',
  },
  {
    key: 'grinding',
    code: '04',
    title: 'Precision grinding',
    note: '5-AXIS PROFILE · SURFACE · CYL',
    glyph: 'grind',
  },
  {
    key: 'pvd',
    code: '05',
    title: 'PVD coating',
    note: 'TiN · TiCN · CrN · DLC',
    glyph: 'coat',
  },
  {
    key: 'quality',
    code: '06',
    title: 'Quality lab',
    note: 'CMM · COMPARATOR · HARDNESS',
    glyph: 'cmm',
  },
];

/** Quality-gate chain used by the risk-mitigation module. */
export const QUALITY_GATE_NODES: ReadonlyArray<ProcessFlowNode> = [
  {
    key: 'traceability',
    code: '01',
    title: 'Material traceability',
    note: 'MILL CERT · NO SUBSTITUTION',
    glyph: 'cert',
  },
  {
    key: 'heat-treatment',
    code: '02',
    title: 'Heat treatment',
    note: 'VACUUM · QUENCH MAP',
    glyph: 'furnace',
  },
  {
    key: 'cmm',
    code: '03',
    title: 'CMM inspection',
    note: 'EVERY DIMENSION · REPORT',
    glyph: 'cmm',
  },
  {
    key: 'adhesion',
    code: '04',
    title: 'Coating adhesion',
    note: 'VDI 3198 · THICKNESS ±2 µm',
    glyph: 'coat',
  },
  {
    key: 'ppap',
    code: '05',
    title: 'PPAP and ISIR',
    note: 'ON REQUEST · REPORTS',
    glyph: 'doc',
  },
  {
    key: 'audit',
    code: '06',
    title: 'Audited system',
    note: 'ROLLING AUDIT · ARCHIVE',
    glyph: 'audit',
  },
];

/** Scheduling chain used by the capacity module. */
export const CAPACITY_NODES: ReadonlyArray<ProcessFlowNode> = [
  {
    key: 'material-secured',
    code: '01',
    title: 'Material secured',
    note: 'GRADES RESERVED AT ORDER',
    glyph: 'stock',
  },
  {
    key: 'batch-scheduling',
    code: '02',
    title: 'Batch scheduling',
    note: 'QUARTERLY CADENCE · RESERVED',
    glyph: 'calendar',
  },
  {
    key: 'capacity-reserved',
    code: '03',
    title: 'Capacity reserved',
    note: 'PRIMARY + STANDBY PLANT',
    glyph: 'capacity',
  },
  {
    key: 'dispatch',
    code: '04',
    title: 'Dispatch',
    note: 'EXPORT CRATING · FOB / CIF / DAP',
    glyph: 'dispatch',
  },
];
