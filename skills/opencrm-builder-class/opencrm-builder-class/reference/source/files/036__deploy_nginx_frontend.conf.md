# Root Source Reference - deploy/nginx/frontend.conf

Original source path: `deploy/nginx/frontend.conf`
Line count: 17
SHA-256: `d4a491c8afffb142b57eb7fb9650959493b8079453a3106df5379e0f2921a2f7`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````
server {
	listen 80;
	server_name _;
	root /usr/share/nginx/html;
	index index.html;

	location / {
		try_files $uri $uri/ /index.html;
	}

	location = /healthz {
		access_log off;
		return 200 'ok';
		add_header Content-Type text/plain;
	}
}

````
