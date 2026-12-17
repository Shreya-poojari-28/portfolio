// Fallback personal details, used only until the Profile page in the admin panel is filled in.
// The API's `profile` (admin → Profile) wins for every field that isn't empty
// (see mergeProfile in usePortfolio.js). Any field left empty hides its UI on the page.
export const site = {
  name: 'Shreya Poojari',
  role: '',
  intro: '',
  about: '',
  location: '',
  email: '',
  github: 'https://github.com/Shreya-poojari-28',
  linkedin: '',
  resume: '',
  photo: null,
  openToWork: false,
  contactTitle: '',
  contactText: '',
}
