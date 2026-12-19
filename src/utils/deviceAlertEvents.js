// Window event dispatched when an admin picks a user from the notification bell.
// DeviceAlertPopup listens for it and shows that user's alert first.
export const DEVICE_ALERT_FOCUS_EVENT = "device-alert:focus";

// Window event dispatched by the bell's "Clear all" button. DeviceAlertPopup closes every visible popup.
export const DEVICE_ALERT_CLEAR_EVENT = "device-alert:clear";
