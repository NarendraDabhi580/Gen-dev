import { lazy } from "react";
import { Routes, Route } from "react-router-dom";

const CommonReportWrapper = lazy(() => import("./commonReport/commonrReport"));
// const RetrieveParaForm = lazy(() => import("./reportViewer/reportViewerForm"));
const OnlyReportViewer = lazy(() => import("./reportViewer/OnlyReportViewer"));

export const JasperReports = () => (
  <Routes>
    <Route path="/pdf/*" element={<OnlyReportViewer />} />
    {/* <Route path="/glpl-rpt920/*" element={<RetrieveParaForm />} /> */}
    <Route path="*" element={<CommonReportWrapper />} />
  </Routes>
);
