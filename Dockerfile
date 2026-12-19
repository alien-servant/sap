FROM kalilinux/kali-rolling:latest
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends kali-linux-default kali-tools-top10 python3 python3-flask nmap whois dnsutils traceroute curl whatweb sslscan git sudo ca-certificates procps iproute2 && apt-get clean && rm -rf /var/lib/apt/lists/*
WORKDIR /workspaces/sap
EXPOSE 8000
CMD ["python3","server.py"]
