-- INC-2102 Database Writer (SQL mode): one row per FT1 charge.
-- ${charges} is the JSON list built by dft_charges_transformer.js; OPENJSON turns it into rows.
-- Requires database compatibility level 130 or higher.
INSERT INTO DFT_Charges
(transaction_id, visit_number, mrn, service_date, transaction_type, charge_code, charge_desc,
 quantity, amount, department, diagnosis_code, ordered_by, procedure_code, code_system,
 last_message_id, batch_id, posting_date, unit_amount, performed_by, filler_order,
 entered_by, ndc_code, reference_txn, revenue_code)
SELECT
 c.transaction_id, ${visit_number}, ${mrn}, NULLIF(c.service_date, ''), c.transaction_type,
 c.charge_code, c.charge_desc, CAST(NULLIF(c.quantity, '') AS INT),
 CAST(NULLIF(c.amount, '') AS DECIMAL(10,2)), c.department, c.diagnosis_code, c.ordered_by,
 c.procedure_code, c.code_system, ${last_message_id}, c.batch_id, NULLIF(c.posting_date, ''),
 CAST(NULLIF(c.unit_amount, '') AS DECIMAL(10,2)), c.performed_by, c.filler_order,
 c.entered_by, NULLIF(c.ndc_code, ''), NULLIF(c.reference_txn, ''), ${revenue_code}
FROM OPENJSON(${charges})
WITH (
 transaction_id   VARCHAR(50)  '$.transaction_id',
 batch_id         VARCHAR(50)  '$.batch_id',
 service_date     VARCHAR(30)  '$.service_date',
 posting_date     VARCHAR(30)  '$.posting_date',
 transaction_type VARCHAR(5)   '$.transaction_type',
 charge_code      VARCHAR(50)  '$.charge_code',
 charge_desc      VARCHAR(200) '$.charge_desc',
 quantity         VARCHAR(10)  '$.quantity',
 amount           VARCHAR(20)  '$.amount',
 unit_amount      VARCHAR(20)  '$.unit_amount',
 department       VARCHAR(20)  '$.department',
 diagnosis_code   VARCHAR(20)  '$.diagnosis_code',
 performed_by     VARCHAR(50)  '$.performed_by',
 ordered_by       VARCHAR(50)  '$.ordered_by',
 filler_order     VARCHAR(50)  '$.filler_order',
 entered_by       VARCHAR(50)  '$.entered_by',
 procedure_code   VARCHAR(20)  '$.procedure_code',
 code_system      VARCHAR(20)  '$.code_system',
 ndc_code         VARCHAR(20)  '$.ndc_code',
 reference_txn    VARCHAR(50)  '$.reference_txn'
) AS c
WHERE NOT EXISTS (SELECT 1 FROM DFT_Charges d WHERE d.transaction_id = c.transaction_id);
