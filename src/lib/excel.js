import * as XLSX from 'xlsx';

const fmtDate = (s) => {
  if (!s) return '';
  const d = new Date(s + (s.length === 10 ? 'T12:00:00' : ''));
  if (isNaN(d.getTime())) return s;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
};

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ') : '');

const autoColumns = (rows) => {
  if (!rows.length) return [];
  const widths = {};
  const keys = Object.keys(rows[0]);
  keys.forEach((k) => { widths[k] = k.length; });
  rows.forEach((row) => {
    keys.forEach((k) => {
      const len = String(row[k] ?? '').length;
      if (len > widths[k]) widths[k] = len;
    });
  });
  return keys.map((k) => ({ wch: Math.min(Math.max(widths[k] + 2, 10), 60) }));
};

function makeCostSheet(costs, projects) {
  const rows = costs.map((c) => {
    const proj = projects.find((p) => p.id === c.projectId);
    return {
      Date: fmtDate(c.date),
      Project: proj?.name || '',
      'Project Code': proj?.code || '',
      Description: c.description || '',
      Vendor: c.vendor || '',
      Category: c.category || '',
      Type: cap(c.type),
      Status: cap(c.status),
      'Ref / Doc #': c.refDoc || '',
      Amount: c.amount || 0,
    };
  });
  // Total row
  const total = rows.reduce((s, r) => s + (Number(r.Amount) || 0), 0);
  if (rows.length) {
    rows.push({
      Date: '', Project: '', 'Project Code': '', Description: 'TOTAL', Vendor: '',
      Category: '', Type: '', Status: '', 'Ref / Doc #': '', Amount: total,
    });
  }
  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = autoColumns(rows);
  // Format the Amount column as currency
  const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
  for (let R = 1; R <= range.e.r; R++) {
    const addr = XLSX.utils.encode_cell({ r: R, c: 9 });
    if (ws[addr]) ws[addr].z = '"$"#,##0.00';
  }
  return ws;
}

function makeScheduleSheet(tasks, projects) {
  const rows = tasks.map((t) => {
    const proj = projects.find((p) => p.id === t.projectId);
    const start = new Date(t.start);
    const end = new Date(t.end);
    const days = isNaN(start) || isNaN(end) ? '' : Math.max(1, Math.round((end - start) / 86400000));
    return {
      Project: proj?.name || '',
      Task: t.name || '',
      Owner: t.owner || '',
      'Start Date': fmtDate(t.start),
      'End Date': fmtDate(t.end),
      'Duration (days)': days,
      Status: cap(t.status),
    };
  });
  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = autoColumns(rows);
  return ws;
}

function makeReportsSheet(reports, projects) {
  const rows = reports.map((r) => {
    const proj = projects.find((p) => p.id === r.projectId);
    return {
      Date: fmtDate(r.date),
      Project: proj?.name || '',
      Author: r.author || '',
      Weather: r.weather || '',
      'Crew Count': r.crewCount || '',
      'Work Completed': r.work || '',
      'Issues / Blockers': r.issues || '',
      'Next Steps': r.nextSteps || '',
    };
  });
  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = autoColumns(rows);
  // Wrap text on long columns
  return ws;
}

function makeProjectsSheet(projects, costs, schedule) {
  const rows = projects.map((p) => {
    const pc = costs.filter((c) => c.projectId === p.id);
    const spent = pc.reduce((s, c) => s + (c.amount || 0), 0);
    const ps = schedule.filter((t) => t.projectId === p.id);
    const done = ps.filter((t) => t.status === 'done').length;
    return {
      Name: p.name,
      Code: p.code,
      Location: p.location,
      Manager: p.manager,
      Status: cap(p.status),
      Phase: p.phase,
      'Start Date': fmtDate(p.startDate),
      'Target Date': fmtDate(p.targetDate),
      Budget: p.budget || 0,
      Spent: spent,
      Remaining: (p.budget || 0) - spent,
      'Tasks Done': done,
      'Tasks Total': ps.length,
    };
  });
  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = autoColumns(rows);
  return ws;
}

const stamp = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
};

const safe = (s) => (s || 'export').replace(/[^a-z0-9-_]+/gi, '_');

/** Export a single project's costs, schedule, and reports as a multi-sheet workbook. */
export function exportProjectWorkbook(project, costs, schedule, reports) {
  const wb = XLSX.utils.book_new();
  if (costs.length)    XLSX.utils.book_append_sheet(wb, makeCostSheet(costs, [project]), 'Costs');
  if (schedule.length) XLSX.utils.book_append_sheet(wb, makeScheduleSheet(schedule, [project]), 'Schedule');
  if (reports.length)  XLSX.utils.book_append_sheet(wb, makeReportsSheet(reports, [project]), 'Daily Reports');
  if (wb.SheetNames.length === 0) {
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['No data to export']]), 'Empty');
  }
  XLSX.writeFile(wb, `${safe(project.name)}_${stamp()}.xlsx`);
}

/** Export just the project's cost ledger. */
export function exportCosts(costs, projects, project) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, makeCostSheet(costs, projects), 'Costs');
  const name = project ? `${safe(project.name)}_Costs` : 'All_Costs';
  XLSX.writeFile(wb, `${name}_${stamp()}.xlsx`);
}

/** Export just the project's schedule. */
export function exportSchedule(tasks, projects, project) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, makeScheduleSheet(tasks, projects), 'Schedule');
  const name = project ? `${safe(project.name)}_Schedule` : 'All_Schedule';
  XLSX.writeFile(wb, `${name}_${stamp()}.xlsx`);
}

/** Portfolio-wide workbook: every project, costs, schedule, reports across the org. */
export function exportPortfolio(projects, costs, schedule, reports) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, makeProjectsSheet(projects, costs, schedule), 'Projects');
  if (costs.length)    XLSX.utils.book_append_sheet(wb, makeCostSheet(costs, projects), 'Costs');
  if (schedule.length) XLSX.utils.book_append_sheet(wb, makeScheduleSheet(schedule, projects), 'Schedule');
  if (reports.length)  XLSX.utils.book_append_sheet(wb, makeReportsSheet(reports, projects), 'Daily Reports');
  XLSX.writeFile(wb, `M2X_Portfolio_${stamp()}.xlsx`);
}
