import os from "os";
import { execSync } from "child_process";

const PORT = process.env.PORT || "3000";

const ips = [];
for (const interfaces of Object.values(os.networkInterfaces())) {
  for (const net of interfaces ?? []) {
    if (net.family === "IPv4" && !net.internal && !net.address.startsWith("169.254.")) {
      ips.push(net.address);
    }
  }
}

console.log("\n========================================");
console.log("  EditX.AI — PHONE par yeh URL kholo:");
console.log("  (0.0.0.0 mat use karna!)");
console.log("----------------------------------------");
if (ips.length === 0) {
  console.log("  LAN IP nahi mili. Run: ipconfig");
  console.log(`  Phir: http://YOUR_IP:${PORT}`);
} else {
  for (const ip of ips) {
    console.log(`  http://${ip}:${PORT}`);
  }
}
console.log("----------------------------------------");
console.log("  • PC + phone SAME Wi‑Fi");
console.log("  • npm run dev chal raha ho");
console.log("  • Pehli load 10–15 sec wait karo");
console.log("  • Na khule? Run as Admin:");
console.log("    npm run firewall");
console.log("========================================\n");

// Quick Windows firewall hint
if (process.platform === "win32" && ips.length > 0) {
  try {
    const rules = execSync('netsh advfirewall firewall show rule name="EditX AI Dev"', {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "ignore"],
    });
    if (!rules.includes("EditX AI Dev")) {
      console.log("  Tip: Firewall block ho sakta hai → npm run firewall (Admin PowerShell)\n");
    }
  } catch {
    console.log("  Tip: Site na khule to Admin PowerShell: npm run firewall\n");
  }
}
