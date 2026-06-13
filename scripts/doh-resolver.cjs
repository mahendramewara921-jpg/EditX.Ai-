// Custom DNS resolver: forces Node.js to resolve via Cloudflare DoH (1.1.1.1)
// Works around ISP/WiFi DNS that blocks api-inference.huggingface.co.

const { Resolver } = require("node:dns");
const https = require("node:https");

const DOH_ENDPOINT = "https://1.1.1.1/dns-query";

const resolver = new Resolver();
resolver.setServers(["1.1.1.1", "1.0.0.1"]);

const cache = new Map();
const TTL = 5 * 60 * 1000;

function httpsJsonGet(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { accept: "application/dns-json" } }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        const body = Buffer.concat(chunks).toString("utf8");
        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
          try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
        } else {
          reject(new Error("DoH status " + res.statusCode + " body=" + body.slice(0, 200)));
        }
      });
    });
    req.on("error", reject);
    req.setTimeout(8000, () => req.destroy(new Error("DoH timeout")));
    req.end();
  });
}

async function queryDoh(name) {
  const url = `${DOH_ENDPOINT}?name=${encodeURIComponent(name)}&type=A`;
  const json = await httpsJsonGet(url);
  const a = (json.Answer || []).filter((r) => r.type === 1).map((r) => r.data);
  return a;
}

const dns = require("node:dns");
const originalLookup = dns.lookup;
const originalResolve4 = dns.resolve4;

dns.lookup = function patchedLookup(host, options, callback) {
  // Treat everything as IPv4 first via our cache
  return dns.resolve4(host, (err, addresses) => {
    if (!err && addresses && addresses.length) {
      return callback(null, addresses[0], 4);
    }
    return originalLookup.call(dns, host, options, callback);
  });
};

dns.resolve4 = function patchedResolve4(host, callback) {
  const cached = cache.get(host);
  if (cached && cached.expires > Date.now()) {
    return process.nextTick(() => callback(null, cached.addresses));
  }
  queryDoh(host)
    .then((addresses) => {
      if (!addresses.length) return callback(new Error("No A records for " + host));
      cache.set(host, { addresses, expires: Date.now() + TTL });
      callback(null, addresses);
    })
    .catch((err) => {
      console.error("[doh-resolver] DoH failed for", host, err.message);
      originalResolve4.call(dns, host, callback);
    });
};

resolver.resolve4 = dns.resolve4;

console.log("[doh-resolver] Cloudflare DoH (1.1.1.1) active for DNS resolution");
