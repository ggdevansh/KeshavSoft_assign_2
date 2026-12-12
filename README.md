# Clinic appointment queue

## Run locally

Install Node.js 22 or 24 with npm. Open a terminal in the folder containing package.json and run

```
npm ci
npm start
```

Open [Doctor desk](http://127.0.0.1:3000/) and click **Open waiting room** to launch [the display](http://127.0.0.1:3000/display.html) in another tab or window. Click **Enable sound** on the display after opening or reloading it.

Register a name and ten-digit mobile number. Click **Call** and check the display. Click **Complete** before calling the next person. Reload either page to verify persistence. Stop with Ctrl+C.

## How it works

- Node's HTTP server serves HTML, CSS and plain JavaScript from public.
- The desk reads GET /appointments and sends register, call or complete actions to POST /appointments. The server assigns sequential numbers and allows one Called record at a time.
- The server saves the list in appointments.json. Records move from Waiting to Called to Completed.
- Each display checks GET /current every second. The response excludes mobile numbers. Web Audio generates a tone for a new call. A call completed within a single polling interval can be missed.

## KeshavSoft dependency

[kschema-fs-api-gen-actions](https://github.com/keshavsoft/kschema-fs-api-gen-actions) ([npm](https://www.npmjs.com/package/kschema-fs-api-gen-actions)) supplies readData and writeData for JSON storage. The imports use the package's internal v7 PostMethods/WithMail template file helpers. Version 1.7.15 is pinned because these paths can change. No mail service is used. All other direct functionality uses built-in Node and browser APIs.

This is a single-computer demo without authentication. Use sample data. Keep real contact details out of Git.

## Screenshots

![Doctor desk](screenshots/desk.png)

![Waiting room](screenshots/display.png)
