export function clearBrowserSessionStorage() {
  try {
    window.localStorage.clear();
  } catch (error) {
    console.error("Could not clear local storage during sign out.", error);
  }

  try {
    window.sessionStorage.clear();
  } catch (error) {
    console.error("Could not clear session storage during sign out.", error);
  }
}
