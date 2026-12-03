export const DANGEROUS_PERMISSIONS = {
  'android.permission.BIND_ACCESSIBILITY_SERVICE': {
    severity: 'high',
    category: 'UI Automation & Screen Control',
    reason:
      'Can inspect on-screen content across other apps and perform automated taps; heavily abused by banking trojans.',
  },
  'android.permission.READ_SMS': {
    severity: 'high',
    category: 'SMS / OTP Access',
    reason: 'Allows reading stored SMS messages, including banking OTPs and verification codes.',
  },
  'android.permission.RECEIVE_SMS': {
    severity: 'high',
    category: 'SMS / OTP Access',
    reason: 'Allows intercepting incoming SMS messages in real time.',
  },
  'android.permission.SEND_SMS': {
    severity: 'high',
    category: 'SMS Transmission',
    reason: 'Allows sending SMS messages silently, risking premium-SMS fraud or worm propagation.',
  },
  'android.permission.SYSTEM_ALERT_WINDOW': {
    severity: 'high',
    category: 'Screen Overlay',
    reason:
      'Allows drawing overlays on top of other apps, enabling credential-stealing overlay and tapjacking attacks.',
  },
  'android.permission.REQUEST_INSTALL_PACKAGES': {
    severity: 'high',
    category: 'App Installation',
    reason: 'Allows prompting or initiating installation of additional APK packages (dropper behavior).',
  },
  'android.permission.BIND_DEVICE_ADMIN': {
    severity: 'high',
    category: 'Device Administration',
    reason: 'Grants elevated device control and makes malicious apps much harder to uninstall.',
  },
  'android.permission.READ_CALL_LOG': {
    severity: 'caution',
    category: 'Call Privacy',
    reason: 'Allows reading call history and phone numbers.',
  },
  'android.permission.PROCESS_OUTGOING_CALLS': {
    severity: 'caution',
    category: 'Call Interception',
    reason: 'Allows monitoring or redirecting outgoing calls.',
  },
  'android.permission.CALL_PHONE': {
    severity: 'caution',
    category: 'Telephony',
    reason: 'Allows initiating phone calls without user confirmation via dialer UI.',
  },
  'android.permission.RECORD_AUDIO': {
    severity: 'caution',
    category: 'Microphone',
    reason: 'Allows recording audio via device microphone.',
  },
  'android.permission.CAMERA': {
    severity: 'caution',
    category: 'Camera',
    reason: 'Allows capturing photos or video from device cameras.',
  },
  'android.permission.ACCESS_BACKGROUND_LOCATION': {
    severity: 'caution',
    category: 'Location Tracking',
    reason: 'Allows continuous location tracking even when the app is not in the foreground.',
  },
  'android.permission.ACCESS_FINE_LOCATION': {
    severity: 'caution',
    category: 'Location Tracking',
    reason: 'Allows precise GPS/network location tracking.',
  },
  'android.permission.READ_CONTACTS': {
    severity: 'caution',
    category: 'Contacts Harvesting',
    reason: 'Allows reading the device contact list (commonly harvested for extortion/spam scams).',
  },
  'android.permission.WRITE_CONTACTS': {
    severity: 'caution',
    category: 'Contacts Modification',
    reason: 'Allows adding or altering device contacts.',
  },
  'android.permission.MANAGE_EXTERNAL_STORAGE': {
    severity: 'caution',
    category: 'Broad Storage Access',
    reason: 'Grants broad read/write access across shared device storage.',
  },
  'android.permission.READ_EXTERNAL_STORAGE': {
    severity: 'caution',
    category: 'Storage Access',
    reason: 'Allows reading files and media stored on shared storage.',
  },
  'android.permission.WRITE_EXTERNAL_STORAGE': {
    severity: 'caution',
    category: 'Storage Modification',
    reason: 'Allows writing or modifying files on shared storage.',
  },
  'android.permission.QUERY_ALL_PACKAGES': {
    severity: 'caution',
    category: 'App Inventory',
    reason: 'Allows enumerating all installed applications (used to target specific banking apps).',
  },
};

export const PERMISSION_COMBINATION_RULES = [
  {
    code: 'COMBO_ACCESSIBILITY_SENSITIVE',
    title: 'Accessibility Service combined with SMS, Overlay, or Package Installation',
    severity: 'high',
    detail:
      'Combining BIND_ACCESSIBILITY_SERVICE with SMS access, overlays, or package installation is a strong behavioral indicator of banking trojans and spyware.',
    matches(permSet) {
      return (
        permSet.has('android.permission.BIND_ACCESSIBILITY_SERVICE') &&
        (permSet.has('android.permission.READ_SMS') ||
          permSet.has('android.permission.RECEIVE_SMS') ||
          permSet.has('android.permission.SYSTEM_ALERT_WINDOW') ||
          permSet.has('android.permission.REQUEST_INSTALL_PACKAGES'))
      );
    },
  },
  {
    code: 'COMBO_SMS_OVERLAY',
    title: 'SMS/OTP access combined with Screen Overlay (SYSTEM_ALERT_WINDOW)',
    severity: 'high',
    detail:
      'Apps that can both read/intercept SMS codes and draw overlays over other apps can automate credential and OTP theft.',
    matches(permSet) {
      return (
        permSet.has('android.permission.SYSTEM_ALERT_WINDOW') &&
        (permSet.has('android.permission.READ_SMS') ||
          permSet.has('android.permission.RECEIVE_SMS'))
      );
    },
  },
  {
    code: 'COMBO_DROPPER_NETWORK',
    title: 'Network access combined with Package Installation capability',
    severity: 'caution',
    detail:
      'REQUEST_INSTALL_PACKAGES alongside INTERNET enables downloading and prompting installation of secondary payloads.',
    matches(permSet) {
      return (
        permSet.has('android.permission.REQUEST_INSTALL_PACKAGES') &&
        permSet.has('android.permission.INTERNET')
      );
    },
  },
];
