function createExportRouter({ exportController }) {
    requireRole("QA_MANAGER"),
    exportController.exportAcademicYearIdeasCsv
  ;
  router.get(
    "/academic-years/:academicYearId/documents.zip",
    requireRole("QA_MANAGER"),
    exportController.exportAcademicYearDocumentsZip
  );

  return router;
}