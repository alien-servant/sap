# Kali Control Deck

A touch-friendly dashboard and Kali Linux Rolling Codespaces environment for this repository.

## Start in GitHub Codespaces

1. Open https://github.com/alien-servant/sap
2. Choose **Code → Codespaces → Create codespace on main**.
3. Wait for the container build. It uses the official `kalilinux/kali-rolling` base image and installs the `kali-linux-default` and `kali-tools-top10` metapackages. The image is large and the initial build may take a while.
4. In the Codespaces terminal, run `python3 server.py`.
5. Open forwarded port **8000**.

## Features

- Kali Linux Rolling base, updated when the container is built.
- Kali default collection and Top 10 metapackage.
- Touch-friendly searchable tool catalog.
- One-click bounded presets for Nmap top-100 TCP port service discovery, WHOIS, DNS lookup, traceroute, HTTP headers, low-aggression WhatWeb, and SSLScan.
- Codespaces terminal for the wider installed Kali tool collection.

The dashboard invokes upstream programs without patching, rewriting, or forking them. A static GitHub Pages site cannot execute Linux programs; run this dashboard inside the Codespaces container.

## Authorized use

Only assess systems you own or have explicit permission to test. One-click actions are restricted to diagnostic/reconnaissance presets, validate host input, avoid shell execution, and apply time limits. The presence of tools does not grant permission to use them against third-party systems.

The Kali default metapackage is broad, but it is not the very large `kali-linux-everything` package set. Install additional official Kali metapackages in the Codespaces terminal if a specialized tool category is needed.
