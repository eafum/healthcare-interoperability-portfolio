// INC-2104: pick the MRN from repeating PID-3 by identifier type (PID-3.5 = MR), never by position
var mrn = '';
for (var i = 0; i < msg['PID']['PID.3'].length(); i++) {
    if (msg['PID']['PID.3'][i]['PID.3.5'].toString() == 'MR') {
        mrn = msg['PID']['PID.3'][i]['PID.3.1'].toString();
        break;
    }
}
if (mrn == '') {
    throw 'INC-2104: No MRN (type MR) found in PID-3 for message ' + msg['MSH']['MSH.10']['MSH.10.1'].toString();
}
channelMap.put('mrn', mrn);

// INC-2106: visit status from the trigger event; empty = keep the current status
var evt = msg['MSH']['MSH.9']['MSH.9.2'].toString();
var status = '';
if (evt == 'A11') status = 'CANCELLED';
else if (evt == 'A03') status = 'DISCHARGED';
channelMap.put('visit_status', status);
