from pathlib import Path
import zipfile

base = Path('public/assets')
base.mkdir(parents=True, exist_ok=True)

projects = {
    'fullstack-website-landing.zip': {
        'README.txt': 'Landing page starter kit for a fullstack website.\nIncludes HTML/CSS template and responsive sections.',
        'index.html': '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Landing Page Starter</title></head><body><h1>Landing Page Starter</h1></body></html>'
    },
    'fullstack-website-dashboard.zip': {
        'README.txt': 'Dashboard kit with project cards and analytics layout.\nIncludes UI assets and starter scripts.',
        'dashboard.html': '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Dashboard Starter</title></head><body><h1>Dashboard Starter</h1></body></html>'
    },
    'fullstack-website-api.zip': {
        'README.txt': 'Backend API starter for website projects.\nIncludes REST endpoints and sample data.',
        'server.js': 'console.log("Fullstack Website API Starter");'
    }
}

for filename, files in projects.items():
    path = base / filename
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as zf:
        for name, content in files.items():
            zf.writestr(name, content)
print('created', [str(base / name) for name in projects.keys()])
