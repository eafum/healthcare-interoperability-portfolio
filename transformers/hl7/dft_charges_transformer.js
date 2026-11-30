// ===== INC-2102: DFT^P03 -> list of charges (one per FT1) =====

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

//// LOOP: one charge per FT1 ////
var charges = [];
for (var i = 0; i < msg['FT1'].length(); i++) {
    var ft1 = msg['FT1'][i];

    // Dates: 20261020073000 -> 2026-10-20 07:30:00
    var svc  = ft1['FT1.4']['FT1.4.1'].toString().substr(0, 14);
    var post = ft1['FT1.5']['FT1.5.1'].toString().substr(0, 14);

    var charge = {
        transaction_id:   ft1['FT1.2']['FT1.2.1'].toString(),
        batch_id:         ft1['FT1.3']['FT1.3.1'].toString(),
        service_date:     svc  ? String(DateUtil.convertDate('yyyyMMddHHmmss', 'yyyy-MM-dd HH:mm:ss', svc))  : '',
        posting_date:     post ? String(DateUtil.convertDate('yyyyMMddHHmmss', 'yyyy-MM-dd HH:mm:ss', post)) : '',
        transaction_type: ft1['FT1.6']['FT1.6.1'].toString(),
        charge_code:      ft1['FT1.7']['FT1.7.1'].toString(),
        charge_desc:      ft1['FT1.7']['FT1.7.2'].toString(),
        quantity:         ft1['FT1.10']['FT1.10.1'].toString(),
        amount:           ft1['FT1.11']['FT1.11.1'].toString(),
        unit_amount:      ft1['FT1.12']['FT1.12.1'].toString(),
        department:       ft1['FT1.13']['FT1.13.1'].toString(),
        diagnosis_code:   ft1['FT1.19']['FT1.19.1'].toString(),
        performed_by:     ft1['FT1.20']['FT1.20.1'].toString(),
        ordered_by:       ft1['FT1.21']['FT1.21.1'].toString(),
        filler_order:     ft1['FT1.23']['FT1.23.1'].toString(),
        entered_by:       ft1['FT1.24']['FT1.24.1'].toString(),
        procedure_code:   ft1['FT1.25']['FT1.25.1'].toString(),
        code_system:      ft1['FT1.25']['FT1.25.3'].toString(),
        ndc_code:         ft1['FT1.29']['FT1.29.1'].toString(),
        reference_txn:    ft1['FT1.31']['FT1.31.1'].toString()
    };

    // Every charge needs a transaction ID (it is the duplicate-prevention key)
    if (charge.transaction_id == '') {
        throw 'FT1 ' + (i + 1) + ' is missing a transaction ID (FT1-2)';
    }

    charges.push(charge);
}

//// VALIDATE and SAVE ////
if (charges.length == 0) {
    throw 'DFT has no FT1 charges';
}
channelMap.put("charge_count", charges.length);
channelMap.put("charges", JSON.stringify(charges));
