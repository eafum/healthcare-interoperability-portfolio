# Troubleshooting Log

Issues found while building and testing these interfaces, with root cause and fix.

| # | Symptom | Root cause | Fix |
|---|---|---|---|
| 1 | Postgres insert failed with a type mismatch | Text values inserted into typed columns | Explicit `CAST` in destination SQL |
| 2 | Duplicate key error when a patient was resent | Plain `INSERT` | `ON CONFLICT DO UPDATE` (Postgres) / `MERGE` (SQL Server) |
| 3 | Database Reader kept picking up the same rows | No processed flag | Polling flag column plus post-process `UPDATE` |
| 4 | Updates erased fields the new message didn't send | `UPDATE` overwrote with blanks | `COALESCE(NULLIF(new,''), existing)` |
| 5 | SQL Server error converting date | Empty string sent to `DATETIME2` | `DateUtil.convertDate` plus `NULLIF(x,'')` |
| 6 | OpenEMR container could not reach its database ("Name does not resolve") | Database container failed to start (wrong startup command for the image) | Pinned `mariadb:10.11` with `mariadbd` |
| 7 | DG1 diagnoses split across lines in OpenEMR orders | Escaped carriage returns (`\X0d\`) plus line breaks inside fields | Preprocessor regex to rejoin segments |
| 8 | An ORM arrived on the results channel | No message-type filtering | MSH.9 filter on every source |
| 9 | Filtered ADT messages were NAK'd (AR) by default | Default response settings | Filtered messages ACK with AA and an explanatory text |
| 10 | A result file was missing after an outage test | SFTP container was stopped | Queue-on-failure held the message; delivered on restart |
| 11 | "Address already in use" on deploy | Two channels on the same port | Unique port per channel |
| 12 | Wrong values in SQL (MRN, provider) | Channel-map key typos and fields read by position | Consistent key names; select repeating fields by type |
| 13 | VXU messages ACK'd but never stored | Filter field pointed to a non-existent segment | `msg['MSH']['MSH.9']['MSH.9.1']` |
| 14 | FHIR server received literal `${fhir_bundle}` | Channel-map key not set or misspelled | Matched the transformer key to the destination placeholder |
| 15 | `URISyntaxException` from the HTTP Sender | Raw `\|` in the query string | URL-encode as `%7C` |
| 16 | `ReferenceError: patient is not defined` | `Patient` vs `patient` (case-sensitive) | Consistent variable names |
| 17 | Filter crashed with "unterminated string literal" | Curly quote (`”`) pasted into the rule value | Retyped straight quotes |
| 18 | Bundle contained only 1 of 3 entries | All entries written inside one object; duplicate keys overwrote each other | One object per entry, separated by `},{` |
| 19 | HAPI template error on DiagnosticReport | Server narrative template bug with list-valued `interpretation` | Sent our own `text` narrative |
| 20 | HAPI rejected conditional references (`Patient?identifier=…`) | Server setting disables inline match URLs | Included Patient and ServiceRequest as Bundle entries linked by `urn:uuid` |
| 21 | SQL Server error "Incorrect syntax near 'try'" | Database Writer in SQL mode received JavaScript | Switched the destination to **Use JavaScript = Yes** |
| 22 | `last_message_id` empty after load | Channel-map key typo (`massage_id`) and a field read from the wrong segment | Key renamed to `message_id`, path `MSH.10.1` |
| 23 | `ALTER TABLE … ADD COLUMN` failed | MySQL/PostgreSQL syntax used on SQL Server | `ALTER TABLE … ADD column_name type` |
| 24 | A40 filter would crash | Misplaced quote in `['MSH'.9.2]` | `['MSH.9.2']`; checked in the Generated Script tab |
| 25 | SmartHL7 "Network Error" | Channel not deployed / not listening on the port | Deployed the channel and confirmed the port on the Dashboard |
| 26 | RDE^O11 orders returned `MSA\|AR` ("Message Rejected") | Second filter rule read `MSH.11` / `MSH.9.1` instead of the trigger event | Rule set to `MSH.9.2` = `O11`; redeployed; ACK `AA` |
| 27 | XO change orders kept the old dose | Upsert `UPDATE` set only order control, status and message ID | Added the RXE fields to `SET`; redeployed and resent the XO messages |
| 28 | Patient app showed a blank extra lab result | Malformed OBX (truncated code, no value) saved as an Observation; identifier built from the OBX code, so the corrected resend created a second Observation | Validate OBX-3 and OBX-5 (throw); identifier from filler order + OBX-1 set ID ([FHIR-2101](tickets/FHIR-2101.md)) |
| 29 | Multi-charge DFT messages went to ERROR; none of their charges were billed | Channel built for one FT1 per message (safety check + single-row SQL) | Loop over FT1 in the transformer; OPENJSON insert, one row per charge ([INC-2102](tickets/INC-2102.md)) |
| 30 | Same patient appeared twice in the FHIR server | Vendor used plain `POST /Patient`, which never checks identifiers | Conditional PUT on the MRN (or POST + If-None-Exist); merge existing duplicates first ([FHIR-2103](tickets/FHIR-2103.md)) |
| 31 | Same lab result appeared 2–3 times every morning | Slow database writes during the nightly backup delayed the ACK past the lab's 10-second timeout, so the lab resent | ACK auto-generated after the source transformer; resends absorbed by `UNIQUE (filler_order, loinc_code)` + update-then-insert ([INC-2105](tickets/INC-2105.md)) |
| 32 | Early ACK would have lost results during a database outage | Destination queue set to **Never** with 0 retries | Queue Messages = **On Failure**; tested by stopping SQL Server: QUEUED, then SENT on restart ([INC-2105](tickets/INC-2105.md)) |
| 33 | New registrations never reached the table | Filter accepted only A03; new system sends A04 | Filter accepts A01, A02, A03, A04, A08, A11 ([INC-2104](tickets/INC-2104.md)) |
| 34 | Wrong MRN saved (enterprise ID; could be the SSN) | PID-3 read by position | Loop PID-3, pick PID-3.5 = MR, error if missing ([INC-2104](tickets/INC-2104.md)) |
| 35 | One walk-in patient overwrote another | MERGE matched on a blank visit number | Match on MRN when the visit number is blank ([INC-2104](tickets/INC-2104.md)) |
| 36 | "Violation of UNIQUE KEY … duplicate key value is ()" | UNIQUE constraint on visit_number counted blanks | Filtered unique index on real visit numbers ([INC-2104](tickets/INC-2104.md)) |
| 37 | Repeated "Unable to parse message. It is NULL or too short" | Files picked up while still empty / test files left in the input folder | Create files elsewhere and copy in; Check File Age; clean the folder; Dashboard → Send Message for tests |
| 38 | Transfers and cancels ignored | A02 and A11 filtered | Added to the filter; `visit_status` column with CANCELLED / DISCHARGED ([INC-2106](tickets/INC-2106.md)) |
| 39 | Discharged visit showed ACTIVE after adding a status column | New column backfilled with the default only | Backfill from discharge_time ([INC-2106](tickets/INC-2106.md)) |
| 40 | A02 updated nothing and created a new row | Test message one pipe short; visit number in PV1-18 | Corrected the message; counted field positions in the Transformed view ([INC-2106](tickets/INC-2106.md)) |
| 41 | `SELECT` after `ALTER TABLE ADD` failed: "Invalid column name" | SQL Server compiles the whole batch first | `GO` between the ALTER and the statements that use the new column |
