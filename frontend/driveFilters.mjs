export function readDriveFilters(query) {
  const params = new URLSearchParams(query);
  const status = params.get("status");
  return {
    search: params.get("search") ?? "",
    status: status === "open" || status === "closed" ? status : "all",
  };
}

export function driveQuery({ search, status }, query = "") {
  const params = new URLSearchParams(query);
  if (search) params.set("search", search);
  else params.delete("search");
  if (status === "open" || status === "closed") params.set("status", status);
  else params.delete("status");
  return params.size ? `?${params}` : "";
}

export function shouldRevalidateDrives({ currentUrl, nextUrl, formMethod, defaultShouldRevalidate }) {
  if (formMethod || currentUrl.pathname !== nextUrl.pathname || currentUrl.search === nextUrl.search) {
    return defaultShouldRevalidate;
  }
  // The loader already returned the full catalog. Don't fetch it on each keystroke.
  const onlyFiltersChanged = driveQuery({}, currentUrl.search) === driveQuery({}, nextUrl.search);
  return onlyFiltersChanged ? false : defaultShouldRevalidate;
}
