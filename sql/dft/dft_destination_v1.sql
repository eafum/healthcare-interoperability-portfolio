-- INC-2058 (v1) Database Writer (SQL mode): one charge per message.
-- Replaced in INC-2102 by dft_destination.sql (one row per FT1 via OPENJSON).
IF NOT EXISTS (SELECT 1 FROM DFT_Charges WHERE transaction_id = ${transaction_id})
INSERT INTO DFT_Charges
(transaction_id, visit_number, mrn, service_date, transaction_type, charge_code, charge_desc,
 quantity, amount, department, diagnosis_code, ordered_by, procedure_code, code_system,
 last_message_id, batch_id, posting_date, unit_amount, performed_by, filler_order,
 entered_by, ndc_code, reference_txn, revenue_code)
VALUES (
 ${transaction_id}, ${visit_number}, ${mrn}, NULLIF(${service_date}, ''), ${transaction_type},
 ${charge_code}, ${charge_desc}, CAST(NULLIF(${quantity}, '') AS INT),
 CAST(NULLIF(${amount}, '') AS DECIMAL(10,2)), ${department}, ${diagnosis_code}, ${ordered_by},
 ${procedure_code}, ${code_system}, ${last_message_id}, ${batch_id}, NULLIF(${posting_date}, ''),
 CAST(NULLIF(${unit_amount}, '') AS DECIMAL(10,2)), ${performed_by}, ${filler_order},
 ${entered_by}, NULLIF(${ndc_code}, ''), NULLIF(${reference_txn}, ''), ${revenue_code}
);
