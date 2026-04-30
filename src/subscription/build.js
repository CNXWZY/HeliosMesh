function vlessLink({ uuid, host, targetHost, targetPort, remark }) {
  const qs = new URLSearchParams({
    encryption: "none",
    security: "tls",
    type: "ws",
    sni: host,
    host,
    path: "/?ed=2048",
  });
  return `vless://${uuid}@${targetHost}:${targetPort}?${qs.toString()}#${encodeURIComponent(remark)}`;
}

function trojanLink({ password, host, targetHost, targetPort, remark }) {
  const qs = new URLSearchParams({
    security: "tls",
    type: "ws",
    sni: host,
    host,
    path: "/?ed=2048",
  });
  return `trojan://${password}@${targetHost}:${targetPort}?${qs.toString()}#${encodeURIComponent(remark)}`;
}

function xhttpLine({ host, targetHost, targetPort, remark }) {
  return `xhttp://${targetHost}:${targetPort} -> ${host} # ${remark}`;
}

export function buildSubscription({ selected, uuid, host, protocols }) {
  if (!selected?.candidate) {
    return "# empty subscription\n";
  }

  const targetHost = selected.candidate.host;
  const targetPort = selected.candidate.port;
  const remark = `${selected.candidate.provider}-${selected.candidate.asn}-${selected.reason}`;
  const lines = [];

  if (protocols.vless) lines.push(vlessLink({ uuid, host, targetHost, targetPort, remark }));
  if (protocols.trojan) lines.push(trojanLink({ password: uuid, host, targetHost, targetPort, remark }));
  if (protocols.xhttp) lines.push(xhttpLine({ host, targetHost, targetPort, remark }));

  return lines.join("\n");
}
