export function renderPanel(config, preferredCount) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>HeliosMesh Panel</title>
  <style>
    body{font-family:Inter,Arial,sans-serif;max-width:960px;margin:24px auto;padding:0 16px;color:#111}
    h1{margin:0 0 8px}
    .card{border:1px solid #ddd;border-radius:12px;padding:16px;margin:16px 0}
    label{display:block;margin:8px 0 4px;font-weight:600}
    input,select,textarea,button{font:inherit}
    input,select,textarea{width:100%;padding:8px;border:1px solid #ccc;border-radius:8px}
    button{padding:10px 14px;border:0;border-radius:8px;background:#111;color:#fff;cursor:pointer}
    .row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    .muted{color:#666;font-size:13px}
    pre{background:#f6f6f6;padding:10px;border-radius:8px;overflow:auto}
  </style>
</head>
<body>
  <h1>HeliosMesh Management Panel</h1>
  <p class="muted">Policy-first control plane · VLESS/Trojan/xhttp</p>

  <div class="card">
    <h2>Runtime Config</h2>
    <div class="row">
      <div>
        <label>Enable VLESS</label>
        <select id="ENABLE_VLESS"><option value="yes">yes</option><option value="no">no</option></select>
      </div>
      <div>
        <label>Enable Trojan</label>
        <select id="ENABLE_TROJAN"><option value="yes">yes</option><option value="no">no</option></select>
      </div>
      <div>
        <label>Enable xhttp</label>
        <select id="ENABLE_XHTTP"><option value="yes">yes</option><option value="no">no</option></select>
      </div>
      <div>
        <label>Diversity ASN Cap</label>
        <input id="DIVERSITY_ASN_CAP" type="number" step="0.01" min="0.01" max="1" />
      </div>
      <div>
        <label>Max Fallback Depth</label>
        <input id="MAX_FALLBACK_DEPTH" type="number" min="0" max="5" />
      </div>
      <div>
        <label>Health Staleness (ms)</label>
        <input id="HEALTH_STALENESS_MS" type="number" min="1000" max="86400000" />
      </div>
    </div>
    <label>Policy Version</label>
    <input id="POLICY_VERSION" />
    <div style="margin-top:12px"><button id="saveConfig">Save Config</button></div>
  </div>

  <div class="card">
    <h2>Preferred IPs</h2>
    <p class="muted">Current count: <span id="preferredCount">${preferredCount}</span></p>
    <label>JSON Array</label>
    <textarea id="preferredJson" rows="8" placeholder='[{"host":"edge1.example.net","port":443,"asn":"AS123","provider":"mix-a"}]'></textarea>
    <div style="display:flex;gap:8px;margin-top:12px">
      <button id="addPreferred">Add Preferred</button>
      <button id="clearPreferred">Clear All</button>
      <button id="reloadPreferred">Reload</button>
    </div>
  </div>

  <div class="card">
    <h2>Result</h2>
    <pre id="result">ready</pre>
  </div>

  <script>
    const cfg = ${JSON.stringify(config)};
    for (const [k,v] of Object.entries(cfg)) {
      const el = document.getElementById(k);
      if (el) el.value = v;
    }

    async function api(path, method, body){
      const res = await fetch(path,{method,headers:{"content-type":"application/json"},body: body?JSON.stringify(body):undefined});
      const text = await res.text();
      let json = null;
      try{json = JSON.parse(text);}catch{}
      return {status:res.status, json, text};
    }

    const result = document.getElementById("result");
    const preferredCount = document.getElementById("preferredCount");

    document.getElementById("saveConfig").onclick = async () => {
      const payload = {
        ENABLE_VLESS: document.getElementById("ENABLE_VLESS").value,
        ENABLE_TROJAN: document.getElementById("ENABLE_TROJAN").value,
        ENABLE_XHTTP: document.getElementById("ENABLE_XHTTP").value,
        DIVERSITY_ASN_CAP: document.getElementById("DIVERSITY_ASN_CAP").value,
        MAX_FALLBACK_DEPTH: document.getElementById("MAX_FALLBACK_DEPTH").value,
        HEALTH_STALENESS_MS: document.getElementById("HEALTH_STALENESS_MS").value,
        POLICY_VERSION: document.getElementById("POLICY_VERSION").value,
      };
      const out = await api('/api/config','POST',payload);
      result.textContent = JSON.stringify(out.json ?? out.text, null, 2);
    };

    document.getElementById("addPreferred").onclick = async () => {
      let payload;
      try{payload = JSON.parse(document.getElementById("preferredJson").value || "[]");}
      catch(e){ result.textContent = 'invalid json'; return; }
      const out = await api('/api/preferred-ips','POST',payload);
      result.textContent = JSON.stringify(out.json ?? out.text, null, 2);
      if(out.json?.count!==undefined) preferredCount.textContent = String(out.json.count);
    };

    document.getElementById("clearPreferred").onclick = async () => {
      const out = await api('/api/preferred-ips','DELETE',{all:true});
      result.textContent = JSON.stringify(out.json ?? out.text, null, 2);
      if(out.json?.count!==undefined) preferredCount.textContent = String(out.json.count);
    };

    document.getElementById("reloadPreferred").onclick = async () => {
      const out = await api('/api/preferred-ips','GET');
      result.textContent = JSON.stringify(out.json ?? out.text, null, 2);
      if(out.json?.count!==undefined) preferredCount.textContent = String(out.json.count);
    };
  </script>
</body>
</html>`;
}
