from flask import Flask, request, jsonify, send_from_directory
import ipaddress, re, shutil, subprocess
app = Flask(__name__)
SAFE = {"nmap","whois","dig","host","traceroute","curl","whatweb","sslscan"}
DOMAIN = re.compile(r"^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$")
def valid(s):
    if not isinstance(s,str) or not s or len(s)>253 or any(c in s for c in "/\\@?# "): return False
    try: ipaddress.ip_address(s); return True
    except ValueError: return bool(DOMAIN.fullmatch(s))
@app.get("/")
def home(): return send_from_directory(".", "index.html")
@app.get("/api/health")
def health(): return jsonify({"status":"ok","kali":shutil.which("apt-get") is not None})
@app.post("/api/run")
def run():
    d=request.get_json(silent=True) or {}; tool=d.get("tool"); target=d.get("target","")
    if tool not in SAFE: return jsonify({"error":"This tool is not enabled for one-click execution."}),400
    if not valid(target): return jsonify({"error":"Enter a valid hostname or IP address."}),400
    cmds={
      "nmap":["nmap","-Pn","-sV","--top-ports","100","--max-retries","1","--host-timeout","120s",target],
      "whois":["whois",target],"dig":["dig","+time=3","+tries=1",target],"host":["host",target],
      "traceroute":["traceroute","-m","15","-w","2",target],
      "curl":["curl","-I","-L","--max-time","20","--max-redirs","3","https://"+target],
      "whatweb":["whatweb","--aggression","1","https://"+target],"sslscan":["sslscan","--no-colour",target]}
    cmd=cmds[tool]
    if not shutil.which(cmd[0]): return jsonify({"error":cmd[0]+" is not installed."}),503
    try:
      p=subprocess.run(cmd,capture_output=True,text=True,timeout=135,check=False)
      return jsonify({"output":(p.stdout+p.stderr)[-18000:] or "(no output)","returncode":p.returncode})
    except subprocess.TimeoutExpired: return jsonify({"error":"Command timed out."}),408
if __name__=="__main__": app.run(host="0.0.0.0",port=8000)
