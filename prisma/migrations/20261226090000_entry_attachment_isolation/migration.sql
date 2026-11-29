-- Both visible parents must belong to the same company.
ALTER TABLE "_EntryAttachments" ENABLE ROW LEVEL SECURITY;
DO $$
DECLARE
  parent_check text := 'EXISTS (
    SELECT 1 FROM accounting_entries e JOIN attachments a ON a."companyId" = e."companyId"
    WHERE e.id = "_EntryAttachments"."A" AND a.id = "_EntryAttachments"."B"
  )';
BEGIN
  EXECUTE format('CREATE POLICY kledg_rls_select ON "_EntryAttachments" FOR SELECT USING (%s)', parent_check);
  EXECUTE format('CREATE POLICY kledg_rls_insert ON "_EntryAttachments" FOR INSERT WITH CHECK (%s)', parent_check);
  EXECUTE format('CREATE POLICY kledg_rls_update ON "_EntryAttachments" FOR UPDATE USING (%s) WITH CHECK (%s)', parent_check, parent_check);
  EXECUTE format('CREATE POLICY kledg_rls_delete ON "_EntryAttachments" FOR DELETE USING (%s)', parent_check);
END $$;
