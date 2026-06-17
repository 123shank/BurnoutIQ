import * as XLSX from "xlsx";

const kpiData = [
  { Metric: "Total Employees", Value: 1247, Note: "Active workforce" },
  { Metric: "High Risk", Value: 89, Note: "7.1% of workforce" },
  { Metric: "Medium Risk", Value: 203, Note: "16.3% of workforce" },
  { Metric: "Low Risk", Value: 955, Note: "76.6% of workforce" },
  { Metric: "Critical Risk", Value: 14, Note: "Immediate action required" },
  { Metric: "Company Health Score", Value: 78, Note: "Out of 100 — Good standing" },
  { Metric: "Prediction Accuracy", Value: "94%", Note: "XGBoost ensemble model" },
  { Metric: "Monthly Trend", Value: "+12%", Note: "Burnout risk increase vs last month" },
];

const employeeData = [
  { "Employee ID": "Redacted #4421", Department: "Operations", "Risk Score": 91, "Risk Level": "Critical", Trend: "Increasing" },
  { "Employee ID": "Redacted #2187", Department: "Sales", "Risk Score": 87, "Risk Level": "High", Trend: "Increasing" },
  { "Employee ID": "Redacted #3302", Department: "Engineering", "Risk Score": 84, "Risk Level": "High", Trend: "Stable" },
  { "Employee ID": "Redacted #1056", Department: "Support", "Risk Score": 82, "Risk Level": "High", Trend: "Increasing" },
  { "Employee ID": "Redacted #5510", Department: "Marketing", "Risk Score": 79, "Risk Level": "High", Trend: "Decreasing" },
  { "Employee ID": "Redacted #0883", Department: "Finance", "Risk Score": 74, "Risk Level": "Medium", Trend: "Stable" },
  { "Employee ID": "Redacted #7741", Department: "Product", "Risk Score": 72, "Risk Level": "Medium", Trend: "Increasing" },
  { "Employee ID": "Redacted #9120", Department: "HR", "Risk Score": 68, "Risk Level": "Medium", Trend: "Decreasing" },
  { "Employee ID": "Redacted #3311", Department: "Operations", "Risk Score": 67, "Risk Level": "Medium", Trend: "Stable" },
  { "Employee ID": "Redacted #6604", Department: "Sales", "Risk Score": 66, "Risk Level": "Medium", Trend: "Increasing" },
];

const deptData = [
  { Department: "Operations", "Burnout Risk %": 42, "Avg Score": 74, "High Risk Count": 22, "Total Headcount": 187 },
  { Department: "Sales", "Burnout Risk %": 38, "Avg Score": 71, "High Risk Count": 19, "Total Headcount": 145 },
  { Department: "Support", "Burnout Risk %": 35, "Avg Score": 68, "High Risk Count": 14, "Total Headcount": 112 },
  { Department: "Marketing", "Burnout Risk %": 31, "Avg Score": 64, "High Risk Count": 11, "Total Headcount": 98 },
  { Department: "Product", "Burnout Risk %": 27, "Avg Score": 61, "High Risk Count": 9, "Total Headcount": 134 },
  { Department: "Engineering", "Burnout Risk %": 22, "Avg Score": 55, "High Risk Count": 7, "Total Headcount": 298 },
  { Department: "Finance", "Burnout Risk %": 19, "Avg Score": 51, "High Risk Count": 5, "Total Headcount": 89 },
  { Department: "HR", "Burnout Risk %": 14, "Avg Score": 45, "High Risk Count": 2, "Total Headcount": 184 },
];

const trendData = (() => {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const high =    [52, 58, 61, 70, 68, 74, 78, 82, 85, 87, 89, 89];
  const medium =  [140, 155, 162, 175, 182, 188, 195, 199, 200, 202, 203, 203];
  const low =     [1055, 1034, 1024, 1002, 997, 985, 974, 966, 962, 958, 955, 955];
  return months.map((m, i) => ({ Month: m, "High Risk": high[i], "Medium Risk": medium[i], "Low Risk": low[i], Total: high[i] + medium[i] + low[i] }));
})();

const styleHeader = (ws: XLSX.WorkSheet, range: string) => {
  // SheetJS CE doesn't support cell styles, so we just set column widths
  return ws;
};

export function exportBurnoutExcel(filename?: string) {
  const fname = filename ?? `burnoutiq-report-${new Date().toISOString().slice(0, 10)}.xlsx`;
  const wb = XLSX.utils.book_new();

  // Sheet 1: Summary KPIs
  const ws1 = XLSX.utils.json_to_sheet(kpiData);
  ws1["!cols"] = [{ wch: 28 }, { wch: 16 }, { wch: 38 }];
  XLSX.utils.book_append_sheet(wb, ws1, "Executive KPIs");

  // Sheet 2: High-Risk Employees
  const ws2 = XLSX.utils.json_to_sheet(employeeData);
  ws2["!cols"] = [{ wch: 20 }, { wch: 18 }, { wch: 14 }, { wch: 14 }, { wch: 14 }];
  // Add disclaimer row
  XLSX.utils.sheet_add_aoa(ws2, [
    [],
    ["DISCLAIMER: These are AI-generated risk indicators based on proxy behavioral metrics only. NOT clinical diagnoses. Validate with HR professionals before any employment decision."],
  ], { origin: -1 });
  XLSX.utils.book_append_sheet(wb, ws2, "High-Risk Employees");

  // Sheet 3: Department Analytics
  const ws3 = XLSX.utils.json_to_sheet(deptData);
  ws3["!cols"] = [{ wch: 18 }, { wch: 18 }, { wch: 14 }, { wch: 18 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, ws3, "Department Analytics");

  // Sheet 4: 12-Month Trend
  const ws4 = XLSX.utils.json_to_sheet(trendData);
  ws4["!cols"] = [{ wch: 10 }, { wch: 14 }, { wch: 16 }, { wch: 12 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(wb, ws4, "12-Month Trend");

  XLSX.writeFile(wb, fname);
}
