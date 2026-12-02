export async function loadComponents(options) {
  try {
    // Split URL: components/main/home -> home
    const urlParts = options.url.split("/");
    const fileName = urlParts[urlParts.length - 1];

    // Build absolute URLs so the site works from any base path
    // (for example, GitHub Pages project sites under /portfolio/).
    const requestUrl = new URL(
      `${options.url}/${fileName}.html`,
      document.baseURI,
    );
    requestUrl.searchParams.set("t", Date.now().toString());

    const moduleUrl = new URL(
      `../../${options.url}/${fileName}.js`,
      import.meta.url,
    );
    moduleUrl.searchParams.set("t", Date.now().toString());

    let response = await fetch(requestUrl, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(
        `Network response was not ok: ${response.status} ${response.statusText}`,
      );
    }

    let html = await response.text();
    document.getElementById(options.parent).innerHTML = html;

    await importModule(moduleUrl.href);
  } catch (error) {
    console.error(`Error loading component "${options.url}":`, error);
  }
}

// Import the component module and run its init function, if present.
export async function importModule(moduleUrl) {
  try {
    let module = await import(moduleUrl);
    if (typeof module.init === "function") {
      module.init();
    } else {
      console.warn("No init function found in module:", moduleUrl);
    }
  } catch (error) {
    console.error("Error importing module:", error);
  }
}
