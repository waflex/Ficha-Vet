import re,sys
from pathlib import Path
source=Path(sys.argv[1]).read_text()
port=int(sys.argv[2])
if not 1024<=port<=65535: raise SystemExit('Puerto demo no válido.')
start='    # BEGIN JRT-FICHAVET-DEMO'
end='    # END JRT-FICHAVET-DEMO'
block=f'''{start}
    location = /fichavet {{
        return 301 /fichavet/;
    }}
    location ^~ /fichavet/ {{
        proxy_pass http://127.0.0.1:{port};
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }}
{end}

'''
if source.count(start)==source.count(end)==1:
    updated=re.sub(re.escape(start)+r'.*?'+re.escape(end)+r'\n*',lambda _:block,source,count=1,flags=re.S)
else:
    if start in source or end in source:raise SystemExit('Marcadores incompletos, no se modificó Nginx.')
    if re.search(r'location\s+[^\n{]*/fichavet(?:/|\s|\{)',source):raise SystemExit('Ya existe ruta /fichavet no gestionada.')
    anchor='    location / {'
    if source.count(anchor)!=1 or 'listen 443 ssl;' not in source or 'server_name jrtdev.cl;' not in source:raise SystemExit('Configuración distinta a la revisada.')
    updated=source.replace(anchor,block+anchor,1)
sys.stdout.write(updated)
