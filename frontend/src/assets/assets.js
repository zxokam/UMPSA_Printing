// Central asset registry — the ONLY place components import images from.
// To replace any asset with your own Figma design: drop your file into the
// same folder using the same filename (and format), and the whole app picks
// it up. No component edits needed. See docs/ASSET_GUIDE.md.
import umpsaLogo from './branding/umpsa-logo.svg'
import umpsaLogoMark from './branding/umpsa-logo-mark.svg'
import loginGraphic from './login/login-graphic.svg'
import locationMapPlaceholder from './location-maps/location-map-placeholder.svg'
import printingService from './printing-service/printing-service.svg'
import studentBanner from './student-dash/student-banner.svg'
import staffBanner from './staff-dash/staff-banner.svg'
import adminBanner from './admin-dash/admin-banner.svg'
import facultyBuilding from './faculty-images/faculty-building.svg'
import emptyState from './placeholders/empty-state.svg'
import imagePlaceholder from './placeholders/image-placeholder.svg'

export const assets = {
  // Branding — Login header, future nav bars, About
  umpsaLogo,
  umpsaLogoMark,

  // Auth screens
  loginGraphic,

  // Location imagery (static fallbacks; dynamic uploads live in Supabase Storage)
  locationMapPlaceholder,

  // Printing service graphics — personal provider cards, About sections
  printingService,

  // Role dashboard banners
  studentBanner,
  staffBanner,
  adminBanner,

  // Faculty imagery
  facultyBuilding,

  // Generic placeholders
  emptyState,
  imagePlaceholder,
}
