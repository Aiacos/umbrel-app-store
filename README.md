# Aiacos Umbrel app store

A community app store for [umbrelOS](https://umbrel.com).

To add it: in the Umbrel App Store open the menu at the top right, choose **Community App Stores**
and paste `https://github.com/Aiacos/umbrel-app-store`.

## Argon ONE

Fan curve, power button and system information for the Argon ONE case on a Raspberry Pi 5, from a
page in the Umbrel web UI. umbrelOS resets its system partition at every boot, so Argon's normal
`argon1.sh` install disappears after a restart; this app keeps it working as a regular Umbrel app.

Not affiliated with Argon 40. The icon is loaded from Argon's own server, and the image contains none of Argon's code: at first start the app
downloads the official scripts from `download.argon40.com`, keeps them in the app's data folder
and only replaces them when you press **Install update**.

### What it can access

| Service | Network | Host access |
| --- | --- | --- |
| `web`: the page | Umbrel network, behind the Umbrel login | none, runs as user 1000 |
| `daemon`: fan and button | none | I2C and GPIO devices, the D-Bus system socket and `/usr/lib/systemd/system-shutdown` |

The daemon uses D-Bus to reboot or shut down when you press the button, and installs a small hook
in `system-shutdown` so the case cuts power after a shutdown. Access to the system bus as root is
effectively broad access to the host: install this app only if you accept that.

From a terminal, `sudo docker exec -it aiacos-argon-one_daemon_1 argon-config` opens Argon's own
menu. IR, UPS and BLSTR DAC are left out: they need packages and boot settings that umbrelOS does
not keep.

## Foundry VTT

[Foundry Virtual Tabletop](https://foundryvtt.com) with a LiveKit server for audio and video. It is
the same package as the one proposed to the official Umbrel App Store
([getumbrel/umbrel-apps#6170](https://github.com/getumbrel/umbrel-apps/pull/6170)), published here
so it gets updates before that is merged. A workflow checks
[felddy/foundryvtt-docker](https://github.com/felddy/foundryvtt-docker) every day and bumps the app
to each new release.

Foundry is commercial software: you need a license from foundryvtt.com. After installing, enter your
foundryvtt.com username and password and choose an admin password in the app's settings in
umbrelOS; Foundry is downloaded from your account on the next start.

## HAProxy

[HAProxy](https://www.haproxy.org) as a front door for the ports you open on your router: it reads
the name each connection asks for and sends it on, for example some names to Nginx Proxy Manager on
this Umbrel and the rest to another server on your network. HTTPS can be passed through by its TLS
name (SNI) without decrypting it, so the certificates stay on the servers behind it. The same
package is proposed to the official Umbrel App Store.

HAProxy listens on port 28080 for HTTP and 28443 for HTTPS: forward your router's ports 80 and 443
to them. Other apps' ports on this Umbrel are reachable from it as `host.docker.internal:PORT`. The
app's page, behind the Umbrel login, shows each frontend, backend and server with its state, and
edits the configuration: saving reloads HAProxy without dropping connections, and a configuration
that HAProxy rejects is not applied, with its errors shown. A workflow bumps the app to each new
patch release of the 3.4 LTS branch.

## MCP servers for Claude

Three [Model Context Protocol](https://modelcontextprotocol.io) servers, to add as custom connectors in
Claude or in another MCP client. All are meant to be reached from the internet through a public
HTTPS address, such as Tailscale Funnel or a Cloudflare Tunnel to the app's port, and enter that
address in the app's settings. They skip the Umbrel login, which MCP clients cannot pass, and run
their own OAuth sign-in instead.

All keep the login across restarts and updates: their OAuth state lives in the app's data folder,
and the refresh tokens they issue are renewed on use. LinkedIn MCP's last 30 days without use.

| App | Port | Sign-in | Image |
| --- | --- | --- | --- |
| Google Workspace MCP | 8009 | your Google account, through your own Google Cloud OAuth client | [taylorwilsdon/google_workspace_mcp](https://github.com/taylorwilsdon/google_workspace_mcp), bumped daily to each release |
| LinkedIn MCP | 8774 | the password umbrelOS shows for the app | [stickerdaniel/linkedin-mcp-server](https://github.com/stickerdaniel/linkedin-mcp-server), bumped daily to each release, behind [sigbit/mcp-auth-proxy](https://github.com/sigbit/mcp-auth-proxy) |
| Spendee MCP | 8771 | the password umbrelOS shows for the app | [Aiacos/spendee-mcp-server](https://github.com/Aiacos/spendee-mcp-server), bumped daily to each tag |

For Google Workspace MCP, set the OAuth app to **In production** in Google Cloud Console: while it is
in Testing, Google ends every sign-in after 7 days. Until the OAuth client and the public address
are set, the app shows a page with the setup steps.

LinkedIn MCP is unofficial: it drives a Chromium browser signed in to your LinkedIn account, which
LinkedIn's terms do not allow, so use it sparingly. Open the app to sign in to LinkedIn in a browser
that runs on your Umbrel; do it again when LinkedIn ends the session.

Spendee MCP is unofficial and uses the endpoints of the Spendee web app. Reading is on by default;
writing, deleting and bank sync are off until you turn them on in the app's settings.

## DDNS Updater

[DDNS Updater](https://github.com/qdm12/ddns-updater) keeps DNS records pointed at your home IP
address, for more than 50 providers such as Cloudflare, DuckDNS, Dynu and Porkbun, with a web UI
showing each record and its update history. It is the same package as the one proposed to the
official Umbrel App Store ([getumbrel/umbrel-apps#6284](https://github.com/getumbrel/umbrel-apps/pull/6284)),
and a workflow bumps it to each upstream release.

Records can be set in three ways, which can be combined:

- **`config.json`**, the upstream configuration file. Connect a folder under *Configuration* in the
  app's settings to edit it with the Files app, then restart the app. It is never overwritten.
- **`CONFIG`** in the app's settings: records as one line of JSON, such as
  `{"settings":[{"provider":"duckdns","domain":"sub.duckdns.org","token":"..."}]}`.
- **`DDNS_RECORD_*`** in the app's settings: one record field by field (provider, domain, token, ...).

At every start a small `config` service merges them into the configuration DDNS Updater reads. A
record with the same provider, domain, host and IP version is taken from `DDNS_RECORD_*` first, then
`CONFIG`, then `config.json`. Invalid JSON stops the app from starting, with the reason in its logs.
