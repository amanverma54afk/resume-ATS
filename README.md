# Resumely ATS

A local resume analyzer with a React frontend, an Express API, MongoDB, and Gemini analysis.

## Run it on Windows

Keep three PowerShell windows open while using the app. Run each command from the project folder unless the command changes folders.

### 1. Start MongoDB

```powershell
& 'C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe' --dbpath '.\backEnd\.mongodb-data' --bind_ip 127.0.0.1 --port 27017
```

Leave this window open. MongoDB keeps its local database in `backEnd/.mongodb-data`. That folder is your data; do not delete it if you want to keep your accounts and saved analyses. If MongoDB says the folder is already in use, it may already be running—do not start another copy with the same data folder.

### 2. Start the API

In a second PowerShell window:

```powershell
Set-Location '.\backEnd'
npm start
```

Wait for `MongoDB connected` and `Resumely server running on port 8080`.

### 3. Start the website

In a third PowerShell window:

```powershell
Set-Location '.\frontEnd'
npm run dev
```

Open the local address printed in that window. It is usually `http://localhost:3000`. If another app is using that port, use the alternate address printed by the frontend.

To stop the app, press **Ctrl+C** in the frontend, API, and MongoDB windows. Stopping MongoDB this way keeps its saved data.

## First-time setup

Install Node.js and MongoDB Community Server. Then install each app's packages once:

```powershell
Set-Location '.\backEnd'
npm ci
Set-Location '..\frontEnd'
npm ci
```

Create `backEnd/.env` from `backEnd/.env.example` if it does not exist. Add your Gemini API key to `GEMINI_API_KEY` in that file. Restart the API after changing `.env`. Keep the key private and only in the backend environment file.

## Where things are stored

- **MongoDB data:** `backEnd/.mongodb-data` on this PC. The connection uses `mongodb://127.0.0.1:27017/testdb`.
- **Backend settings and secret keys:** `backEnd/.env`.
- **Resume analysis:** account records, extracted resume text, file details, and analysis results are stored in MongoDB.
- **Original uploaded files:** Cloudinary storage is optional. Without Cloudinary settings, the original file itself is not retained after analysis; the extracted text and analysis are saved locally.
- **Frontend source:** `frontEnd/src`. The development server rebuilds the frontend as files change.

To back up the database folder safely, stop MongoDB first, copy `backEnd/.mongodb-data` to another location, then start MongoDB again. Never share or upload `backEnd/.env` or the database folder.

## Common problems

- **Website cannot reach the API:** make sure the API window shows port `8080` and that MongoDB connected successfully.
- **MongoDB connection error:** start MongoDB first, using the command above, and leave its window open.
- **Gemini says the model is busy or returns 503:** this is a temporary response from Google. The API tries fallback models; if they are all busy, wait briefly and retry.
- **PDF cannot be read:** save or print the resume as a new PDF, or upload a DOCX/TXT file. The upload limit is 4 MB.

## Local ports

| Part | Port | Address |
| --- | ---: | --- |
| Frontend | 3000 by default | `http://localhost:3000` |
| Backend API | 8080 | `http://127.0.0.1:8080` |
| MongoDB | 27017 | `mongodb://127.0.0.1:27017/testdb` |

## Deploy to Vercel

This project is configured as one Vercel project: Vercel serves the built frontend and runs the Express API as a Node.js Function. Vercel Functions have a 4.5 MB request-body limit, so the app's upload limit is 4 MB.

1. Create a private GitHub repository and upload this project. The root `.gitignore` and `.vercelignore` exclude the local `.env`, database folder, dependency folders, and downloaded installer.
2. Create a MongoDB Atlas database. The MongoDB files in `backEnd/.mongodb-data` stay on this PC and are **not** included in deployment. If you need your local users and analyses online, migrate them to Atlas separately.
3. In Vercel, import the GitHub repository and leave the project root as the repository root. The `vercel.json` file supplies the build and function settings.
4. Add these environment variables in Vercel Project Settings → Environment Variables, for Production (and Preview if you use previews):

   - `MONGO_URI`: MongoDB Atlas connection string
   - `MONGO_DATABASE`: database name, for example `testdb`
   - `JWT_SECRET`: a new long, random secret for signing sessions
   - `GEMINI_API_KEY`: a valid Gemini API key
   - `GEMINI_MODEL`: `gemini-3.8-flash`
   - `CLIENT_ORIGIN`: optional; set this to your deployed URL if you use a custom domain

5. Redeploy after adding the variables. Vercel applies environment-variable changes to new deployments.

The app stores accounts, extracted resume text, and analysis results in the configured database. Without Cloudinary credentials, original uploaded resume files are not retained. Because resumes contain personal information, publish a privacy notice and use the app only with resumes you are authorized to process. Before deploying, revoke and replace any API key previously pasted into this chat; put the replacement only in the local `.env` and Vercel's secret environment-variable settings.
