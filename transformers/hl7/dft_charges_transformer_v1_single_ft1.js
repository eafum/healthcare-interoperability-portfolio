// ===== INC-2058 (v1): DFT^P03 -> one charge per message =====
// Replaced in INC-2102 by dft_charges_transformer.js (one charge per FT1).

//// Safety check: this channel supports one FT1 per message ////
if (msg['FT1'].length() > 1) {
    throw 'Message has ' + msg['FT1'].length() + ' FT1 charges; this channel only supports one per message';
}

//// Message header ////
channelMap.put("last_message_id", msg['MSH']['MSH.10']['MSH.10.1'].toString());

//// Patient (MR repetition of PID.3) ////
var mrn = msg['PID']['PID.3'][0]['PID.3.1'].toString();
if (msg['PID']['PID.3'][0]['PID.3.5'].toString() != 'MR') {
    mrn = msg['PID']['PID.3'][1]['PID.3.1'].toString();
}
channelMap.put("mrn", mrn);

//// Visit ////
channelMap.put("visit_number", msg['PV1']['PV1.19']['PV1.19.1'].toString());

//// Revenue code (Z-segment) ////
channelMap.put("revenue_code", msg['ZFT']['ZFT.2']['ZFT.2.1'].toString());

//// Financial details (FT1) ////
channelMap.put("transaction_id",   msg['FT1'][0]['FT1.2']['FT1.2.1'].toString());
channelMap.put("batch_id",         msg['FT1'][0]['FT1.3']['FT1.3.1'].toString());
channelMap.put("transaction_type", msg['FT1'][0]['FT1.6']['FT1.6.1'].toString());
channelMap.put("charge_code",      msg['FT1'][0]['FT1.7']['FT1.7.1'].toString());
channelMap.put("charge_desc",      msg['FT1'][0]['FT1.7']['FT1.7.2'].toString());
channelMap.put("quantity",         msg['FT1'][0]['FT1.10']['FT1.10.1'].toString());
channelMap.put("amount",           msg['FT1'][0]['FT1.11']['FT1.11.1'].toString());
channelMap.put("unit_amount",      msg['FT1'][0]['FT1.12']['FT1.12.1'].toString());
channelMap.put("department",       msg['FT1'][0]['FT1.13']['FT1.13.1'].toString());
channelMap.put("diagnosis_code",   msg['FT1'][0]['FT1.19']['FT1.19.1'].toString());
channelMap.put("performed_by",     msg['FT1'][0]['FT1.20']['FT1.20.1'].toString());
channelMap.put("ordered_by",       msg['FT1'][0]['FT1.21']['FT1.21.1'].toString());
channelMap.put("filler_order",     msg['FT1'][0]['FT1.23']['FT1.23.1'].toString());
channelMap.put("entered_by",       msg['FT1'][0]['FT1.24']['FT1.24.1'].toString());
channelMap.put("procedure_code",   msg['FT1'][0]['FT1.25']['FT1.25.1'].toString());
channelMap.put("code_system",      msg['FT1'][0]['FT1.25']['FT1.25.3'].toString());
channelMap.put("ndc_code",         msg['FT1'][0]['FT1.29']['FT1.29.1'].toString());
channelMap.put("reference_txn",    msg['FT1'][0]['FT1.31']['FT1.31.1'].toString());

//// Dates: 20261020073000 -> 2026-10-20 07:30:00 ////
var svc  = msg['FT1'][0]['FT1.4']['FT1.4.1'].toString().substr(0, 14);
var post = msg['FT1'][0]['FT1.5']['FT1.5.1'].toString().substr(0, 14);
channelMap.put("service_date", svc  ? DateUtil.convertDate('yyyyMMddHHmmss', 'yyyy-MM-dd HH:mm:ss', svc)  : '');
channelMap.put("posting_date", post ? DateUtil.convertDate('yyyyMMddHHmmss', 'yyyy-MM-dd HH:mm:ss', post) : '');
