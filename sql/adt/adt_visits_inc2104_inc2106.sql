-- INC-2104: a UNIQUE constraint on visit_number rejected a second walk-in with a blank visit number.
-- Replace it with a filtered unique index that only applies to real visit numbers.
ALTER TABLE ADT_Visits DROP CONSTRAINT <existing_unique_constraint_name>;
GO
CREATE UNIQUE INDEX UX_ADT_Visits_visit_number
ON ADT_Visits (visit_number)
WHERE visit_number IS NOT NULL AND visit_number <> '';
GO

-- INC-2106: visit status, so cancelled admissions stay on file but drop off the census
ALTER TABLE ADT_Visits ADD visit_status VARCHAR(20) DEFAULT 'ACTIVE';
GO
-- Backfill existing rows correctly (not just the default)
UPDATE ADT_Visits SET visit_status = 'ACTIVE' WHERE visit_status IS NULL;
UPDATE ADT_Visits SET visit_status = 'DISCHARGED' WHERE discharge_time IS NOT NULL AND visit_status = 'ACTIVE';
GO

-- Destination MERGE (Database Writer, SQL mode): match on visit number when present, otherwise on MRN
/*
MERGE ADT_Visits AS t
USING (SELECT ${visit_number} AS visit_number, ${mrn} AS mrn) AS s
ON (
     (s.visit_number <> '' AND t.visit_number = s.visit_number)
  OR (s.visit_number = ''  AND ISNULL(t.visit_number, '') = '' AND t.mrn = s.mrn)
)
WHEN MATCHED THEN UPDATE SET
    ...existing columns with COALESCE(NULLIF(new, ''), old)...,
    visit_status    = COALESCE(NULLIF(${visit_status}, ''), t.visit_status),
    updated_at      = SYSDATETIME()
WHEN NOT MATCHED THEN INSERT (..., visit_status)
VALUES (..., COALESCE(NULLIF(${visit_status}, ''), 'ACTIVE'));
*/
