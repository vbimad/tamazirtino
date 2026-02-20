// ============================================================================
// Shared popup visibility state (avoids window globals)
// Used by PromoPopup and GroupBookingPopup to prevent stacking
// ============================================================================

let _promoPopupVisible = false;

export function isPromoPopupVisible(): boolean {
  return _promoPopupVisible;
}

export function setPromoPopupVisible(visible: boolean): void {
  _promoPopupVisible = visible;
}
