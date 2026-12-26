export type DetectedAttack = {
  attackType: string;
  severity: "low" | "medium" | "high";
  detail: string;
};

const PROBE_PATHS = [
  "/.env",
  "/.git",
  "/wp-admin",
  "/wp-login",
  "/xmlrpc.php",
  "/phpmyadmin",
  "/admin.php",
  "/actuator",
  "/server-status",
  "/vendor/phpunit",
  "/owa/",
  "/cgi-bin/",
  "/manager/html",
  "/.aws/",
  "/config.json",
];

const SCANNER_UA = [
  "sqlmap",
  "nikto",
  "nmap",
  "masscan",
  "dirbuster",
  "gobuster",
  "nuclei",
  "wpscan",
  "acunetix",
  "nessus",
  "openvas",
  "zgrab",
];

const INJECTION = [
  "union select",
  "sleep(",
  "benchmark(",
  "<script",
  "javascript:",
  "${jndi:",
  "../",
  "..\\",
  "%2e%2e",
  "etc/passwd",
];

function decode(value?: string | null) {
  if (!value) return "";
  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return value;
  }
}

export function detectAttack(input: {
  path?: string | null;
  query?: string | null;
  userAgent?: string | null;
}): DetectedAttack | null {
  const path = decode(input.path).toLowerCase();
  const query = decode(input.query).toLowerCase();
  const haystack = `${path}?${query}`;
  const userAgent = (input.userAgent ?? "").toLowerCase();

  if (path.includes("..") || path.includes("%2e%2e") || query.includes("../") || query.includes("%2e%2e")) {
    return { attackType: "PATH_TRAVERSAL", severity: "high", detail: "Path traversal sequence in the request" };
  }

  if (PROBE_PATHS.some((probe) => path === probe || path.startsWith(probe) || path.includes(probe))) {
    return { attackType: "PATH_PROBE", severity: "medium", detail: "Common exploit or admin probe path" };
  }

  if (INJECTION.some((token) => haystack.includes(token))) {
    return { attackType: "INJECTION", severity: "high", detail: "Injection or script payload in path or query" };
  }

  if (SCANNER_UA.some((token) => userAgent.includes(token))) {
    return { attackType: "SCANNER", severity: "medium", detail: "Known scanner user agent" };
  }

  return null;
}
